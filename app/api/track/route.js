import { NextResponse } from 'next/server';
import { incStat } from '@/lib/db';
import { clientIp, limited } from '@/lib/rate';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (limited(`track:${clientIp(req)}`, 60, 60 * 1000)) return NextResponse.json({ ok: true });
  let b = {};
  try {
    b = await req.json();
  } catch {}
  const type = b.type === 'wa' ? 'wa' : b.type === 'view' ? 'view' : null;
  const id = String(b.id || '');
  if (!type || !/^[\w-]{1,60}$/.test(id)) return NextResponse.json({ ok: true });
  await incStat(`${type}:${id}`);
  return NextResponse.json({ ok: true });
}
