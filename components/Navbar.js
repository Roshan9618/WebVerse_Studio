'use client';
import Link from 'next/link';
import { useState } from 'react';
import WaButton from './WaButton';

const LINKS = [
  ['/', 'Home'],
  ['/websites', 'Websites'],
  ['/#services', 'Services'],
  ['/#how', 'Process'],
  ['/#faq', 'FAQ'],
  ['/contact', 'Contact'],
];

export function Logo({ name }) {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent2)" />
          </linearGradient>
        </defs>
        <path d="M16 2l3.6 9.4L29 12l-7.4 6 2.5 9.6L16 22l-8.1 5.6L10.4 18 3 12l9.4-.6z" fill="url(#lg)" />
      </svg>
      <b>{name}</b>
    </span>
  );
}

export default function Navbar({ brand, waHref }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link href="/" className="nav-logo" onClick={() => setOpen(false)}>
          <Logo name={brand} />
        </Link>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <WaButton href={waHref} className="btn btn-wa btn-sm nav-cta">
            WhatsApp
          </WaButton>
        </nav>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
