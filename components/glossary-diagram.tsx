import type { ReactNode } from "react";

const ink = "#191C1A";
const green = "#2F6B52";
const sage = "#98C3AF";
const blush = "#FFD2E7";
const rose = "#E0AEC5";
const white = "#FFFFFF";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 640 360" className="glossary-svg" aria-hidden="true">
      <rect width="640" height="360" rx="28" fill="#FFF8F3" />
      <rect width="640" height="14" fill={blush} />
      <rect y="346" width="640" height="14" fill={sage} />
      <path d="M28 36 q 18 -16 36 2" fill="none" stroke={rose} strokeWidth="3" strokeLinecap="round" />
      <circle cx="590" cy="42" r="9" fill="#FFF3C4" stroke={ink} strokeWidth="2" />
      <rect x="548" y="28" width="18" height="18" rx="4" fill="#E4D4F5" transform="rotate(-8 557 37)" />
      {children}
    </svg>
  );
}

function Box({ x, y, w, h, fill, text, size = 18 }: { x: number | string; y: number | string; w: number | string; h: number | string; fill: string; text: string; size?: number }) {
  const nx = Number(x);
  const ny = Number(y);
  const nw = Number(w);
  const nh = Number(h);
  return (
    <g>
      <rect x={nx} y={ny} width={nw} height={nh} rx="16" fill={fill} stroke={ink} strokeWidth="2.5" />
      <text x={nx + nw / 2} y={ny + nh / 2 + 6} textAnchor="middle" fontSize={size} fontFamily="ui-sans-serif, system-ui, sans-serif" fontWeight="650" fill={ink}>
        {text}
      </text>
    </g>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number | string; y1: number | string; x2: number | string; y2: number | string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={green} strokeWidth="3" markerEnd="url(#g-arrow)" />;
}

function Defs() {
  return (
    <defs>
      <marker id="g-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L7,3 L0,6 Z" fill={green} />
      </marker>
    </defs>
  );
}

const diagrams: Record<string, ReactNode> = {
  record: (
    <>
      <circle cx="120" cy="180" r="28" fill={blush} stroke={ink} strokeWidth="2.5" />
      <Arrow x1="150" y1="180" x2="230" y2="180" />
      <Box x="240" y="130" w="280" h="100" fill={white} text="record" />
    </>
  ),
  decide: (
    <>
      <Box x="40" y="130" w="150" h="90" fill={blush} text="question" />
      <Arrow x1="190" y1="175" x2="250" y2="175" />
      <Box x="250" y="130" w="150" h="90" fill={sage} text="record" />
      <Arrow x1="400" y1="175" x2="460" y2="175" />
      <Box x="460" y="130" w="140" h="90" fill={white} text="choice" />
    </>
  ),
  marketing: (
    <>
      <Box x="40" y="50" w="150" h="70" fill={blush} text="ad" />
      <Box x="40" y="145" w="150" h="70" fill={sage} text="site" />
      <Box x="40" y="240" w="150" h="70" fill="#E4D4F5" text="app" />
      <Arrow x1="190" y1="85" x2="300" y2="170" />
      <Arrow x1="190" y1="180" x2="300" y2="180" />
      <Arrow x1="190" y1="275" x2="300" y2="190" />
      <Box x="310" y="130" w="250" h="100" fill={white} text="marketing record" size={16} />
    </>
  ),
  event: (
    <>
      <Box x="36" y="70" w="220" h="210" fill={white} text="" />
      <text x="146" y="120" textAnchor="middle" fontSize="20" fontWeight="700" fill={ink}>event</text>
      <rect x="60" y="145" width="170" height="36" rx="10" fill={blush} />
      <text x="145" y="169" textAnchor="middle" fontSize="15" fill={ink}>parameter</text>
      <rect x="60" y="195" width="170" height="36" rx="10" fill={sage} />
      <text x="145" y="219" textAnchor="middle" fontSize="15" fill={ink}>value</text>
      <Box x="300" y="80" w="280" h="80" fill="#E4D4F5" text="user" />
      <Box x="300" y="190" w="280" h="80" fill="#FFF3C4" text="session" />
    </>
  ),
  cookie: (
    <>
      <Box x="40" y="110" w="240" h="150" fill={sage} text="your site" />
      <Box x="360" y="110" w="240" h="150" fill="#FFD8C2" text="other domain" />
      <line x1="330" y1="160" x2="360" y2="130" stroke={rose} strokeWidth="4" />
      <line x1="360" y1="130" x2="330" y2="100" stroke={rose} strokeWidth="4" />
    </>
  ),
  tag: (
    <>
      <Box x="30" y="120" w="160" h="110" fill={blush} text="page" />
      <Arrow x1="190" y1="175" x2="250" y2="175" />
      <Box x="250" y="120" w="150" h="110" fill={sage} text="tag" />
      <Arrow x1="400" y1="175" x2="460" y2="175" />
      <Box x="460" y="120" w="150" h="110" fill={white} text="platform" />
    </>
  ),
  datalayer: (
    <>
      <Box x="30" y="120" w="180" h="120" fill={blush} text="page" />
      <Arrow x1="210" y1="180" x2="270" y2="180" />
      <rect x="280" y="70" width="300" height="70" rx="14" fill={white} stroke={ink} strokeWidth="2.5" />
      <text x="430" y="112" textAnchor="middle" fontSize="16" fill={ink}>purchase</text>
      <rect x="300" y="155" width="280" height="70" rx="14" fill={sage} stroke={ink} strokeWidth="2.5" />
      <text x="440" y="197" textAnchor="middle" fontSize="16" fill={ink}>add_to_cart</text>
      <rect x="320" y="240" width="260" height="70" rx="14" fill={rose} stroke={ink} strokeWidth="2.5" />
      <text x="450" y="282" textAnchor="middle" fontSize="16" fill={ink}>view_item</text>
    </>
  ),
  gtm: (
    <>
      <rect x="70" y="40" width="500" height="280" rx="24" fill={white} stroke={ink} strokeWidth="2.5" />
      <text x="100" y="78" fontSize="16" fontWeight="700" fill={ink}>Container</text>
      <Box x="100" y="100" w="360" h="56" fill={blush} text="Tag" />
      <Box x="100" y="170" w="360" h="56" fill={sage} text="Trigger" />
      <Box x="100" y="240" w="360" h="56" fill={rose} text="Variable" />
    </>
  ),
  ga4: (
    <>
      <Box x="30" y="70" w="140" h="56" fill={blush} text="event" />
      <Box x="30" y="150" w="140" h="56" fill={sage} text="event" />
      <Box x="30" y="230" w="140" h="56" fill="#FFF3C4" text="conversion" />
      <Arrow x1="170" y1="180" x2="250" y2="180" />
      <rect x="260" y="60" width="330" height="240" rx="20" fill={white} stroke={ink} strokeWidth="2.5" />
      <text x="290" y="100" fontSize="18" fontWeight="700" fill={ink}>report</text>
      <rect x="300" y="180" width="36" height="80" rx="8" fill={sage} />
      <rect x="350" y="140" width="36" height="120" rx="8" fill={rose} />
      <rect x="400" y="160" width="36" height="100" rx="8" fill={blush} />
      <rect x="450" y="120" width="36" height="140" rx="8" fill={sage} />
    </>
  ),
  utm: (
    <>
      <rect x="40" y="50" width="560" height="64" rx="14" fill={white} stroke={ink} strokeWidth="2.5" />
      <text x="64" y="90" fontSize="18" fill={ink}>link ? utm_source</text>
      <Box x="40" y="160" w="160" h="70" fill={blush} text="source" />
      <Arrow x1="200" y1="195" x2="250" y2="195" />
      <Box x="250" y="150" w="160" h="90" fill={sage} text="touch" />
      <Arrow x1="410" y1="195" x2="450" y2="195" />
      <Box x="450" y="150" w="150" h="90" fill="#FFF3C4" text="conversion" />
    </>
  ),
  consent: (
    <>
      <rect x="40" y="50" width="560" height="260" rx="24" fill={white} stroke={ink} strokeWidth="2.5" />
      <rect x="70" y="180" width="500" height="100" rx="16" fill={blush} stroke={ink} strokeWidth="2.5" />
      <text x="96" y="218" fontSize="18" fontWeight="700" fill={ink}>Consent</text>
      <rect x="250" y="200" width="110" height="40" rx="12" fill={sage} stroke={ink} strokeWidth="2" />
      <text x="305" y="226" textAnchor="middle" fontSize="15" fill={ink}>accept</text>
      <rect x="380" y="200" width="110" height="40" rx="12" fill={white} stroke={ink} strokeWidth="2" />
      <text x="435" y="226" textAnchor="middle" fontSize="15" fill={ink}>decline</text>
    </>
  ),
  signal: (
    <>
      <Box x="40" y="120" w="170" h="110" fill={blush} text="browser" />
      <line x1="210" y1="160" x2="280" y2="130" stroke={rose} strokeWidth="4" />
      <line x1="280" y1="130" x2="250" y2="110" stroke={rose} strokeWidth="4" />
      <text x="250" y="100" fontSize="16" fill={ink}>blocked</text>
      <Box x="360" y="120" w="200" h="110" fill="#FFF3C4" text="platform" />
    </>
  ),
  server: (
    <>
      <Box x="30" y="130" w="150" h="90" fill={blush} text="browser" />
      <Arrow x1="180" y1="175" x2="240" y2="175" />
      <Box x="240" y="120" w="160" h="110" fill={sage} text="server" />
      <Arrow x1="400" y1="155" x2="450" y2="100" />
      <Arrow x1="400" y1="195" x2="450" y2="250" />
      <Box x="450" y="60" w="150" h="70" fill={white} text="GA4" />
      <Box x="450" y="220" w="150" h="70" fill="#E4D4F5" text="ads" />
    </>
  ),
  sgtm: (
    <>
      <Box x="30" y="50" w="170" h="80" fill="#FFF3C4" text="request" />
      <Arrow x1="115" y1="130" x2="115" y2="170" />
      <Box x="30" y="170" w="170" h="80" fill={sage} text="client" />
      <Arrow x1="200" y1="210" x2="260" y2="210" />
      <Box x="260" y="170" w="150" h="80" fill={white} text="tag" />
      <Arrow x1="410" y1="210" x2="470" y2="210" />
      <Box x="470" y="170" w="140" h="80" fill={rose} text="platform" />
      <text x="260" y="300" fontSize="16" fill={ink}>host: your domain</text>
    </>
  ),
  "first-party": (
    <>
      <Box x="30" y="130" w="150" h="90" fill={blush} text="person" />
      <Arrow x1="180" y1="175" x2="240" y2="175" />
      <Box x="240" y="120" w="160" h="110" fill={sage} text="your site" />
      <Arrow x1="400" y1="175" x2="450" y2="175" />
      <Box x="450" y="130" w="150" h="90" fill="#FFF3C4" text="your record" />
    </>
  ),
  capi: (
    <>
      <Box x="30" y="60" w="170" h="80" fill={sage} text="sunucu" />
      <Arrow x1="200" y1="100" x2="280" y2="100" />
      <Box x="280" y="50" w="200" h="100" fill={rose} text="Conversions API" size={16} />
      <Box x="30" y="210" w="170" h="80" fill={blush} text="permitted" />
      <Arrow x1="200" y1="250" x2="280" y2="250" />
      <Box x="280" y="200" w="230" h="100" fill={white} text="Enhanced" size={16} />
    </>
  ),
  bigquery: (
    <>
      <Box x="30" y="130" w="140" h="90" fill={blush} text="GA4" />
      <Arrow x1="170" y1="175" x2="230" y2="175" />
      <rect x="240" y="70" width="340" height="220" rx="18" fill={white} stroke={ink} strokeWidth="2.5" />
      <rect x="264" y="96" width="292" height="36" rx="8" fill={sage} />
      <rect x="264" y="144" width="292" height="36" rx="8" fill="#E7F6EF" />
      <rect x="264" y="192" width="292" height="36" rx="8" fill="#E7F6EF" />
      <text x="280" y="270" fontSize="16" fill={ink}>raw table</text>
    </>
  ),
  models: (
    <>
      <circle cx="90" cy="120" r="22" fill={blush} stroke={ink} strokeWidth="2.5" />
      <circle cx="180" cy="120" r="22" fill={sage} stroke={ink} strokeWidth="2.5" />
      <circle cx="270" cy="120" r="22" fill={rose} stroke={ink} strokeWidth="2.5" />
      <text x="90" y="180" textAnchor="middle" fontSize="14" fill={ink}>touch</text>
      <text x="270" y="180" textAnchor="middle" fontSize="14" fill={ink}>last</text>
      <Box x="360" y="70" w="230" h="70" fill={white} text="last click" size={16} />
      <Box x="360" y="180" w="230" h="70" fill={sage} text="the whole path" size={16} />
    </>
  ),
  mmm: (
    <>
      <Box x="40" y="40" w="240" h="80" fill={white} text="total result" size={16} />
      <Arrow x1="160" y1="120" x2="100" y2="170" />
      <Arrow x1="160" y1="120" x2="220" y2="170" />
      <Box x="30" y="180" w="120" h="70" fill={blush} text="channel" />
      <Box x="170" y="180" w="120" h="70" fill={sage} text="channel" />
      <Box x="380" y="80" w="210" h="70" fill="#E4D4F5" text="with" />
      <Box x="380" y="180" w="210" h="70" fill={white} text="without" />
      <text x="400" y="290" fontSize="15" fill={ink}>the difference</text>
    </>
  ),
};

export default function GlossaryDiagram({ name }: { name: string }) {
  return (
    <Frame>
      <Defs />
      {diagrams[name] ?? diagrams.record}
    </Frame>
  );
}
