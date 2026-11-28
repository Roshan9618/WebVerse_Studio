import Link from 'next/link';
import { notFound } from 'next/navigation';
import RichText from '@/components/RichText';
import { getContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { policies } = await getContent();
  const p = policies.find((x) => x.slug === params.slug && x.visible);
  return { title: p ? p.title : 'Not found' };
}

export default async function PolicyPage({ params }) {
  const { policies, settings } = await getContent();
  const p = policies.find((x) => x.slug === params.slug && x.visible);
  if (!p) notFound();
  const others = policies.filter((x) => x.visible && x.slug !== p.slug);

  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <div className="policy-wrap glass">
          <div className="crumbs">
            <Link href="/">Home</Link> / <Link href="/policies">Policies</Link> / {p.title}
          </div>
          <h1 className="grad">{p.title}</h1>
          <RichText text={p.content} settings={settings} />
        </div>
        {others.length > 0 && (
          <div className="policy-list">
            {others.map((o) => (
              <Link key={o.slug} href={`/policies/${o.slug}`} className="glass">
                📄 {o.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
