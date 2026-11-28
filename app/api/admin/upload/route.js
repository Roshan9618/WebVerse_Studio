import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { saveImage } from '@/lib/db';
import { uid } from '@/lib/util';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({ error: 'Login required' }, { status: 401 });
  try {
    const { dataUrl } = await req.json();
    if (typeof dataUrl !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl)) {
      return NextResponse.json({ error: 'Sirf JPG / PNG / WEBP image allowed hai.' }, { status: 400 });
    }
    if (dataUrl.length > 700_000) {
      return NextResponse.json({ error: 'Image bahut badi hai.' }, { status: 413 });
    }
    const id = uid('img');
    await saveImage(id, dataUrl);
    return NextResponse.json({ ok: true, url: `/api/img/${id}` });
  } catch (e) {
    const msg = String(e?.message || e);
    const readonly = /EROFS|read-only|EACCES/i.test(msg);
    return NextResponse.json(
      { error: readonly ? 'Upload ke liye Database (Upstash Redis) connect karo.' : 'Upload failed: ' + msg },
      { status: 500 }
    );
  }
}
