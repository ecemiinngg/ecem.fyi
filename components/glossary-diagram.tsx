import type { ReactNode } from "react";

const ink = "#191C1A";
const hand = "var(--font-hand), Caveat, cursive";
const ui = "ui-sans-serif, system-ui, sans-serif";

function jitter(seed: number) {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

function wobble(x: number, y: number, w: number, h: number, seed: number) {
  const bump = 2.4;
  const steps = 5;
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
      const px = x1 + (x2 - x1) * t + jitter(seed + side * 9 + i) * bump;
      const py = y1 + (y2 - y1) * t + jitter(seed + side * 9 + i + 4) * bump;
      d += `${d ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
    }
  });
  return `${d}Z`;
}

function Num({ n, y, color }: { n: string; y: number; color: string }) {
  return (
    <g>
      <circle cx="42" cy={y} r="15" fill="#fff" stroke={color} strokeWidth="2.4" />
      <text x="42" y={y + 5} textAnchor="middle" fontFamily={hand} fontSize="16" fill={ink}>{n}</text>
    </g>
  );
}

function Down({ y }: { y: number }) {
  return <path d={`M42 ${y} q 8 10 0 22`} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />;
}

function Steps({ items }: { items: [string, string, string][] }) {
  return (
    <g>
      <path d={wobble(12, 14, 168, 392, 2)} fill="#FFE8F2" stroke="#E0AEC5" strokeWidth="2" />
      {items.map(([n, label, color], index) => (
        <g key={n}>
          <Num n={n} y={78 + index * 110} color={color} />
          <text x="68" y={84 + index * 110} fontFamily={ui} fontSize="14" fontWeight="700" fill={ink}>{label}</text>
          {index < items.length - 1 ? <Down y={100 + index * 110} /> : null}
        </g>
      ))}
    </g>
  );
}

function Card({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="12" fill="#fff" stroke="#E6DFD8" strokeWidth="1.5" />
      {children}
    </g>
  );
}

function Scribble({ x, y, w }: { x: number; y: number; w: number }) {
  return <path d={`M${x} ${y} q ${w * 0.25} -6 ${w * 0.5} 1 t ${w * 0.5} 2`} fill="none" stroke="#E07A9A" strokeWidth="2.5" strokeLinecap="round" />;
}

function Ellipse({ cx, cy, rx, ry, color = "#2F6B52" }: { cx: number; cy: number; rx: number; ry: number; color?: string }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth="2.2" transform={`rotate(-8 ${cx} ${cy})`} />;
}

function Leader({ x1, y1, x2, y2, n, color, note }: { x1: number; y1: number; x2: number; y2: number; n: string; color: string; note: string }) {
  return (
    <g>
      <path d={`M${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 - 8} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth="2" />
      <circle cx={x2 + 16} cy={y2} r="12" fill="#fff" stroke={color} strokeWidth="2" />
      <text x={x2 + 16} y={y2 + 4} textAnchor="middle" fontFamily={hand} fontSize="13" fill={ink}>{n}</text>
      <text x={x2 + 34} y={y2 + 4} fontFamily={hand} fontSize="15" fill={ink}>{note}</text>
    </g>
  );
}

function Sticker({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g transform={`rotate(-6 ${x} ${y})`}>
      <path d={wobble(x, y, 150, 46, 9)} fill="#FFD2E7" stroke={ink} strokeWidth="2" />
      <text x={x + 75} y={y + 30} textAnchor="middle" fontFamily={hand} fontSize="20" fill="#9A4E6C">{text}</text>
    </g>
  );
}

function Scene({ steps, children }: { steps: [string, string, string][]; children: ReactNode }) {
  return (
    <svg viewBox="0 0 760 430" className="glossary-svg" aria-hidden="true">
      <rect width="760" height="430" rx="18" fill="#FFF8F3" />
      <Steps items={steps} />
      {children}
    </svg>
  );
}

