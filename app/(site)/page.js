import Link from 'next/link';
import SiteCard from '@/components/SiteCard';
import WaButton from '@/components/WaButton';
import LeadForm from '@/components/LeadForm';
import { getContent } from '@/lib/db';
import { getBaseUrl } from '@/lib/site';
import { waLink } from '@/lib/util';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { settings, websites, categories, services, steps, faqs, testimonials } = await getContent();
  const base = getBaseUrl();
  const visible = websites.filter((w) => w.visible);
  const featured = visible.filter((w) => w.featured).slice(0, 6);
  const shown = featured.length ? featured : visible.slice(0, 6);
  const usedCats = categories.filter((c) => visible.some((w) => w.category === c.id));

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="badge">{settings.heroBadge}</span>
            <h1>
              {settings.heroTitle}
              <span className="grad">{settings.heroHighlight}</span>
            </h1>
            <p className="lead">{settings.heroSubtitle}</p>
            <div className="hero-cta">
              <Link href="/websites" className="btn btn-primary">
                {settings.heroPrimaryCta} →
              </Link>
              <WaButton href={waLink(settings.whatsapp, settings.generalMessage)} className="btn btn-wa">
                {settings.heroSecondaryCta}
              </WaButton>
            </div>
            {settings.stats?.length > 0 && (
              <div className="stats">
                {settings.stats.slice(0, 4).map((s, i) => (
                  <div key={i} className="stat glass">
                    <b className="grad">{s.value}</b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="jp-big">{settings.heroJp}</div>
            <div className="orb" />
            <div className="mock">
              <div className="mock-bar"><i /><i /><i /></div>
              <div className="mock-hero">{settings.brandName}</div>
              <div className="mock-row"><div /><div /><div /></div>
            </div>
            <span className="float-tag t1">⚡ Fast Delivery</span>
            <span className="float-tag t2">💬 WhatsApp Support</span>
            <span className="float-tag t3">🔑 Buy / Rent</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      {usedCats.length > 0 && (
        <section style={{ paddingTop: 10 }}>
          <div className="wrap">
            <div className="chips-row" style={{ justifyContent: 'center' }}>
              {usedCats.map((c) => (
                <Link key={c.id} href={`/websites?cat=${c.id}`} className="pill">
                  {c.emoji} {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED WEBSITES */}
      <section id="websites">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Collection</span>
            <h2>Featured <span className="grad">Websites</span></h2>
            <p>Pasand aaye to seedha WhatsApp pe baat karo — Buy ya Rent, jo aapko suit kare.</p>
          </div>
          {shown.length ? (
            <div className="grid">
              {shown.map((s) => (
                <SiteCard key={s.id} site={s} settings={settings} categories={categories} base={base} />
              ))}
            </div>
          ) : (
            <p className="muted" style={{ textAlign: 'center' }}>Jaldi hi nayi websites aa rahi hain!</p>
          )}
          <div className="center">
            <Link href="/websites" className="btn btn-ghost">Sabhi Websites Dekho →</Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      {services.length > 0 && (
        <section id="services">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Services</span>
              <h2>Hum Kya <span className="grad">Karte Hain</span></h2>
              <p>Ready-made se lekar custom tak — aapki har website ki zarurat ek jagah.</p>
            </div>
            <div className="services">
              {services.map((s, i) => (
                <div key={i} className="service glass">
                  <div className="ico">{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      {steps.length > 0 && (
        <section id="how">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Process</span>
              <h2>Kaise <span className="grad">Kaam Karta Hai</span></h2>
            </div>
            <div className="steps">
              {steps.map((s, i) => (
                <div key={i} className="step glass">
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Reviews</span>
              <h2>Customers <span className="grad">Kya Kehte Hain</span></h2>
            </div>
            <div className="testi">
              {testimonials.map((t, i) => (
                <div key={i} className="t glass">
                  <div className="stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                  <p>“{t.text}”</p>
                  <div className="who">
                    <b>{t.name}</b>
                    <span>{t.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">FAQ</span>
              <h2>Aksar Puche Jaane <span className="grad">Wale Sawal</span></h2>
            </div>
            <div className="faq">
              {faqs.map((f, i) => (
                <details key={i} className="glass">
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CUSTOM CTA + FORM */}
      <section>
        <div className="wrap contact-grid">
          <div className="cta-band">
            <h2>Kuch Alag Chahiye?</h2>
            <p>Aapke business ke liye bilkul nayi custom website — design, development aur launch tak sab hum karenge.</p>
            <div className="hero-cta">
              <WaButton href={waLink(settings.whatsapp, settings.customMessage)} className="btn btn-wa">
                Custom Website Banwao
              </WaButton>
            </div>
          </div>
          <LeadForm
            whatsapp={settings.whatsapp}
            type="custom"
            title="Quick Enquiry"
            subtitle="Number chhodo, hum aapko call / WhatsApp karenge."
          />
        </div>
      </section>
    </>
  );
}
