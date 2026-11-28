import { NextResponse } from 'next/server';
import { COOKIE, adminConfigured, checkPassword, cookieOptions, createToken } from '@/lib/auth';
import { clientIp, limited } from '@/lib/rate';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD abhi set nahi hai. Vercel > Settings > Environment Variables me daalo.' },
      { status: 500 }
    );
  }
  if (limited(`login:${clientIp(req)}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Bahut zyada koshish. 10 minute baad try karo.' }, { status: 429 });
  }
  let body = {};
  try {
    body = await req.json();
  } catch {}
  if (!checkPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ error: 'Galat password' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions);
  return res;
}
