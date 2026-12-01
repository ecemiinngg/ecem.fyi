/** Static room, used on small screens and when motion should stay still. */
export default function HeroFallback() {
  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 880 520"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Ecem at a desk with her white and grey kitten"
    >
      <rect width="880" height="520" fill="#d7efe4" />
      <ellipse cx="160" cy="70" rx="120" ry="70" fill="#eef8f3" />
      <ellipse cx="740" cy="420" rx="180" ry="90" fill="#c5e4d4" />
      <circle cx="70" cy="150" r="8" fill="#ffd2e7" />
      <circle cx="820" cy="90" r="6" fill="#f6c7dd" />
      <circle cx="800" cy="180" r="4" fill="#f8f5f2" />
      <circle cx="90" cy="360" r="5" fill="#7faf98" />

      <g transform="translate(560 78)">
        <rect width="230" height="150" rx="18" fill="#f8f5f2" />
        <rect x="12" y="12" width="206" height="126" rx="10" fill="#d5efe6" />
        <path d="M40 108c18-28 28-18 40-40 10 16 22 8 34-6 8 14 20 10 36-8v54H40z" fill="#7faf98" />
        <rect x="78" y="48" width="6" height="48" fill="#5e8c76" />
        <rect x="168" y="58" width="5" height="38" fill="#5e8c76" />
      </g>

      <ellipse cx="430" cy="430" rx="250" ry="28" fill="#7faf98" opacity="0.45" />
      <rect x="176" y="300" width="500" height="28" rx="14" fill="#e7e0d4" />
      <rect x="168" y="286" width="516" height="22" rx="11" fill="#f7f3ec" />

      <g transform="translate(250 168)">
        <rect x="18" y="78" width="86" height="108" rx="28" fill="#f7f7f5" />
        <circle cx="60" cy="58" r="40" fill="#f2c2a6" />
        <circle cx="78" cy="28" r="22" fill="#9a623f" />
        <path d="M28 48c8-28 28-40 52-36 6 10 4 22-2 30-18 4-36 2-50 6z" fill="#9a623f" />
        <circle cx="46" cy="58" r="3.2" fill="#4b5852" />
        <circle cx="68" cy="58" r="3.2" fill="#4b5852" />
        <ellipse cx="40" cy="68" rx="6" ry="3" fill="#f0b0b0" opacity="0.8" />
        <rect x="8" y="118" width="22" height="58" rx="11" fill="#f2c2a6" transform="rotate(18 19 147)" />
        <rect x="92" y="112" width="22" height="52" rx="11" fill="#f2c2a6" transform="rotate(-24 103 138)" />
      </g>

      <g transform="translate(390 250)">
        <rect width="150" height="12" rx="4" fill="#5e8c76" />
        <rect x="16" y="-78" width="118" height="78" rx="8" fill="#7faf98" />
        <rect x="24" y="-70" width="102" height="62" rx="4" fill="#f4fbf7" />
        <path d="M36-58 52-40 66-48 82-24 104-34" fill="none" stroke="#5e8c76" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g transform="translate(560 214)">
        <ellipse cx="54" cy="78" rx="48" ry="32" fill="#f7f4f0" />
        <circle cx="78" cy="48" r="28" fill="#f7f4f0" />
        <path d="M62 28c2-18 10-22 14-8 6-16 16-12 14 4" fill="#8e8a84" />
        <ellipse cx="78" cy="30" rx="16" ry="10" fill="#8e8a84" />
        <circle cx="70" cy="48" r="3" fill="#4b5852" />
        <circle cx="86" cy="48" r="3" fill="#4b5852" />
        <circle cx="78" cy="56" r="2.4" fill="#e7a0b0" />
        <path d="M28 70c-20 8-28 28-16 36 8-10 18-12 28-8" fill="#6e6a64" />
        <ellipse cx="40" cy="62" rx="16" ry="8" fill="#9a958c" />
      </g>

      <g transform="translate(210 268)">
        <rect x="10" y="18" width="28" height="16" rx="8" fill="#e7f0ea" />
        <circle cx="24" cy="14" r="14" fill="#ffd2e7" />
      </g>
      <g transform="translate(640 300)">
        <rect x="8" y="16" width="26" height="14" rx="7" fill="#e7f0ea" />
        <circle cx="21" cy="12" r="13" fill="#ffd2e7" />
      </g>
      <g transform="translate(188 300)">
        <rect width="22" height="18" rx="4" fill="#f8f5f2" />
        <path d="M22 6c8 0 10 8 4 10" fill="none" stroke="#d9d3cc" strokeWidth="3" />
        <ellipse cx="11" cy="6" rx="7" ry="3" fill="#6b4a3a" />
      </g>
    </svg>
  );
}
