import Link from 'next/link';
import { getContent } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Policies' };

export default async function PoliciesIndex() {
  const { policies } = await getContent();
  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Legal</span>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(28px,4.5vw,44px)' }}>
            Hamari <span className="grad">Policies</span>
          </h1>
          <p>Transparent rules — taaki aapko kabhi koi confusion na ho.</p>
        </div>
        <div className="policy-list">
          {policies.filter((p) => p.visible).map((p) => (
            <Link key={p.slug} href={`/policies/${p.slug}`} className="glass">
              📄 {p.title}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
