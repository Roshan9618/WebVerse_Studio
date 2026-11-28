import Link from 'next/link';
import { Logo } from './Navbar';
import { displayPhone, waLink } from '@/lib/util';

export default function Footer({ settings, policies }) {
  const socials = [
    ['instagram', 'Instagram'],
    ['youtube', 'YouTube'],
    ['telegram', 'Telegram'],
    ['facebook', 'Facebook'],
  ].filter(([k]) => settings[k]);

  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo name={settings.brandName} />
          <p className="muted" style={{ marginTop: 12, maxWidth: 320 }}>
            {settings.footerText}
          </p>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map(([k, label]) => (
                <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h4>Quick Links</h4>
          <Link href="/">Home</Link>
          <Link href="/websites">Websites</Link>
          <Link href="/#services">Services</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div>
          <h4>Policies</h4>
          {policies.map((p) => (
            <Link key={p.slug} href={`/policies/${p.slug}`}>
              {p.title}
            </Link>
          ))}
        </div>
        <div>
          <h4>Contact</h4>
          <a href={waLink(settings.whatsapp, settings.generalMessage)} target="_blank" rel="noopener noreferrer">
            WhatsApp: {displayPhone(settings.whatsapp)}
          </a>
          {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
          {settings.workingHours && <span className="muted">🕙 {settings.workingHours}</span>}
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
        </span>
        <span className="jp">アニメ · ウェブ · デザイン</span>
      </div>
    </footer>
  );
}