const scenes: Record<string, ReactNode> = {
  record: (
    <Scene steps={[["1", "Spot it", "#3D8FBF"], ["2", "Write it", "#C9A227"], ["3", "Keep it", "#2F6B52"]]}>
      <Card x={210} y={36} w={500} h={120}>
        <text x="232" y="78" fontFamily={ui} fontSize="22" fontWeight="750" fill={ink}>Event log</text>
        <text x="232" y="110" fontFamily={ui} fontSize="15" fill="#4B5852">example · page view</text>
        <Scribble x={228} y={88} w={120} />
      </Card>
      <Card x={210} y={172} w={500} h={200}>
        <text x="232" y="214" fontFamily={ui} fontSize="16" fill={ink}>click</text>
        <text x="232" y="250" fontFamily={ui} fontSize="16" fill={ink}>page view</text>
        <text x="232" y="286" fontFamily={ui} fontSize="16" fill={ink}>purchase</text>
        <Ellipse cx={280} cy={280} rx={70} ry={18} />
      </Card>
    </Scene>
  ),
  decide: (
    <Scene steps={[["1", "Ask", "#3D8FBF"], ["2", "Record", "#C9A227"], ["3", "Choose", "#2F6B52"]]}>
      <Card x={210} y={40} w={500} h={340}>
        <text x="236" y="90" fontFamily={ui} fontSize="22" fontWeight="750" fill={ink}>Later question</text>
        <Scribble x={232} y={100} w={180} />
        <text x="236" y="150" fontFamily={ui} fontSize="16" fill="#4B5852">What happened on the visit?</text>
        <rect x="236" y="180" width="420" height="54" rx="10" fill="#F3FFF8" />
        <text x="254" y="212" fontFamily={ui} fontSize="16" fill={ink}>saved record · example</text>
        <rect x="236" y="260" width="200" height="48" rx="12" fill="#98C3AF" />
        <text x="336" y="290" textAnchor="middle" fontFamily={ui} fontSize="15" fontWeight="700" fill={ink}>Use the record</text>
      </Card>
    </Scene>
  ),
  marketing: (
    <Scene steps={[["1", "Ad", "#C45C8A"], ["2", "Site", "#2F6B52"], ["3", "App", "#7A5EA7"]]}>
      <Card x={210} y={28} w={500} h={90}><text x="232" y="80" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>Ad click</text><Ellipse cx={290} cy={74} rx={58} ry={18} color="#C45C8A" /></Card>
      <Card x={210} y={132} w={500} h={90}><text x="232" y="184" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>Site visit</text></Card>
      <Card x={210} y={236} w={500} h={150}>
        <text x="232" y="286" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>App open</text>
        <text x="232" y="322" fontFamily={ui} fontSize="14" fill="#4B5852">example interaction, not a live account</text>
      </Card>
    </Scene>
  ),
  event: (
    <Scene steps={[["1", "Event", "#3D8FBF"], ["2", "Detail", "#C9A227"], ["3", "Visit", "#2F6B52"]]}>
      <Card x={210} y={24} w={510} h={180}>
        <text x="232" y="64" fontFamily={ui} fontSize="20" fontWeight="750" fill={ink}>purchase</text>
        <Scribble x={228} y={74} w={120} />
        <text x="232" y="112" fontFamily={ui} fontSize="15" fill="#4B5852">parameter · product</text>
        <text x="232" y="142" fontFamily={ui} fontSize="15" fill="#4B5852">value · example</text>
        <Ellipse cx={300} cy={136} rx={78} ry={18} />
      </Card>
      <Card x={210} y={220} w={245} h={170}><text x="232" y="300" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>user</text></Card>
      <Card x={470} y={220} w={250} h={170}><text x="492" y="300" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>session</text></Card>
    </Scene>
  ),
  cookie: (
    <Scene steps={[["1", "Your site", "#2F6B52"], ["2", "Other domain", "#C45C8A"], ["3", "Browser limit", "#3D8FBF"]]}>
      <Card x={210} y={30} w={510} h={250}>
        <text x="232" y="70" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>Browser storage</text>
        <rect x="232" y="96" width="220" height="70" rx="12" fill="#C8F0DC" />
        <text x="342" y="138" textAnchor="middle" fontFamily={ui} fontSize="15" fill={ink}>first-party</text>
        <rect x="470" y="96" width="220" height="70" rx="12" fill="#FFD8C2" />
        <text x="580" y="138" textAnchor="middle" fontFamily={ui} fontSize="15" fill={ink}>third-party</text>
        <Ellipse cx={580} cy={132} rx={90} ry={28} color="#C45C8A" />
      </Card>
      <Sticker x={430} y={310} text="your cookie" />
    </Scene>
  ),
  tag: (
    <Scene steps={[["1", "Page", "#C45C8A"], ["2", "Tag", "#2F6B52"], ["3", "Send", "#3D8FBF"]]}>
      <Card x={210} y={36} w={510} h={300}>
        <text x="234" y="78" fontFamily={ui} fontSize="16" fill="#4B5852">page</text>
        <text x="360" y="130" fontFamily={ui} fontSize="28" fontWeight="750" fill={ink}>tag</text>
        <Scribble x={330} y={142} w={90} />
        <text x="234" y="200" fontFamily={ui} fontSize="16" fill={ink}>fires an event</text>
        <text x="234" y="240" fontFamily={ui} fontSize="16" fill="#4B5852">to a platform</text>
        <Ellipse cx={390} cy={122} rx={70} ry={28} />
      </Card>
      <Sticker x={500} y={300} text="this is the tag!" />
    </Scene>
  ),
  datalayer: (
    <Scene steps={[["1", "Page writes", "#C45C8A"], ["2", "List", "#2F6B52"], ["3", "Tag reads", "#3D8FBF"]]}>
      <Card x={210} y={28} w={510} h={360}>
        <text x="232" y="68" fontFamily={ui} fontSize="14" fill="#4B5852">dataLayer.push</text>
        <text x="248" y="120" fontFamily="ui-monospace, monospace" fontSize="16" fill={ink}>event: &quot;purchase&quot;</text>
        <text x="248" y="156" fontFamily="ui-monospace, monospace" fontSize="16" fill={ink}>item: &quot;example&quot;</text>
        <Ellipse cx={360} cy={116} rx={120} ry={20} />
        <text x="232" y="230" fontFamily={ui} fontSize="15" fill="#4B5852">The tag reads the same name.</text>
      </Card>
    </Scene>
  ),
  gtm: (
    <Scene steps={[["1", "Tag", "#C45C8A"], ["2", "Trigger", "#2F6B52"], ["3", "Variable", "#7A5EA7"]]}>
      <Card x={210} y={24} w={360} h={380}>
        <text x="232" y="64" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>Container</text>
        <Scribble x={228} y={74} w={120} />
        <rect x="232" y="100" width="310" height="70" rx="10" fill="#FFD2E7" />
        <text x="250" y="142" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>Tag · what to send</text>
        <rect x="232" y="186" width="310" height="70" rx="10" fill="#C8F0DC" />
        <text x="250" y="228" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>Trigger · when</text>
        <rect x="232" y="272" width="310" height="70" rx="10" fill="#E4D4F5" />
        <text x="250" y="314" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>Variable · which value</text>
      </Card>
      <Leader x1={560} y1={140} x2={600} y2={120} n="1" color="#C45C8A" note="what" />
      <Leader x1={560} y1={220} x2={600} y2={230} n="2" color="#2F6B52" note="when" />
    </Scene>
  ),
  ga4: (
    <Scene steps={[["1", "Events", "#3D8FBF"], ["2", "Report", "#2F6B52"], ["3", "Mark one", "#C9A227"]]}>
      <Card x={210} y={24} w={500} h={280}>
        <text x="232" y="64" fontFamily={ui} fontSize="20" fontWeight="750" fill={ink}>Report</text>
        <Scribble x={228} y={74} w={90} />
        <text x="232" y="120" fontFamily={ui} fontSize="15" fill={ink}>page_view</text>
        <text x="232" y="158" fontFamily={ui} fontSize="15" fill={ink}>add_to_cart</text>
        <text x="232" y="196" fontFamily={ui} fontSize="15" fill={ink}>purchase · marked</text>
        <Ellipse cx={310} cy={190} rx={100} ry={18} color="#C9A227" />
        <text x="232" y="250" fontFamily={ui} fontSize="13" fill="#4B5852">bars are unlabeled examples</text>
      </Card>
      <Sticker x={520} y={320} text="example" />
    </Scene>
  ),
  utm: (
    <Scene steps={[["1", "Label", "#C45C8A"], ["2", "Touch", "#2F6B52"], ["3", "Credit", "#3D8FBF"]]}>
      <Card x={210} y={36} w={510} h={120}>
        <text x="230" y="90" fontFamily="ui-monospace, monospace" fontSize="15" fill={ink}>?utm_source=example</text>
        <Ellipse cx={400} cy={84} rx={150} ry={22} />
      </Card>
      <Card x={210} y={180} w={510} h={180}>
        <text x="232" y="230" fontFamily={ui} fontSize="16" fill={ink}>source → touch → conversion</text>
        <text x="232" y="270" fontFamily={ui} fontSize="14" fill="#4B5852">no label can leave the source unknown</text>
      </Card>
    </Scene>
  ),
  consent: (
    <Scene steps={[["1", "Ask", "#C45C8A"], ["2", "Choice", "#2F6B52"], ["3", "Then tag", "#3D8FBF"]]}>
      <Card x={210} y={28} w={500} h={280}>
        <text x="232" y="68" fontFamily={ui} fontSize="16" fill="#4B5852">page</text>
        <rect x="232" y="100" width="450" height="140" rx="14" fill="#FFD2E7" />
        <text x="254" y="150" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>Consent</text>
        <rect x="400" y="160" width="110" height="40" rx="10" fill="#98C3AF" />
        <text x="455" y="186" textAnchor="middle" fontFamily={ui} fontSize="14" fill={ink}>accept</text>
        <rect x="524" y="160" width="110" height="40" rx="10" fill="#fff" stroke="#E6DFD8" />
        <text x="579" y="186" textAnchor="middle" fontFamily={ui} fontSize="14" fill={ink}>decline</text>
        <Ellipse cx={455} cy={180} rx={62} ry={28} />
      </Card>
      <Sticker x={500} y={330} text="ask first" />
    </Scene>
  ),
  signal: (
    <Scene steps={[["1", "Browser", "#3D8FBF"], ["2", "Block", "#C45C8A"], ["3", "Gap", "#2F6B52"]]}>
      <Card x={210} y={40} w={500} h={300}>
        <text x="232" y="90" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>Browser</text>
        <text x="232" y="140" fontFamily={ui} fontSize="16" fill={ink}>event tries to leave</text>
        <text x="232" y="190" fontFamily={ui} fontSize="16" fill="#C45C8A">blocked</text>
        <Scribble x={228} y={200} w={90} />
        <text x="232" y="250" fontFamily={ui} fontSize="15" fill="#4B5852">missing record ≠ nothing happened</text>
      </Card>
    </Scene>
  ),
  server: (
    <Scene steps={[["1", "Browser", "#C45C8A"], ["2", "Server", "#2F6B52"], ["3", "Platform", "#3D8FBF"]]}>
      <Card x={210} y={80} w={150} h={90}><text x="250" y="132" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>browser</text></Card>
      <Card x={400} y={80} w={150} h={90}><text x="448" y="132" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>server</text></Card>
      <Card x={560} y={40} w={160} h={70}><text x="610" y="82" fontFamily={ui} fontSize="15" fill={ink}>GA4</text></Card>
      <Card x={560} y={150} w={160} h={70}><text x="610" y="192" fontFamily={ui} fontSize="15" fill={ink}>ads</text></Card>
      <path d="M360 125 q 20 -8 40 0" fill="none" stroke="#2F6B52" strokeWidth="2.4" />
      <Ellipse cx={475} cy={125} rx={70} ry={40} />
    </Scene>
  ),
  sgtm: (
    <Scene steps={[["1", "Request", "#C9A227"], ["2", "Client", "#2F6B52"], ["3", "Tag", "#C45C8A"]]}>
      <Card x={210} y={24} w={520} h={370}>
        <text x="232" y="60" fontFamily={ui} fontSize="16" fontWeight="750" fill={ink}>Container</text>
        <Scribble x={228} y={70} w={110} />
        <rect x="240" y="90" width="200" height="54" rx="10" fill="#FFF3C4" />
        <text x="340" y="123" textAnchor="middle" fontFamily={ui} fontSize="15" fill={ink}>request</text>
        <rect x="240" y="170" width="200" height="54" rx="10" fill="#C8F0DC" />
        <text x="340" y="203" textAnchor="middle" fontFamily={ui} fontSize="15" fill={ink}>client</text>
        <rect x="240" y="250" width="200" height="54" rx="10" fill="#FFD2E7" />
        <text x="340" y="283" textAnchor="middle" fontFamily={ui} fontSize="15" fill={ink}>tag</text>
        <text x="460" y="200" fontFamily={ui} fontSize="14" fill="#4B5852">your domain</text>
        <Ellipse cx={500} cy={194} rx={70} ry={18} />
      </Card>
    </Scene>
  ),
  "first-party": (
    <Scene steps={[["1", "Person", "#C45C8A"], ["2", "Your site", "#2F6B52"], ["3", "Your record", "#C9A227"]]}>
      <Card x={210} y={50} w={500} h={280}>
        <text x="240" y="120" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>person</text>
        <text x="400" y="120" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>your site</text>
        <text x="240" y="220" fontFamily={ui} fontSize="16" fill="#4B5852">record kept with permission</text>
        <Ellipse cx={470} cy={114} rx={70} ry={22} />
      </Card>
    </Scene>
  ),
  capi: (
    <Scene steps={[["1", "Server", "#2F6B52"], ["2", "API", "#C45C8A"], ["3", "Match", "#3D8FBF"]]}>
      <Card x={210} y={30} w={510} h={120}>
        <text x="232" y="80" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>server event</text>
        <text x="232" y="112" fontFamily={ui} fontSize="15" fill="#4B5852">Conversions API</text>
      </Card>
      <Card x={210} y={170} w={510} h={180}>
        <text x="232" y="220" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>permitted detail</text>
        <text x="232" y="256" fontFamily={ui} fontSize="15" fill="#4B5852">Enhanced conversions · example match</text>
        <Ellipse cx={400} cy={250} rx={150} ry={20} />
      </Card>
    </Scene>
  ),
  bigquery: (
    <Scene steps={[["1", "Export", "#3D8FBF"], ["2", "Table", "#2F6B52"], ["3", "Query", "#C9A227"]]}>
      <Card x={210} y={28} w={510} h={340}>
        <text x="232" y="68" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>Raw table</text>
        <Scribble x={228} y={78} w={120} />
        <text x="232" y="120" fontFamily={ui} fontSize="14" fill="#4B5852">event · example row</text>
        <rect x="232" y="140" width="460" height="36" rx="6" fill="#C8F0DC" />
        <rect x="232" y="184" width="460" height="36" rx="6" fill="#F3FFF8" />
        <rect x="232" y="228" width="460" height="36" rx="6" fill="#FFF3C4" />
        <text x="248" y="300" fontFamily={ui} fontSize="14" fill="#4B5852">detail under the report, not a replacement</text>
      </Card>
    </Scene>
  ),
  models: (
    <Scene steps={[["1", "Touches", "#C45C8A"], ["2", "Rule", "#2F6B52"], ["3", "Credit", "#C9A227"]]}>
      <Card x={210} y={36} w={510} h={140}>
        <text x="240" y="100" fontFamily={ui} fontSize="16" fill={ink}>touch · touch · last</text>
        <Ellipse cx={470} cy={94} rx={40} ry={18} color="#C9A227" />
      </Card>
      <Card x={210} y={196} w={245} h={160}><text x="232" y="270" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>last click</text></Card>
      <Card x={470} y={196} w={250} h={160}><text x="492" y="270" fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>whole path</text></Card>
    </Scene>
  ),
  mmm: (
    <Scene steps={[["1", "Total", "#3D8FBF"], ["2", "Channels", "#2F6B52"], ["3", "If absent", "#C45C8A"]]}>
      <Card x={210} y={30} w={510} h={100}><text x="236" y="88" fontFamily={ui} fontSize="18" fontWeight="750" fill={ink}>total result</text></Card>
      <Card x={210} y={150} w={245} h={120}><text x="236" y="216" fontFamily={ui} fontSize="16" fill={ink}>with the channel</text></Card>
      <Card x={470} y={150} w={250} h={120}><text x="492" y="216" fontFamily={ui} fontSize="16" fill={ink}>without it</text></Card>
      <text x="230" y="320" fontFamily={hand} fontSize="18" fill="#2F6B52">the question is the difference</text>
    </Scene>
  ),
};

export default function GlossaryDiagram({ name }: { name: string }) {
  return <>{scenes[name] ?? scenes.record}</>;
}
