import Catalog from '@/components/Catalog';
import { getContent } from '@/lib/db';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sabhi Websites' };

export default async function WebsitesPage({ searchParams }) {
  const { settings, websites, categories } = await getContent();
  const sites = websites.filter((w) => w.visible);
  const initial = categories.some((c) => c.id === searchParams?.cat) ? searchParams.cat : 'all';

  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Collection</span>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(28px,4.5vw,44px)' }}>
            Sabhi <span className="grad">Websites</span>
          </h1>
          <p>Filter karke apni pasand ki website dhundo. Buy ya Rent — dono options available.</p>
        </div>
        <Catalog
          sites={sites}
          categories={categories}
          settings={settings}
          base={getBaseUrl()}
          initialCategory={initial}
        />
      </div>
    </section>
  );
}
