'use client';
import { useState } from 'react';

export default function AdminLogin() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Login failed');
      window.location.reload();
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-ico">🔐</div>
        <h1>Admin Login</h1>
        <p className="muted-a">Apna admin password daalo.</p>
        <input
          className="ai"
          type="password"
          autoFocus
          placeholder="Password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        {err && <small className="err">{err}</small>}
        <button className="ab primary lg" disabled={busy || !pw}>
          {busy ? 'Checking…' : 'Login'}
        </button>
      </form>
    </div>
  );
}
