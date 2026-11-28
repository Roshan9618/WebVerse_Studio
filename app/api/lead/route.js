import { NextResponse } from 'next/server';
import { addLead } from '@/lib/db';
import { clientIp, limited } from '@/lib/rate';
import { uid } from '@/lib/util';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (limited(`lead:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Thodi der baad try karo.' }, { status: 429 });
  }
  let b = {};
  try {
    b = await req.json();
  } catch {}

  // honeypot: bots fill this hidden field
  if (b.hp) return NextResponse.json({ ok: true });

  const name = String(b.name || '').trim().slice(0, 80);
  const phone = String(b.phone || '').trim().slice(0, 25);
  const message = String(b.message || '').trim().slice(0, 1000);
  if (name.length < 2) return NextResponse.json({ error: 'Naam likho.' }, { status: 400 });
  if (phone.replace(/\D/g, '').length < 7) {
    return NextResponse.json({ error: 'Sahi phone / WhatsApp number likho.' }, { status: 400 });
  }

  try {
    await addLead({
      id: uid('lead'),
      name,
      phone,
      message,
      websiteId: String(b.websiteId || '').slice(0, 60),
      websiteTitle: String(b.websiteTitle || '').slice(0, 120),
      type: ['buy', 'rent', 'custom', 'general'].includes(b.type) ? b.type : 'general',
      status: 'new',
      createdAt: Date.now(),
    });
  } catch (e) {
    console.error('lead save failed', e);
    return NextResponse.json(
      { error: 'Abhi save nahi ho paya. Please WhatsApp pe seedha message karo.' },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}
