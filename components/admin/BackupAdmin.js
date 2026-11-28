'use client';
import { useRef, useState } from 'react';

export default function BackupAdmin({ data, replaceAll, onReset }) {
  const ref = useRef(null);
  const [msg, setMsg] = useState('');

  function exportJson() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), content: data }, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `website-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importJson(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const content = j.content || j;
      if (!content.websites || !content.settings) throw new Error('Ye valid backup file nahi hai.');
      if (!confirm('Import karne se abhi ka sara content replace ho jayega (Save dabane ke baad). Continue?')) return;
      replaceAll(content);
      setMsg('✔ Import ho gaya. Ab upar "Save Changes" dabao.');
    } catch (ex) {
      setMsg('❌ ' + ex.message);
    }
  }

  return (
    <div>
      <div className="a-card">
        <h3>💾 Backup</h3>
        <p className="muted-a">Pura content (websites, prices, policies, settings) ek JSON file me download karo. Leads is backup me shamil nahi hain — unke liye Leads page ka CSV use karo.</p>
        <div className="row wrap-r">
          <button className="ab primary" onClick={exportJson}>⬇ Backup Download</button>
          <input ref={ref} type="file" accept="application/json,.json" hidden onChange={importJson} />
          <button className="ab" onClick={() => ref.current?.click()}>⬆ Backup Import</button>
        </div>
        {msg && <p style={{ marginTop: 12 }}>{msg}</p>}
      </div>
      <div className="a-card">
        <h3>⚠ Danger Zone</h3>
        <p className="muted-a">Sab kuch starter (default) content pe wapas set ho jayega. Aapki websites, prices aur policies hat jayengi.</p>
        <button
          className="ab danger"
          onClick={() => {
            if (confirm('Pakka? Sara content default pe reset ho jayega!') && confirm('Last confirmation: Reset kar du?')) onReset();
          }}
        >
          🗑 Reset to default
        </button>
      </div>
    </div>
  );
}
