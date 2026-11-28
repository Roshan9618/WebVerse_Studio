import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { deleteLead, updateLead } from '@/lib/db';

export const dynamic = 'force-dynamic';

const deny = () => NextResponse.json({ error: 'Login required' }, { status: 401 });

export async function PATCH(req) {
  if (!isAdmin()) return deny();
  const { id, status } = await req.json().catch(() => ({}));
  if (!id || !['new', 'contacted', 'closed'].includes(status)) {
    return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  }
  await updateLead(String(id), { status });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  if (!isAdmin()) return deny();
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  await deleteLead(String(id));
  return NextResponse.json({ ok: true });
}
