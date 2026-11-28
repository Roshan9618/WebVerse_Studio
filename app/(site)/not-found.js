import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap not-found">
      <div>
        <h1 className="grad">404</h1>
        <p className="muted" style={{ margin: '10px 0 24px' }}>
          Ye page nahi mila — shayad hata diya gaya ya link galat hai.
        </p>
        <Link href="/websites" className="btn btn-primary">Websites Dekho</Link>
      </div>
    </div>
  );
}
