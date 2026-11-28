'use client';
import { useEffect, useMemo, useState } from 'react';
import { Area, ImageField, Num, Select, Text, Toggle } from './Fields';
import { slugify, uid, money } from '@/lib/util';

const blankSite = (categories) => ({
  id: uid('w'),
  slug: '',
  title: '',
  category: categories[0]?.id || '',
  shortDesc: '',
  description: '',
  image: '',
  gallery: '',
  demoUrl: '',
  buyEnabled: true,
  buyPrice: '',
  oldPrice: '',
  rentEnabled: false,
  rentPrice: '',
  rentPeriod: '/month',
  features: '',
  techStack: '',
  tags: '',
  deliveryTime: '',
  badge: '',
  featured: false,
  visible: true,
  status: 'available',
  createdAt: Date.now(),
});

export default function WebsitesAdmin({ data, update, intent, clearIntent }) {
  const { websites, categories, settings } = data;
  const [editing, setEditing] = useState(null); // site object being edited
  const [isNew, setIsNew] = useState(false);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (intent === 'new') {
      setEditing(blankSite(categories));
      setIsNew(true);
      clearIntent();
    }
  }, [intent]); // eslint-disable-line

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return websites.filter((w) => {
      if (filter === 'live' && !(w.visible && w.status !== 'sold')) return false;
      if (filter === 'hidden' && w.visible) return false;
      if (filter === 'sold' && w.status !== 'sold') return false;
      if (filter === 'featured' && !w.featured) return false;
      return !n || `${w.title} ${w.tags} ${w.slug}`.toLowerCase().includes(n);
    });
  }, [websites, q, filter]);

  const patch = (id, p) => update((d) => ({ ...d, websites: d.websites.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  const remove = (id) => update((d) => ({ ...d, websites: d.websites.filter((w) => w.id !== id) }));
  const move = (id, dir) =>
    update((d) => {
      const a = [...d.websites];
      const i = a.findIndex((w) => w.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= a.length) return d;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...d, websites: a };
    });
  const duplicate = (w) =>
    update((d) => ({
      ...d,
      websites: [
        { ...w, id: uid('w'), title: w.title + ' (Copy)', slug: `${w.slug}-copy-${Math.random().toString(36).slice(2, 5)}`, visible: false, createdAt: Date.now() },
        ...d.websites,
      ],
    }));

  function saveEditing(site) {
    const s = { ...site, slug: slugify(site.slug || site.title) };
    update((d) => {
      const exists = d.websites.some((w) => w.id === s.id);
      return { ...d, websites: exists ? d.websites.map((w) => (w.id === s.id ? s : w)) : [s, ...d.websites] };
    });
    setEditing(null);
    setIsNew(false);
  }

  if (editing) {
    return (
      <SiteForm
        site={editing}
        isNew={isNew}
        categories={categories}
        onCancel={() => { setEditing(null); setIsNew(false); }}
        onSave={saveEditing}
      />
    );
  }

  return (
    <div>
      <div className="toolbar">
        <input className="ai" placeholder="🔍 Search website…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="ai" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 170 }}>
          <option value="all">Sab ({websites.length})</option>
          <option value="live">Live</option>
          <option value="hidden">Hidden</option>
          <option value="sold">Sold</option>
          <option value="featured">Featured</option>
        </select>
        <button className="ab primary" onClick={() => { setEditing(blankSite(categories)); setIsNew(true); }}>
          + Add Website
        </button>
      </div>

      {list.length === 0 && <div className="a-card"><p className="muted-a">Koi website nahi mili.</p></div>}

      <div className="site-rows">
        {list.map((w) => {
          const cat = categories.find((c) => c.id === w.category);
          return (
            <div key={w.id} className={`site-row ${w.visible ? '' : 'dim'}`}>
              <div className="sr-thumb">
                {w.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={w.image} alt="" /> : <span>{(w.title || '?').slice(0, 1)}</span>}
              </div>
              <div className="sr-main">
                <b>{w.title}</b>
                <small className="muted-a">
                  {cat ? `${cat.emoji} ${cat.name}` : 'No category'} • /{w.slug}
                </small>
                <div className="sr-prices">
                  {w.buyEnabled && w.buyPrice !== '' && <span className="tag">Buy {money(settings, w.buyPrice)}</span>}
                  {w.rentEnabled && w.rentPrice !== '' && <span className="tag rent">Rent {money(settings, w.rentPrice)}{w.rentPeriod}</span>}
                  {w.featured && <span className="tag hot">★ Featured</span>}
                  {w.status === 'sold' && <span className="tag sold">Sold</span>}
                  {!w.visible && <span className="tag">Hidden</span>}
                </div>
              </div>
              <div className="sr-actions">
                <button className="ab sm" title="Show / hide" onClick={() => patch(w.id, { visible: !w.visible })}>{w.visible ? '👁' : '🚫'}</button>
                <button className="ab sm" title="Featured" onClick={() => patch(w.id, { featured: !w.featured })}>{w.featured ? '★' : '☆'}</button>
                <button className="ab sm" title="Sold / Available" onClick={() => patch(w.id, { status: w.status === 'sold' ? 'available' : 'sold' })}>{w.status === 'sold' ? '↩' : '✔ Sold'}</button>
                <button className="ab sm" onClick={() => move(w.id, -1)} title="Upar">↑</button>
                <button className="ab sm" onClick={() => move(w.id, 1)} title="Neeche">↓</button>
                <button className="ab sm" onClick={() => duplicate(w)} title="Copy">⧉</button>
                <button className="ab sm" onClick={() => { setEditing({ ...w }); setIsNew(false); }}>✏ Edit</button>
                <a className="ab sm" href={`/websites/${w.slug}`} target="_blank" rel="noopener noreferrer">↗</a>
                <button className="ab sm danger" onClick={() => confirm(`"${w.title}" delete karni hai?`) && remove(w.id)}>🗑</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SiteForm({ site, isNew, categories, onSave, onCancel }) {
  const [s, setS] = useState(site);
  const set = (k) => (v) => setS((x) => ({ ...x, [k]: v }));
  const [err, setErr] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!s.title.trim()) return setErr('Title zaroori hai.');
    onSave(s);
  }

  return (
    <form onSubmit={submit} className="site-form">
      <div className="form-top">
        <h2>{isNew ? '➕ Nayi Website' : `✏ Edit: ${site.title}`}</h2>
        <div className="row">
          <button type="button" className="ab" onClick={onCancel}>Cancel</button>
          <button className="ab primary">✔ Done (list me add karo)</button>
        </div>
      </div>
      {err && <div className="alert warn">{err}</div>}

      <div className="a-card">
        <h3>Basic</h3>
        <div className="af-grid">
          <Text label="Website ka naam *" value={s.title} onChange={(v) => setS((x) => ({ ...x, title: v, slug: isNew && (!x.slug || x.slug === slugify(x.title)) ? slugify(v) : x.slug }))} />
          <Text label="URL slug" value={s.slug} onChange={set('slug')} hint="/websites/<slug> — khali chhodo to auto bante hai" />
          <Select
            label="Category"
            value={s.category}
            onChange={set('category')}
            options={[{ value: '', label: '— None —' }, ...categories.map((c) => ({ value: c.id, label: `${c.emoji} ${c.name}` }))]}
          />
          <Text label="Badge (optional)" value={s.badge} onChange={set('badge')} placeholder="HOT / NEW / BEST VALUE" maxLength={20} />
          <Text label="Short description" value={s.shortDesc} onChange={set('shortDesc')} wide maxLength={300} hint="Card pe 2 line dikhegi" />
          <Area
            label="Full description"
            value={s.description}
            onChange={set('description')}
            rows={8}
            hint="Format: '# Heading', '- bullet', '**bold**'. Khali line = naya paragraph."
          />
        </div>
      </div>

      <div className="a-card">
        <h3>Images & Demo</h3>
        <div className="af-grid">
          <ImageField label="Main image / screenshot" value={s.image} onChange={set('image')} />
          <Area label="Gallery images (ek line me ek link)" value={s.gallery} onChange={set('gallery')} rows={3} placeholder="https://...&#10;https://..." />
          <Text label="Live demo link" value={s.demoUrl} onChange={set('demoUrl')} placeholder="https://demo.example.com" wide />
        </div>
      </div>

      <div className="a-card">
        <h3>💰 Pricing</h3>
        <div className="af-grid">
          <Toggle label="Buy option dikhao" checked={s.buyEnabled} onChange={set('buyEnabled')} />
          <div />
          <Num label="Buy price" value={s.buyPrice} onChange={set('buyPrice')} />
          <Num label="Purana price (cut hua)" value={s.oldPrice} onChange={set('oldPrice')} hint="Discount % apne aap dikhega" />
          <Toggle label="Rent option dikhao" checked={s.rentEnabled} onChange={set('rentEnabled')} />
          <div />
          <Num label="Rent price" value={s.rentPrice} onChange={set('rentPrice')} />
          <Text label="Rent period" value={s.rentPeriod} onChange={set('rentPeriod')} placeholder="/month" />
        </div>
      </div>

      <div className="a-card">
        <h3>Details</h3>
        <div className="af-grid">
          <Area label="Features (ek line me ek)" value={s.features} onChange={set('features')} rows={6} />
          <Text label="Tech stack" value={s.techStack} onChange={set('techStack')} placeholder="Next.js, Node.js" />
          <Text label="Delivery time" value={s.deliveryTime} onChange={set('deliveryTime')} placeholder="2-3 din" />
          <Text label="Tags (comma se)" value={s.tags} onChange={set('tags')} placeholder="shop, store" wide />
        </div>
      </div>

      <div className="a-card">
        <h3>Visibility</h3>
        <div className="af-grid">
          <Toggle label="Website pe dikhao (Visible)" checked={s.visible} onChange={set('visible')} />
          <Toggle label="Featured (home page pe)" checked={s.featured} onChange={set('featured')} />
          <Select
            label="Status"
            value={s.status}
            onChange={set('status')}
            options={[{ value: 'available', label: 'Available' }, { value: 'sold', label: 'Sold out' }]}
          />
        </div>
      </div>

      <div className="form-bottom">
        <button type="button" className="ab" onClick={onCancel}>Cancel</button>
        <button className="ab primary lg">✔ Done (list me add karo)</button>
      </div>
      <p className="muted-a" style={{ textAlign: 'right' }}>
        Note: "Done" dabane ke baad upar <b>Save Changes</b> dabana mat bhulna — tab hi website pe live hoga.
      </p>
    </form>
  );
}
