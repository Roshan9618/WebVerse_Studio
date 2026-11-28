'use client';
import { useEffect } from 'react';

export default function TrackView({ id }) {
  useEffect(() => {
    try {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'view', id }),
        keepalive: true,
      });
    } catch {}
  }, [id]);
  return null;
}
