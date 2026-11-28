import Link from 'next/link';
import WaButton from './WaButton';
import { buildMessages, discountPercent, gradientFor, money, waLink } from '@/lib/util';

export default function SiteCard({ site, settings, categories = [], base = '' }) {
  const cat = categories.find((c) => c.id === site.category);
  const msgs = buildMessages(settings, site, base);
  const sold = site.status === 'sold';
  const off = discountPercent(site.oldPrice, site.buyPrice);
  const canBuy = site.buyEnabled && site.buyPrice !== '';
  const canRent = site.rentEnabled && site.rentPrice !== '';

  return (
    <article className={`card site-card ${sold ? 'is-sold' : ''}`}>
      <Link href={`/websites/${site.slug}`} className="site-thumb" aria-label={site.title}>
        {site.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={site.image} alt={site.title} loading="lazy" />
        ) : (
          <div className="site-ph" style={{ background: gradientFor(site.title) }}>
            <span>{site.title.slice(0, 1)}</span>
            <i>{cat?.emoji || '🌐'}</i>
          </div>
        )}
        <div className="thumb-badges">
          {cat && (
            <span className="chip">
              {cat.emoji} {cat.name}
            </span>
          )}
          {site.badge && <span className="chip chip-hot">{site.badge}</span>}
          {site.featured && !site.badge && <span className="chip chip-hot">★ FEATURED</span>}
        </div>
        {sold && <div className="sold-ribbon">SOLD OUT</div>}
      </Link>

      <div className="site-body">
        <h3 className="site-title">
          <Link href={`/websites/${site.slug}`}>{site.title}</Link>
        </h3>
        <p className="site-desc">{site.shortDesc}</p>

        <div className="price-row">
          {canBuy && (
            <div className="price-box">
              <small>BUY</small>
              <b>{money(settings, site.buyPrice)}</b>
              {site.oldPrice !== '' && Number(site.oldPrice) > Number(site.buyPrice) && (
                <s>{money(settings, site.oldPrice)}</s>
              )}
              {off > 0 && <em>{off}% OFF</em>}
            </div>
          )}
          {canRent && (
            <div className="price-box rent">
              <small>RENT</small>
              <b>
                {money(settings, site.rentPrice)}
                <span>{site.rentPeriod}</span>
              </b>
            </div>
          )}
        </div>

        <div className="card-actions">
          <Link href={`/websites/${site.slug}`} className="btn btn-ghost btn-sm">
            Details
          </Link>
          {canBuy && !sold ? (
            <WaButton href={waLink(settings.whatsapp, msgs.buy)} siteId={site.id} className="btn btn-wa btn-sm">
              Buy on WhatsApp
            </WaButton>
          ) : canRent ? (
            <WaButton href={waLink(settings.whatsapp, msgs.rent)} siteId={site.id} className="btn btn-wa btn-sm">
              Rent on WhatsApp
            </WaButton>
          ) : (
            <WaButton href={waLink(settings.whatsapp, settings.generalMessage)} siteId={site.id} className="btn btn-wa btn-sm">
              Enquire
            </WaButton>
          )}
        </div>
      </div>
    </article>
  );
}
