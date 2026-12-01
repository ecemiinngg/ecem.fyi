/** Static dark cover, shown until a Spline scene is configured and allowed to load. */
export default function HeroPoster() {
  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="1440" height="900" fill="#101412" />
      <ellipse cx="1180" cy="160" rx="460" ry="300" fill="#A8C0A6" opacity="0.28" />
      <ellipse cx="180" cy="820" rx="380" ry="240" fill="#232A26" />
      <ellipse cx="220" cy="120" rx="180" ry="120" fill="#1A201C" />

      <g transform="translate(980 250) rotate(-8)">
        <rect x="16" y="18" width="250" height="320" fill="#FFD2E7" />
        <rect x="16" y="322" width="250" height="16" fill="#F6C7DD" />
        <rect width="250" height="320" fill="#1A201C" stroke="#A8C0A6" strokeWidth="1.5" />
        <polyline
          points="28,250 70,210 112,228 154,150 196,168 230,96"
          fill="none"
          stroke="#A8C0A6"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <g fill="#F4F1EE">
          <circle cx="70" cy="210" r="4" />
          <circle cx="112" cy="228" r="4" />
          <circle cx="154" cy="150" r="4" />
          <circle cx="196" cy="168" r="4" />
          <circle cx="230" cy="96" r="4" />
        </g>
        <rect x="28" y="28" width="72" height="8" fill="#A3AAA4" />
        <rect x="28" y="44" width="46" height="6" fill="#232A26" />
      </g>

      <g transform="translate(150 340) rotate(7)">
        <rect x="14" y="14" width="210" height="250" fill="#FFD2E7" />
        <rect width="210" height="250" fill="#232A26" stroke="#F4F1EE" strokeOpacity="0.35" />
        <path d="M24 190 H54 V150 H84 V120 H114 V168 H144 V96 H174 V140 H196" fill="none" stroke="#F6C7DD" strokeWidth="8" />
        <rect x="24" y="28" width="90" height="8" fill="#A8C0A6" />
      </g>

      <g fill="#F6C7DD">
        <circle cx="120" cy="210" r="7" />
        <circle cx="760" cy="140" r="5" />
        <circle cx="690" cy="760" r="8" />
        <circle cx="1320" cy="640" r="6" />
        <circle cx="860" cy="620" r="4" />
        <rect x="430" y="150" width="10" height="10" transform="rotate(18 435 155)" />
        <rect x="1240" y="470" width="12" height="12" transform="rotate(-24 1246 476)" />
        <rect x="300" y="640" width="8" height="8" transform="rotate(30 304 644)" />
      </g>

    </svg>
  );
}
