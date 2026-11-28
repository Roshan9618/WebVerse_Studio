'use client';
import { useMemo, useState } from 'react';
import SiteCard from './SiteCard';

export default function Catalog({ sites, categories, settings, base, initialCategory = 'all' }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(initialCategory);
  const [mode, setMode] = useState('all');
  const [sort, setSort] = useState('featured');

  const usedCats = useMemo(
    () => categories.filter((c) => sites.some((s) => s.category === c.id)),
    [categories, sites]
  );

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = sites.filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false;
      if (mode === 'buy' && !(s.buyEnabled && s.buyPrice !== '')) return false;
      if (mode === 'rent' && !(s.rentEnabled && s.rentPrice !== '')) return false;
      if (needle) {
        const hay = `${s.title} ${s.shortDesc} ${s.tags} ${s.techStack}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    const price = (s) => (s.buyPrice === '' ? Infinity : Number(s.buyPrice));
    if (sort === 'low') r = [...r].sort((a, b) => price(a) - price(b));
    else if (sort === 'high') r = [...r].sort((a, b) => (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)));
    else if (sort === 'new') r = [...r].sort((a, b) => b.createdAt - a.createdAt);
    else r = [...r].sort((a, b) => Number(b.featured) - Number(a.featured));
    return r;
  }, [sites, q, cat, mode, sort]);

  return (
    <div>
      <div className="filters glass">
        <input
          className="input"
          type="search"
          placeholder="🔍 Website search karo (jaise: restaurant, portfolio...)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="filter-row">
          <div className="seg">
            {[
              ['all', 'Sab'],
              ['buy', 'Buy'],
              ['rent', 'Rent'],
            ].map(([k, l]) => (
              <button key={k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>
                {l}
              </button>
            ))}
          </div>
          <select className="input select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured pehle</option>
            <option value="new">Naye pehle</option>
            <option value="low">Price: Low → High</option>
            <option value="high">Price: High → Low</option>
          </select>
        </div>
        <div className="chips-row">
          <button className={`pill ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>
            ✨ Sab
          </button>
          {usedCats.map((c) => (
            <button key={c.id} className={`pill ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
              {c.emoji} {c.name}
            </button>
          ))}
        </div>
      </div>

      <p className="muted count">{list.length} website{list.length === 1 ? '' : 's'} mili</p>

      {list.length ? (
        <div className="grid">
          {list.map((s) => (
            <SiteCard key={s.id} site={s} settings={settings} categories={categories} base={base} />
          ))}
        </div>
      ) : (
        <div className="empty glass">
          <div className="empty-emoji">🔎</div>
          <h3>Koi website nahi mili</h3>
          <p>Filter badal ke dekho ya WhatsApp pe apni requirement batao — hum custom bana denge!</p>
        </div>
      )}
    </div>
  );
}
