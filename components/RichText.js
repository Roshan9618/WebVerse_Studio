import { displayPhone } from '@/lib/util';

// Tiny, safe "markdown-lite" renderer (no dangerouslySetInnerHTML).
// Supports:  # Heading   ## Sub-heading   - bullet   **bold**   blank line = new paragraph
// Variables: {{brand}}  {{whatsapp}}  {{email}}

function vars(text, settings = {}) {
  return String(text || '')
    .replace(/\{\{brand\}\}/g, settings.brandName || '')
    .replace(/\{\{whatsapp\}\}/g, displayPhone(settings.whatsapp))
    .replace(/\{\{email\}\}/g, settings.email || 'email');
}

function inline(text, keyBase) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={keyBase + i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={keyBase + i}>{part}</span>
    )
  );
}

export default function RichText({ text, settings }) {
  const src = vars(text, settings).replace(/\r/g, '').split('\n');
  const out = [];
  let list = [];
  let para = [];

  const flushList = () => {
    if (list.length) {
      out.push(
        <ul key={'ul' + out.length}>
          {list.map((li, i) => (
            <li key={i}>{inline(li, 'li' + i)}</li>
          ))}
        </ul>
      );
      list = [];
    }
  };
  const flushPara = () => {
    if (para.length) {
      out.push(<p key={'p' + out.length}>{inline(para.join(' '), 'p' + out.length)}</p>);
      para = [];
    }
  };

  for (const raw of src) {
    const line = raw.trim();
    if (!line) {
      flushList();
      flushPara();
    } else if (line.startsWith('## ')) {
      flushList();
      flushPara();
      out.push(<h3 key={'h' + out.length}>{line.slice(3)}</h3>);
    } else if (line.startsWith('# ')) {
      flushList();
      flushPara();
      out.push(<h2 key={'h' + out.length}>{line.slice(2)}</h2>);
    } else if (/^[-•*] /.test(line)) {
      flushPara();
      list.push(line.slice(2));
    } else {
      flushList();
      para.push(line);
    }
  }
  flushList();
  flushPara();

  return <div className="rich">{out}</div>;
}
