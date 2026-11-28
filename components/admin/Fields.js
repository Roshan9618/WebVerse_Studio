'use client';
import { useRef, useState } from 'react';

export function Field({ label, hint, children, wide }) {
  return (
    <label className={`af ${wide ? 'wide' : ''}`}>
      <span className="af-l">{label}</span>
      {children}
      {hint && <small className="af-h">{hint}</small>}
    </label>
  );
}

export function Text({ label, value, onChange, hint, placeholder, type = 'text', wide, maxLength }) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input
        className="ai"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Num({ label, value, onChange, hint, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="ai"
        type="number"
        min="0"
        inputMode="numeric"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      />
    </Field>
  );
}

export function Area({ label, value, onChange, hint, rows = 4, placeholder, wide = true }) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <textarea
        className="ai"
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Select({ label, value, onChange, options, hint }) {
  return (
    <Field label={label} hint={hint}>
      <select className="ai" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <div className="af toggle-f">
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        className={`sw ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <i />
      </button>
      <div>
        <span className="af-l" style={{ margin: 0 }}>{label}</span>
        {hint && <small className="af-h" style={{ display: 'block' }}>{hint}</small>}
      </div>
    </div>
  );
}

export function Color({ label, value, onChange }) {
  return (
    <Field label={label}>
      <div className="color-f">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ff4fa3'} onChange={(e) => onChange(e.target.value)} />
        <input className="ai" value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={9} />
      </div>
    </Field>
  );
}

// Resize in the browser so uploads stay small (works with free Redis limits).
async function fileToDataUrl(file, maxW = 1200) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Image padh nahi payi'));
      i.src = url;
    });
    const scale = Math.min(1, maxW / img.width);
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let q = 0.82;
    let out = c.toDataURL('image/jpeg', q);
    while (out.length > 600_000 && q > 0.35) {
      q -= 0.12;
      out = c.toDataURL('image/jpeg', q);
    }
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageField({ label, value, onChange, hint }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function pick(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      const dataUrl = await fileToDataUrl(f);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Upload failed');
      onChange(j.url);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Field label={label} hint={hint} wide>
      <div className="img-f">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="img-prev" />
        ) : (
          <div className="img-prev ph">No image</div>
        )}
        <div className="img-ctl">
          <input
            className="ai"
            placeholder="Image link paste karo (https://...) ya upload karo"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="row">
            <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
            <button type="button" className="ab" disabled={busy} onClick={() => ref.current?.click()}>
              {busy ? 'Uploading…' : '⬆ Upload'}
            </button>
            {value && (
              <button type="button" className="ab danger" onClick={() => onChange('')}>
                Remove
              </button>
            )}
          </div>
          {err && <small className="err">{err}</small>}
        </div>
      </div>
    </Field>
  );
}

// Generic editor for a list of simple objects (services, steps, FAQ, testimonials...)
export function ListEditor({ items, onChange, fields, blank, addLabel = '+ Add', titleOf }) {
  const upd = (i, k, v) => onChange(items.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const del = (i) => onChange(items.filter((_, j) => j !== i));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const a = [...items];
    [a[i], a[j]] = [a[j], a[i]];
    onChange(a);
  };
  return (
    <div className="list-ed">
      {items.map((it, i) => (
        <div key={i} className="le-item">
          <div className="le-head">
            <b>
              #{i + 1} {titleOf ? titleOf(it) : ''}
            </b>
            <div className="row">
              <button type="button" className="ab sm" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button type="button" className="ab sm" onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓</button>
              <button
                type="button"
                className="ab sm danger"
                onClick={() => confirm('Ye item delete karna hai?') && del(i)}
              >
                🗑
              </button>
            </div>
          </div>
          <div className="af-grid">
            {fields.map((f) => {
              const props = { label: f.label, value: it[f.key], onChange: (v) => upd(i, f.key, v) };
              if (f.type === 'area') return <Area key={f.key} {...props} rows={f.rows || 3} />;
              if (f.type === 'num') return <Num key={f.key} {...props} />;
              return <Text key={f.key} {...props} wide={f.wide} placeholder={f.placeholder} />;
            })}
          </div>
        </div>
      ))}
      {!items.length && <p className="muted-a">Abhi kuch nahi hai.</p>}
      <button type="button" className="ab primary" onClick={() => onChange([...items, { ...blank }])}>
        {addLabel}
      </button>
    </div>
  );
}
