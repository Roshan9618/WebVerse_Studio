import WaButton from '@/components/WaButton';
import LeadForm from '@/components/LeadForm';
import { getContent } from '@/lib/db';
import { displayPhone, waLink } from '@/lib/util';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const { settings } = await getContent();
  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Contact</span>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(28px,4.5vw,44px)' }}>
            Humse <span className="grad">Baat Karo</span>
          </h1>
          <p>WhatsApp sabse fast hai. Ya form bharo, hum aapko wapas contact karenge.</p>
        </div>
        <div className="contact-grid">
          <div className="contact-card glass">
            <h2>Direct Contact</h2>
            <p className="muted">Website kharidni ho, rent pe leni ho ya nayi banwani ho — seedha message karo.</p>
            <WaButton href={waLink(settings.whatsapp, settings.generalMessage)} className="btn btn-wa">
              💬 WhatsApp: {displayPhone(settings.whatsapp)}
            </WaButton>
            <WaButton href={waLink(settings.whatsapp, settings.customMessage)} className="btn btn-ghost">
              🛠 Custom Website Request
            </WaButton>
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="btn btn-ghost">✉ {settings.email}</a>
            )}
            {settings.workingHours && <p className="muted">🕙 {settings.workingHours}</p>}
          </div>
          <LeadForm
            whatsapp={settings.whatsapp}
            type="general"
            title="Enquiry Form"
            subtitle="Apni details bharo, hum jaldi reply karenge."
          />
        </div>
      </div>
    </section>
  );
}
