// Shared helpers (safe to use on both server and client)

export function uid(prefix = 'id') {
  return (
    prefix +
    '_' +
    Math.random().toString(36).slice(2, 8) +
    Date.now().toString(36).slice(-4)
  );
}

export function slugify(s = '') {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function waNumber(n = '') {
  const d = String(n).replace(/\D/g, '');
  if (d.length === 10) return '91' + d;
  return d;
}

export function waLink(number, text = '') {
  return `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(text)}`;
}

export function displayPhone(n = '') {
  const d = waNumber(n);
  if (d.length === 12 && d.startsWith('91')) {
    return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  }
  return d ? '+' + d : '';
}

export function fill(tpl = '', vars = {}) {
  return String(tpl).replace(/\{(\w+)\}/g, (m, k) =>
    Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m
  );
}

export function money(settings, n) {
  if (n === undefined || n === null || n === '') return '';
  const num = Number(n);
  if (Number.isNaN(num)) return '';
  return (settings?.currency || '₹') + num.toLocaleString('en-IN');
}

export function discountPercent(oldPrice, price) {
  const o = Number(oldPrice);
  const p = Number(price);
  if (!o || !p || o <= p) return 0;
  return Math.round(((o - p) / o) * 100);
}

export function lines(text = '') {
  return String(text)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function csv(text = '') {
  return String(text)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

// Deterministic gradient for sites that have no image
export function gradientFor(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  const a = h % 360;
  const b = (a + 60 + (h % 80)) % 360;
  return `linear-gradient(135deg, hsl(${a} 85% 55%), hsl(${b} 90% 45%))`;
}

export function buildMessages(settings, site, base = '') {
  const url = base && site ? `${base}/websites/${site.slug}` : '';
  const vars = {
    title: site?.title || '',
    price: money(settings, site?.buyPrice),
    rent: money(settings, site?.rentPrice) + (site?.rentPeriod || ''),
    url,
  };
  return {
    buy: fill(settings.buyMessage, vars).trim(),
    rent: fill(settings.rentMessage, vars).trim(),
  };
}
