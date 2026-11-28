import Link from 'next/link';

export default function RootNotFound() {
  return (
    <div className="wrap not-found">
      <div>
        <h1 className="grad">404</h1>
        <p className="muted" style={{ margin: '10px 0 24px' }}>Page nahi mila.</p>
        <Link href="/" className="btn btn-primary">Home</Link>
      </div>
    </div>
  );
}
