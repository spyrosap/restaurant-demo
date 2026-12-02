// Deterministic layout (no randomness at render time) so it stays pure.
const FLAKES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 10 + ((i * 7) % 12),
  duration: 9 + ((i * 5) % 9),
  delay: -((i * 3) % 14),
  glyph: i % 3 === 0 ? "❄" : "•",
}));

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            fontSize: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          {f.glyph}
        </span>
      ))}
    </div>
  );
}
