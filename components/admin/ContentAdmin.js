'use client';
import { useState } from 'react';
import { Area, Field, ListEditor, Text, Toggle } from './Fields';
import { slugify } from '@/lib/util';

// ---------------- Categories ----------------
export function CategoriesAdmin({ data, update }) {
  const cats = data.categories;
  const used = (id) => data.websites.filter((w) => w.category === id).length;
  const setCats = (fn) => update((d) => ({ ...d, categories: fn(d.categories) }));

  return (
    <div className="a-card">
      <h3>🗂 Categories</h3>
      <p className="muted-a">Website filters aur home page ke chips yahin se aate hain.</p>
      <div className="list-ed">
        {cats.map((c, i) => (
          <div key={i} className="le-item">
            <div className="af-grid" style={{ gridTemplateColumns: '90px 1fr auto' }}>
              <Text label="Emoji" value={c.emoji} onChange={(v) => setCats((a) => a.map((x, j) => (j === i ? { ...x, emoji: v } : x)))} maxLength={8} />
              <Text
                label={`Naam  (${used(c.id)} websites)`}
                value={c.name}
                onChange={(v) => setCats((a) => a.map((x, j) => (j === i ? { ...x, name: v } : x)))}
              />
              <div style={{ alignSelf: 'end' }}>
                <button
                  className="ab danger"
                  onClick={() => {
                    const n = used(c.id);
                    if (confirm(n ? `Is category me ${n} websites hain. Phir bhi delete karein?` : 'Delete karein?')) {
                      setCats((a) => a.filter((_, j) => j !== i));
                    }
                  }}
                >
                  🗑
                </button>
              </div>
            </div>
          </div>
        ))}
        <button
          className="ab primary"
          onClick={() => setCats((a) => [...a, { id: `cat-${Math.random().toString(36).slice(2, 6)}`, name: 'New Category', emoji: '🌐' }])}
        >
          + Add category
        </button>
      </div>
    </div>
  );
}

// ---------------- Services / Steps / FAQ / Testimonials ----------------
export function ContentAdmin({ data, update }) {
  const set = (k) => (v) => update((d) => ({ ...d, [k]: v }));
  return (
    <div>
      <div className="a-card">
        <h3>🛠 Services</h3>
        <ListEditor
          items={data.services}
          onChange={set('services')}
          fields={[
            { key: 'icon', label: 'Emoji / Icon' },
            { key: 'title', label: 'Title' },
            { key: 'desc', label: 'Description', type: 'area' },
          ]}
          blank={{ icon: '✨', title: '', desc: '' }}
          addLabel="+ Add service"
          titleOf={(i) => i.title}
        />
      </div>
      <div className="a-card">
        <h3>🪜 Process Steps</h3>
        <ListEditor
          items={data.steps}
          onChange={set('steps')}
          fields={[
            { key: 'title', label: 'Title' },
            { key: 'desc', label: 'Description', type: 'area' },
          ]}
          blank={{ title: '', desc: '' }}
          addLabel="+ Add step"
          titleOf={(i) => i.title}
        />
      </div>
      <div className="a-card">
        <h3>❓ FAQ</h3>
        <ListEditor
          items={data.faqs}
          onChange={set('faqs')}
          fields={[
            { key: 'q', label: 'Question', wide: true },
            { key: 'a', label: 'Answer', type: 'area' },
          ]}
          blank={{ q: '', a: '' }}
          addLabel="+ Add FAQ"
          titleOf={(i) => i.q}
        />
      </div>
      <div className="a-card">
        <h3>⭐ Testimonials</h3>
        <p className="muted-a">Sirf asli customers ke reviews daalo — fake review misleading hote hain.</p>
        <ListEditor
          items={data.testimonials}
          onChange={set('testimonials')}
          fields={[
            { key: 'name', label: 'Name' },
            { key: 'role', label: 'Role' },
            { key: 'rating', label: 'Rating (1-5)', type: 'num' },
            { key: 'text', label: 'Review', type: 'area' },
          ]}
          blank={{ name: '', role: '', text: '', rating: 5 }}
          addLabel="+ Add testimonial"
          titleOf={(i) => i.name}
        />
      </div>
    </div>
  );
}

// ---------------- Policies ----------------
export function PoliciesAdmin({ data, update }) {
  const [openIdx, setOpenIdx] = useState(null);
  const pols = data.policies;
  const setP = (fn) => update((d) => ({ ...d, policies: fn(d.policies) }));
  const upd = (i, p) => setP((a) => a.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i, dir) =>
    setP((a) => {
      const j = i + dir;
      if (j < 0 || j >= a.length) return a;
      const b = [...a];
      [b[i], b[j]] = [b[j], b[i]];
      return b;
    });

  return (
    <div className="a-card">
      <h3>📄 Policies</h3>
      <p className="muted-a">
        Variables: <code>{'{{brand}}'}</code> brand name, <code>{'{{whatsapp}}'}</code> number, <code>{'{{email}}'}</code>. Format: <code># Heading</code>, <code>- bullet</code>, <code>**bold**</code>.
      </p>
      <div className="list-ed">
        {pols.map((p, i) => (
          <div key={i} className="le-item">
            <div className="le-head">
              <b onClick={() => setOpenIdx(openIdx === i ? null : i)} style={{ cursor: 'pointer' }}>
                {openIdx === i ? '▾' : '▸'} {p.title} {!p.visible && <span className="tag">Hidden</span>}
              </b>
              <div className="row">
                <button className="ab sm" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                <button className="ab sm" onClick={() => move(i, 1)} disabled={i === pols.length - 1}>↓</button>
                <a className="ab sm" href={`/policies/${p.slug}`} target="_blank" rel="noopener noreferrer">↗</a>
                <button className="ab sm danger" onClick={() => confirm(`"${p.title}" delete karni hai?`) && setP((a) => a.filter((_, j) => j !== i))}>🗑</button>
              </div>
            </div>
            {openIdx === i && (
              <div className="af-grid">
                <Text label="Title" value={p.title} onChange={(v) => upd(i, { title: v })} />
                <Text label="URL slug" value={p.slug} onChange={(v) => upd(i, { slug: slugify(v) })} />
                <Toggle label="Website pe dikhao" checked={p.visible} onChange={(v) => upd(i, { visible: v })} />
                <Area label="Content" value={p.content} onChange={(v) => upd(i, { content: v })} rows={16} />
              </div>
            )}
          </div>
        ))}
        <button
          className="ab primary"
          onClick={() => {
            setP((a) => [...a, { slug: `policy-${a.length + 1}`, title: 'New Policy', visible: true, content: '# Heading\nYahan likho…' }]);
            setOpenIdx(pols.length);
          }}
        >
          + Add policy
        </button>
      </div>
    </div>
  );
}
