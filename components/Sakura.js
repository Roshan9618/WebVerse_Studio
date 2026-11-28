// Decorative falling sakura petals (pure CSS, deterministic => no hydration mismatch)
export default function Sakura() {
  const petals = Array.from({ length: 16 }, (_, i) => ({
    left: (i * 37 + 11) % 100,
    size: 10 + ((i * 7) % 12),
    delay: -((i * 3.3) % 18),
    dur: 12 + ((i * 5) % 11),
    drift: ((i * 13) % 80) - 40,
  }));
  return (
    <div className="sakura" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            '--drift': `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
