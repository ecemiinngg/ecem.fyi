import type { ReactNode } from "react";

const ink = "#191C1A";
const green = "#2F6B52";
const hand = "var(--font-hand), Caveat, cursive";

function jitter(seed: number) {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

function sketchPath(x: number, y: number, w: number, h: number, seed: number) {
  const steps = 7;
  const bump = 3.2;
  const sides: [number, number, number, number][] = [
    [x, y, x + w, y],
    [x + w, y, x + w, y + h],
    [x + w, y + h, x, y + h],
    [x, y + h, x, y],
  ];
  let d = "";
  sides.forEach(([x1, y1, x2, y2], side) => {
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t + jitter(seed + side * 20 + i) * bump;
      const py = y1 + (y2 - y1) * t + jitter(seed + side * 20 + i + 5) * bump;
      d += `${d ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
    }
  });
  return `${d}Z`;
}

function Box({
  x, y, w, h, fill, text, seed = 1, size = 22,
}: {
  x: number; y: number; w: number; h: number; fill: string; text: string; seed?: number; size?: number;
}) {
  return (
    <g>
      <path d={sketchPath(x, y, w, h, seed)} fill={fill} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      {text ? (
        <text x={x + w / 2} y={y + h / 2 + 7} textAnchor="middle" fontSize={size} fontFamily={hand} fill={ink}>
          {text}
        </text>
      ) : null}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, bend = -18 }: { x1: number; y1: number; x2: number; y2: number; bend?: number }) {
  const mx = (x1 + x2) / 2 + bend;
  const my = (y1 + y2) / 2 + bend * 0.35;
  const angle = Math.atan2(y2 - my, x2 - mx);
  const ah = 11;
  const tip = { x: x2, y: y2 };
  const left = { x: x2 - ah * Math.cos(angle - 0.45), y: y2 - ah * Math.sin(angle - 0.45) };
  const right = { x: x2 - ah * Math.cos(angle + 0.45), y: y2 - ah * Math.sin(angle + 0.45) };
  return (
    <g fill="none" stroke={green} strokeWidth="2.6" strokeLinecap="round">
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} />
      <path d={`M${left.x.toFixed(1)} ${left.y.toFixed(1)} L${tip.x} ${tip.y} L${right.x.toFixed(1)} ${right.y.toFixed(1)}`} />
    </g>
  );
}

function Note({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontFamily={hand} fontSize="20" fill={green} transform={`rotate(-6 ${x} ${y})`}>
      {children}
    </text>
  );
}

function Cookie({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="0" r="16" fill="#E0AEC5" stroke={ink} strokeWidth="2" />
      <circle cx="-5" cy="-3" r="2" fill={ink} />
      <circle cx="4" cy="2" r="2" fill={ink} />
      <circle cx="-2" cy="6" r="1.6" fill={ink} />
    </g>
  );
}

function Shield({ x, y }: { x: number; y: number }) {
  return (
    <path d={`M${x} ${y} l14 -6 14 6 v12 c0 10 -10 16 -14 18 c-4 -2 -14 -8 -14 -18z`} fill="#C8F0DC" stroke={ink} strokeWidth="2" />
  );
}

function Bulb({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="2" fill="#FFF3C4">
      <circle cx="0" cy="0" r="12" />
      <path d="M-5 10 h10 l-2 8 h-6z" />
    </g>
  );
}

function Star({ x, y, fill = "#FFF3C4" }: { x: number; y: number; fill?: string }) {
  return <polygon points={`${x},${y - 10} ${x + 3},${y - 3} ${x + 10},${y - 2} ${x + 4},${y + 3} ${x + 6},${y + 10} ${x},${y + 6} ${x - 6},${y + 10} ${x - 4},${y + 3} ${x - 10},${y - 2} ${x - 3},${y - 3}`} fill={fill} stroke={ink} strokeWidth="1.4" />;
}

function Heart({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y + 4} c-6 -7 -14 -2 -10 5 c3 5 10 9 10 9 s7 -4 10 -9 c4 -7 -4 -12 -10 -5z`} fill="#FFD2E7" stroke={ink} strokeWidth="1.6" />;
}

function Magnifier({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round">
      <circle cx="0" cy="0" r="12" fill="#E7F6EF" />
      <path d="M8 8 l10 10" />
    </g>
  );
}

function Server({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width="28" height="36" rx="4" fill="#C8F0DC" stroke={ink} strokeWidth="2" />
      <circle cx="8" cy="10" r="2" fill={ink} />
      <circle cx="8" cy="20" r="2" fill={ink} />
      <path d="M14 10 h8 M14 20 h8" stroke={ink} strokeWidth="1.6" />
    </g>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 640 360" className="glossary-svg" aria-hidden="true">
      <path d={sketchPath(8, 8, 624, 344, 3)} fill="#FFF8F3" stroke="#E0AEC5" strokeWidth="3" />
      <path d="M36 28 q 30 -14 58 4" fill="none" stroke="#FFD2E7" strokeWidth="7" strokeLinecap="round" />
      {children}
    </svg>
  );
}

const diagrams: Record<string, ReactNode> = {
  record: (
    <>
      <circle cx="110" cy="180" r="26" fill="#FFD2E7" stroke={ink} strokeWidth="2.2" />
      <Star x={110} y={180} />
      <Arrow x1={148} y1={180} x2={230} y2={168} />
      <Box x={240} y={120} w={250} h={100} fill="#FFFFFF" text="a record" seed={2} />
      <Note x={250} y={100}>what happened</Note>
    </>
  ),
  decide: (
    <>
      <Bulb x={70} y={80} />
      <Box x={36} y={130} w={150} h={86} fill="#FFD2E7" text="question" seed={4} />
      <Arrow x1={190} y1={172} x2={246} y2={168} />
      <Box x={252} y={124} w={140} h={90} fill="#C8F0DC" text="record" seed={5} />
      <Arrow x1={396} y1={170} x2={452} y2={176} bend={12} />
      <Box x={456} y={130} w={140} h={86} fill="#FFF3C4" text="choice" seed={6} />
    </>
  ),
  marketing: (
    <>
      <Box x={30} y={48} w={140} h={64} fill="#FFD2E7" text="ad" seed={7} />
      <Box x={30} y={140} w={140} h={64} fill="#C8F0DC" text="site" seed={8} />
      <Box x={30} y={232} w={140} h={64} fill="#E4D4F5" text="app" seed={9} />
      <Arrow x1={174} y1={80} x2={300} y2={160} bend={-10} />
      <Arrow x1={174} y1={172} x2={300} y2={176} />
      <Arrow x1={174} y1={260} x2={300} y2={190} bend={16} />
      <Box x={308} y={130} w={250} h={96} fill="#FFFFFF" text="marketing record" seed={10} size={20} />
      <Heart x={520} y={118} />
    </>
  ),
  event: (
    <>
      <Box x={30} y={60} w={230} h={210} fill="#FFFFFF" text="" seed={11} />
      <text x="145" y="110" textAnchor="middle" fontSize="26" fontFamily={hand} fill={ink}>event</text>
      <Box x={54} y={130} w={180} h={42} fill="#FFD2E7" text="parameter" seed={12} size={18} />
      <Box x={54} y={186} w={180} h={42} fill="#C8F0DC" text="value" seed={13} size={18} />
      <Box x={290} y={70} w={280} h={78} fill="#E4D4F5" text="user" seed={14} />
      <Box x={290} y={180} w={280} h={78} fill="#FFF3C4" text="session" seed={15} />
      <Note x={300} y={56}>one visit</Note>
    </>
  ),
  cookie: (
    <>
      <Cookie x={90} y={78} />
      <Box x={36} y={110} w={230} h={140} fill="#C8F0DC" text="your site" seed={16} />
      <Box x={360} y={110} w={230} h={140} fill="#FFD8C2" text="other domain" seed={17} />
      <path d="M300 150 l40 -30 M340 120 l-28 -16" fill="none" stroke="#E0AEC5" strokeWidth="3" strokeLinecap="round" />
      <Note x={250} y={90}>not the same cookie</Note>
    </>
  ),
  tag: (
    <>
      <Box x={24} y={120} w={150} h={100} fill="#FFD2E7" text="page" seed={18} />
      <Arrow x1={178} y1={170} x2={236} y2={164} />
      <Box x={242} y={116} w={150} h={108} fill="#C8F0DC" text="tag" seed={19} />
      <Arrow x1={396} y1={168} x2={452} y2={172} bend={14} />
      <Box x={456} y={120} w={150} h={100} fill="#FFFFFF" text="platform" seed={20} />
      <Note x={250} y={96}>this is the tag!</Note>
      <Star x={560} y={100} fill="#FFD2E7" />
    </>
  ),
  datalayer: (
    <>
      <Box x={24} y={120} w={160} h={110} fill="#FFD2E7" text="page" seed={21} />
      <Arrow x1={188} y1={174} x2={250} y2={150} />
      <Box x={258} y={58} w={300} h={64} fill="#FFFFFF" text="purchase" seed={22} />
      <Box x={278} y={140} w={280} h={64} fill="#C8F0DC" text="add_to_cart" seed={23} />
      <Box x={298} y={222} w={260} h={64} fill="#E0AEC5" text="view_item" seed={24} />
      <Note x={270} y={46}>the site writes it</Note>
    </>
  ),
  gtm: (
    <>
      <Box x={60} y={36} w={500} h={280} fill="#FFFFFF" text="" seed={25} />
      <text x="92" y="78" fontSize="22" fontFamily={hand} fill={ink}>container</text>
      <Box x={96} y={96} w={340} h={52} fill="#FFD2E7" text="tag" seed={26} />
      <Box x={96} y={162} w={340} h={52} fill="#C8F0DC" text="trigger" seed={27} />
      <Box x={96} y={228} w={340} h={52} fill="#E4D4F5" text="variable" seed={28} />
      <Note x={460} y={128}>what</Note>
      <Note x={460} y={194}>when</Note>
      <Note x={448} y={262}>which value</Note>
    </>
  ),
  ga4: (
    <>
      <Magnifier x={70} y={70} />
      <Box x={24} y={100} w={140} h={50} fill="#FFD2E7" text="event" seed={29} size={18} />
      <Box x={24} y={164} w={140} h={50} fill="#C8F0DC" text="event" seed={30} size={18} />
      <Box x={24} y={228} w={150} h={50} fill="#FFF3C4" text="conversion" seed={31} size={16} />
      <Arrow x1={176} y1={186} x2={240} y2={180} />
      <Box x={248} y={56} w={340} h={240} fill="#FFFFFF" text="" seed={32} />
      <text x="280" y="100" fontSize="24" fontFamily={hand} fill={ink}>report</text>
      <rect x="292" y="190" width="28" height="70" rx="6" fill="#98C3AF" />
      <rect x="334" y="150" width="28" height="110" rx="6" fill="#E0AEC5" />
      <rect x="376" y="170" width="28" height="90" rx="6" fill="#FFD2E7" />
      <rect x="418" y="130" width="28" height="130" rx="6" fill="#C8F0DC" />
      <Star x={540} y={230} />
    </>
  ),
  utm: (
    <>
      <Box x={36} y={46} w={540} h={58} fill="#FFFFFF" text="link + utm_source" seed={33} size={20} />
      <Box x={36} y={150} w={150} h={70} fill="#FFD2E7" text="source" seed={34} />
      <Arrow x1={190} y1={184} x2={246} y2={180} />
      <Box x={250} y={140} w={150} h={86} fill="#C8F0DC" text="touch" seed={35} />
      <Arrow x1={404} y1={182} x2={456} y2={186} bend={10} />
      <Box x={460} y={142} w={150} h={86} fill="#FFF3C4" text="conversion" seed={36} size={18} />
      <Note x={48} y={130}>a label on the link</Note>
    </>
  ),
  consent: (
    <>
      <Shield x={48} y={48} />
      <Box x={36} y={70} w={560} h={240} fill="#FFFFFF" text="" seed={37} />
      <Box x={64} y={180} w={500} h={96} fill="#FFD2E7" text="" seed={38} />
      <text x="96" y="214" fontSize="24" fontFamily={hand} fill={ink}>consent</text>
      <Box x={250} y={196} w={110} h={42} fill="#C8F0DC" text="accept" seed={39} size={18} />
      <Box x={380} y={196} w={120} h={42} fill="#FFFFFF" text="decline" seed={40} size={18} />
      <Note x={70} y={120}>ask first</Note>
    </>
  ),
  signal: (
    <>
      <Box x={30} y={120} w={170} h={100} fill="#FFD2E7" text="browser" seed={41} />
      <path d="M210 160 q 30 -40 70 -10" fill="none" stroke="#E0AEC5" strokeWidth="3" strokeLinecap="round" />
      <path d="M250 120 l 18 16 M268 120 l -18 16" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <Note x={220} y={100}>blocked</Note>
      <Box x={360} y={120} w={200} h={100} fill="#FFF3C4" text="platform" seed={42} />
    </>
  ),
  server: (
    <>
      <Box x={24} y={130} w={150} h={86} fill="#FFD2E7" text="browser" seed={43} />
      <Arrow x1={178} y1={172} x2={236} y2={168} />
      <Server x={250} y={110} />
      <Box x={246} y={120} w={150} h={100} fill="#C8F0DC" text="server" seed={44} />
      <Arrow x1={400} y1={150} x2={452} y2={100} bend={-8} />
      <Arrow x1={400} y1={190} x2={452} y2={240} bend={8} />
      <Box x={456} y={64} w={140} h={64} fill="#FFFFFF" text="GA4" seed={45} />
      <Box x={456} y={214} w={140} h={64} fill="#E4D4F5" text="ads" seed={46} />
    </>
  ),
  sgtm: (
    <>
      <Server x={520} y={40} />
      <Box x={24} y={46} w={160} h={70} fill="#FFF3C4" text="request" seed={47} />
      <Arrow x1={104} y1={120} x2={104} y2={160} bend={-12} />
      <Box x={24} y={168} w={160} h={74} fill="#C8F0DC" text="client" seed={48} />
      <Arrow x1={188} y1={204} x2={250} y2={204} />
      <Box x={256} y={164} w={140} h={80} fill="#FFFFFF" text="tag" seed={49} />
      <Arrow x1={400} y1={204} x2={458} y2={204} bend={12} />
      <Box x={464} y={164} w={140} h={80} fill="#E0AEC5" text="platform" seed={50} />
      <Note x={250} y={300}>your own domain</Note>
    </>
  ),
  "first-party": (
    <>
      <Heart x={70} y={70} />
      <Box x={24} y={130} w={150} h={86} fill="#FFD2E7" text="person" seed={51} />
      <Arrow x1={178} y1={172} x2={236} y2={170} />
      <Box x={240} y={120} w={160} h={104} fill="#C8F0DC" text="your site" seed={52} />
      <Arrow x1={404} y1={172} x2={456} y2={174} />
      <Box x={460} y={130} w={150} h={86} fill="#FFF3C4" text="your record" seed={53} size={18} />
    </>
  ),
  capi: (
    <>
      <Server x={40} y={40} />
      <Box x={24} y={70} w={160} h={74} fill="#C8F0DC" text="server" seed={54} />
      <Arrow x1={188} y1={106} x2={260} y2={100} />
      <Box x={266} y={56} w={210} h={90} fill="#E0AEC5" text="Conversions API" seed={55} size={18} />
      <Box x={24} y={210} w={160} h={74} fill="#FFD2E7" text="permitted" seed={56} />
      <Arrow x1={188} y1={246} x2={260} y2={246} bend={10} />
      <Box x={266} y={200} w={220} h={90} fill="#FFFFFF" text="Enhanced" seed={57} />
      <Note x={300} y={180}>a match, with permission</Note>
    </>
  ),
  bigquery: (
    <>
      <Box x={24} y={130} w={130} h={80} fill="#FFD2E7" text="GA4" seed={58} />
      <Arrow x1={158} y1={170} x2={220} y2={166} />
      <Box x={228} y={64} w={340} h={220} fill="#FFFFFF" text="" seed={59} />
      <Box x={252} y={92} w={290} h={36} fill="#98C3AF" text="" seed={60} />
      <Box x={252} y={140} w={290} h={36} fill="#E7F6EF" text="" seed={61} />
      <Box x={252} y={188} w={290} h={36} fill="#FFF3C4" text="" seed={62} />
      <Note x={250} y={320}>the raw table</Note>
    </>
  ),
  models: (
    <>
      <circle cx="80" cy="110" r="18" fill="#FFD2E7" stroke={ink} strokeWidth="2" />
      <circle cx="160" cy="110" r="18" fill="#C8F0DC" stroke={ink} strokeWidth="2" />
      <circle cx="240" cy="110" r="18" fill="#E0AEC5" stroke={ink} strokeWidth="2" />
      <Star x={240} y={150} fill="#FFF3C4" />
      <text x="80" y="160" textAnchor="middle" fontFamily={hand} fontSize="16" fill={ink}>touch</text>
      <text x="240" y="188" textAnchor="middle" fontFamily={hand} fontSize="16" fill={ink}>last</text>
      <Box x={320} y={60} w={250} h={70} fill="#FFFFFF" text="last click" seed={63} />
      <Box x={320} y={170} w={250} h={70} fill="#C8F0DC" text="the whole path" seed={64} size={20} />
      <Note x={40} y={230}>a rule, not a fact</Note>
    </>
  ),
  mmm: (
    <>
      <Box x={30} y={36} w={230} h={72} fill="#FFFFFF" text="total result" seed={65} size={20} />
      <Arrow x1={140} y1={112} x2={90} y2={160} bend={-8} />
      <Arrow x1={160} y1={112} x2={210} y2={160} bend={8} />
      <Box x={24} y={168} w={120} h={64} fill="#FFD2E7" text="channel" seed={66} size={16} />
      <Box x={160} y={168} w={120} h={64} fill="#C8F0DC" text="channel" seed={67} size={16} />
      <Box x={360} y={70} w={210} h={64} fill="#E4D4F5" text="with it" seed={68} />
      <Box x={360} y={170} w={210} h={64} fill="#FFFFFF" text="without it" seed={69} />
      <Note x={360} y={270}>what changes?</Note>
    </>
  ),
};

export default function GlossaryDiagram({ name }: { name: string }) {
  return <Frame>{diagrams[name] ?? diagrams.record}</Frame>;
}
