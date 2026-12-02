const grounds = ["#d9f0e4", "#ffd2e7", "#f4d5e4", "#eef6f2", "#f8f5f2"];
const inks = ["#2f6b52", "#9a4e6c", "#3e6b58", "#c46b90"];

function hash(seed: string) {
  let value = 0;
  for (const char of seed) value = (value * 33 + char.charCodeAt(0)) >>> 0;
  return value;
}

export default function ChartThumb({ seed }: { seed: string }) {
  const n = hash(seed);
  const ground = grounds[n % grounds.length];
  const ink = inks[(n >>> 3) % inks.length];
  const accent = inks[(n >>> 6) % inks.length];
  const kind = n % 3;
  const bars = Array.from({ length: 6 }, (_, index) => 22 + ((n >>> (index * 2)) & 31));
  const points = bars.map((height, index) => ({
    x: 28 + index * 52,
    y: 158 - height * 2.4,
  }));

  return (
    <svg viewBox="0 0 320 200" role="img" aria-hidden="true" className="block h-full w-full">
      <rect width="320" height="200" fill={ground} />
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round">
        {kind === 0
          ? bars.map((height, index) => (
              <line
                key={index}
                x1={36 + index * 46}
                x2={36 + index * 46}
                y1={168}
                y2={168 - height * 3.1}
              />
            ))
          : null}
        {kind === 1 ? (
          <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} />
        ) : null}
      </g>
      {kind === 2 ? (
        <g>
          <circle cx="118" cy="100" r="52" fill="none" stroke={ink} strokeWidth="16" />
          <circle
            cx="118"
            cy="100"
            r="52"
            fill="none"
            stroke={accent}
            strokeWidth="16"
            strokeDasharray={`${40 + (n % 50)} 220`}
            transform="rotate(-90 118 100)"
          />
          <rect x="196" y="58" width="78" height="10" rx="5" fill={ink} opacity="0.85" />
          <rect x="196" y="82" width="62" height="10" rx="5" fill={accent} opacity="0.8" />
          <rect x="196" y="106" width="70" height="10" rx="5" fill={ink} opacity="0.45" />
        </g>
      ) : (
        <g fill={accent}>
          {(kind === 1 ? points : bars.map((height, index) => ({ x: 36 + index * 46, y: 168 - height * 3.1 }))).map((point) => (
            <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="5" />
          ))}
        </g>
      )}
    </svg>
  );
}
