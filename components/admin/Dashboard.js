'use client';
import { money } from '@/lib/util';

export default function Dashboard({ data, leads, stats, storage, onVercel, go }) {
  const { websites, settings, categories } = data;
  const total = websites.length;
  const live = websites.filter((w) => w.visible && w.status !== 'sold').length;
  const sold = websites.filter((w) => w.status === 'sold').length;
  const hidden = websites.filter((w) => !w.visible).length;
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const totalViews = Object.entries(stats).filter(([k]) => k.startsWith('view:')).reduce((a, [, v]) => a + v, 0);
  const totalWa = Object.entries(stats).filter(([k]) => k.startsWith('wa:')).reduce((a, [, v]) => a + v, 0);

  const rows = websites
    .map((w) => ({ w, views: stats[`view:${w.id}`] || 0, wa: stats[`wa:${w.id}`] || 0 }))
    .sort((a, b) => b.views + b.wa * 3 - (a.views + a.wa * 3))
    .slice(0, 6);
  const maxV = Math.max(1, ...rows.map((r) => r.views));

  const worth = websites.reduce((a, w) => a + (Number(w.buyPrice) || 0), 0);

  return (
    <div>
      {storage === 'file' && onVercel && (
        <div className="alert warn">
          <b>⚠ Database connect nahi hai.</b> Vercel pe changes save nahi honge. Vercel → Storage → <b>Upstash Redis</b> (free) connect karo, phir redeploy. (README me step-by-step likha hai.)
        </div>
      )}
      {storage === 'file' && !onVercel && (
        <div className="alert info">Local mode: data <code>.data/store.json</code> me save ho raha hai. Vercel pe Redis chahiye hoga.</div>
      )}

      <div className="kpis">
        <Kpi label="Total Websites" value={total} sub={`${live} live • ${sold} sold • ${hidden} hidden`} onClick={() => go('websites')} />
        <Kpi label="New Leads" value={newLeads} sub={`${leads.length} total enquiries`} accent onClick={() => go('leads')} />
        <Kpi label="Page Views" value={totalViews} sub="website detail pages" />
        <Kpi label="WhatsApp Clicks" value={totalWa} sub="Buy / Rent / Chat buttons" />
        <Kpi label="Catalog Value" value={money(settings, worth)} sub="sum of buy prices" />
        <Kpi label="Categories" value={categories.length} sub="manage in Categories" onClick={() => go('categories')} />
      </div>

      <div className="two-col">
        <div className="a-card">
          <h3>🔥 Top Websites</h3>
          {rows.length === 0 && <p className="muted-a">Abhi data nahi hai.</p>}
          {rows.map(({ w, views, wa }) => (
            <div key={w.id} className="bar-row">
              <div className="bar-top">
                <span>{w.title}</span>
                <small>{views} views • {wa} WA clicks</small>
              </div>
              <div className="bar"><i style={{ width: `${(views / maxV) * 100}%` }} /></div>
            </div>
          ))}
        </div>

        <div className="a-card">
          <h3>📥 Latest Leads</h3>
          {leads.length === 0 && <p className="muted-a">Abhi koi enquiry nahi aayi.</p>}
          {leads.slice(0, 5).map((l) => (
            <div key={l.id} className="lead-mini">
              <div>
                <b>{l.name}</b> <span className={`tag ${l.status}`}>{l.status}</span>
                <small className="muted-a" style={{ display: 'block' }}>
                  {l.websiteTitle || l.type} • {new Date(l.createdAt).toLocaleDateString('en-IN')}
                </small>
              </div>
              <a className="ab sm wa" href={`https://wa.me/${String(l.phone).replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          ))}
          {leads.length > 5 && <button className="ab sm" onClick={() => go('leads')}>Sab dekho →</button>}
        </div>
      </div>

      <div className="a-card">
        <h3>⚡ Quick Actions</h3>
        <div className="row wrap-r">
          <button className="ab primary" onClick={() => go('websites', 'new')}>+ Nayi Website Add Karo</button>
          <button className="ab" onClick={() => go('settings')}>⚙ Settings</button>
          <button className="ab" onClick={() => go('policies')}>📄 Policies Edit</button>
          <a className="ab" href="/" target="_blank" rel="noopener noreferrer">🌐 Website Dekho ↗</a>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, accent, onClick }) {
  return (
    <div className={`kpi ${accent ? 'accent' : ''} ${onClick ? 'click' : ''}`} onClick={onClick}>
      <small>{label}</small>
      <b>{value}</b>
      <span>{sub}</span>
    </div>
  );
}
