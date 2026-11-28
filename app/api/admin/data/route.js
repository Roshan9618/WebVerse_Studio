import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { getContent, getLeads, getStats, hasRedis, resetContent, saveContent } from '@/lib/db';
import { sanitizeContent } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

const deny = () => NextResponse.json({ error: 'Login required' }, { status: 401 });

export async function GET() {
  if (!isAdmin()) return deny();
  const [content, leads, stats] = await Promise.all([getContent(), getLeads(), getStats()]);
  return NextResponse.json({
    content,
    leads,
    stats,
    storage: hasRedis ? 'redis' : 'file',
    onVercel: Boolean(process.env.VERCEL),
  });
}

export async function PUT(req) {
  if (!isAdmin()) return deny();
  try {
    const body = await req.json();
    const clean = sanitizeContent(body.content);
    const json = JSON.stringify(clean);
    if (json.length > 900_000) {
      return NextResponse.json({ error: 'Data bahut bada hai (900KB se kam rakho).' }, { status: 413 });
    }
    await saveContent(clean);
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, content: clean });
  } catch (e) {
    const msg = String(e?.message || e);
    const readonly = /EROFS|read-only|EACCES|ENOENT/i.test(msg);
    return NextResponse.json(
      {
        error: readonly
          ? 'Save nahi ho paya: Database connect nahi hai. Vercel > Storage me Upstash Redis (free) connect karo (README dekho).'
          : 'Save failed: ' + msg,
      },
      { status: 500 }
    );
  }
}

// Reset everything back to the starter content
export async function DELETE() {
  if (!isAdmin()) return deny();
  try {
    const content = await resetContent();
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, content });
  } catch (e) {
    return NextResponse.json({ error: 'Reset failed: ' + String(e?.message || e) }, { status: 500 });
  }
}
