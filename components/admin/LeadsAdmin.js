'use client';
import { useMemo, useState } from 'react';
import { waLink } from '@/lib/util';

const phoneDigits = (p) => {
  const d = String(p).replace(/\D/g, '');
  return d.length === 10 ? '91' + d : d;
};

export default function LeadsAdmin({ leads, setLeads }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (filter === 'all' || l.status === filter) &&
        (!n || `${l.name} ${l.phone} ${l.message} ${l.websiteTitle}`.toLowerCase().includes(n))
    );
  }, [leads, filter, q]);

  async function setStatus(id, status) {
    setError('');
    const res = await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return setError('Status update nahi hua.');
    setLeads((a) => a.map((l) => (l.id === id ? { ...l, status } : l)));
  }

  async function del(id) {
    if (!confirm('Ye enquiry delete karni hai?')) return;
    const res = await fetch('/api/admin/leads', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) return setError('Delete nahi hua.');
    setLeads((a) => a.filter((l) => l.id !== id));
  }

  function exportCsv() {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Date', 'Name', 'Phone', 'Type', 'Website', 'Message', 'Status'],
      ...leads.map((l) => [new Date(l.createdAt).toLocaleString('en-IN'), l.name, l.phone, l.type, l.websiteTitle, l.message, l.status]),
    ];
    const blob = new Blob(['﻿' + rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'leads.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="toolbar">
        <input className="ai" placeholder="🔍 Naam / phone / message…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="ai" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 170 }}>
          <option value="all">Sab ({leads.length})</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <button className="ab" onClick={exportCsv} disabled={!leads.length}>⬇ CSV</button>
      </div>
      {error && <div className="alert warn">{error}</div>}
      {list.length === 0 && <div className="a-card"><p className="muted-a">Koi enquiry nahi mili.</p></div>}
      <div className="lead-list">
        {list.map((l) => (
          <div key={l.id} className="a-card lead">
            <div className="lead-top">
              <div>
                <b>{l.name}</b> <span className={`tag ${l.status}`}>{l.status}</span> <span className="tag">{l.type}</span>
                <small className="muted-a" style={{ display: 'block' }}>
                  {new Date(l.createdAt).toLocaleString('en-IN')}
                  {l.websiteTitle ? ` • ${l.websiteTitle}` : ''}
                </small>
              </div>
              <div className="row wrap-r">
                <a className="ab sm wa" href={waLink(phoneDigits(l.phone), `Hi ${l.name}, aapki enquiry ke baare me baat karni thi.`)} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
                <a className="ab sm" href={`tel:${l.phone}`}>📞 {l.phone}</a>
              </div>
            </div>
            {l.message && <p className="lead-msg">{l.message}</p>}
            <div className="row wrap-r">
              {['new', 'contacted', 'closed'].map((s) => (
                <button key={s} className={`ab sm ${l.status === s ? 'primary' : ''}`} onClick={() => setStatus(l.id, s)}>
                  {s}
                </button>
              ))}
              <button className="ab sm danger" onClick={() => del(l.id)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
