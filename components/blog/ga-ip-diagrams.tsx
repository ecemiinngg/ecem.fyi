import type { ReactNode } from "react";

const ink = "#191C1A";
const hand = "var(--font-hand), Caveat, cursive";
const ui = "ui-sans-serif, system-ui, sans-serif";

function jitter(seed: number) {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

function wobble(x: number, y: number, w: number, h: number, seed: number) {
  const bump = 1.8;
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

function Down({ x, y, dashed = false }: { x: number; y: number; dashed?: boolean }) {
  const color = dashed ? "#C47A96" : "#2F6B52";
  return (
    <g>
      <path
        d={`M${x} ${y} q 8 14 0 26`}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={dashed ? "5 5" : undefined}
      />
      <path
        d={`M${x - 7} ${y + 22} L${x} ${y + 32} L${x + 7} ${y + 22}`}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function FlowPanel({
  title,
  titleId,
  describedBy,
  frame,
  titleFill,
  children,
}: {
  title: string;
  titleId: string;
  describedBy: string;
  frame: string;
  titleFill: string;
  children: ReactNode;
}) {
  return (
    <svg viewBox="0 0 420 450" role="img" aria-labelledby={`${titleId} ${describedBy}`} className="h-auto w-full">
      <title id={titleId}>{title}</title>
      <rect width="420" height="450" rx="28" fill="#F8F5F2" />
      <path d={wobble(10, 10, 400, 430, frame === "today" ? 3 : 8)} fill={frame === "today" ? "#FFF6FA" : "#F3FBF7"} stroke={frame === "today" ? "#E0AEC5" : "#98C3AF"} strokeWidth="2" />
      <text x="28" y="52" fontFamily={hand} fontSize="30" fill={titleFill}>
        {title}
      </text>
      {children}
    </svg>
  );
}

export function GaIpBeforeAfter() {
  return (
    <figure className="my-8">
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <FlowPanel title="Today" titleId="ga-ip-today-title" describedBy="ga-ip-flow-desc" frame="today" titleFill="#9A4E6C">
          <text x="28" y="78" fontFamily={ui} fontSize="13" fill="#4B5852">
            EU, Switzerland, UK · help page
          </text>
          <path d={wobble(28, 100, 364, 58, 4)} fill="#FFD2E7" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="136" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            Visitor
          </text>
          <Down x={210} y={166} />
          <path d={wobble(28, 210, 364, 76, 5)} fill="#98C3AF" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="242" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            GA4
          </text>
          <text x="210" y="266" textAnchor="middle" fontFamily={hand} fontSize="17" fill="#2F6B52">
            location, then the IP is dropped
          </text>
          <Down x={140} y={294} dashed />
          <text x="166" y="320" fontFamily={hand} fontSize="17" fill="#9A4E6C">
            IP does not go
          </text>
          <path d={wobble(28, 348, 364, 58, 6)} fill="#FFFFFF" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="384" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            Google Ads
          </text>
        </FlowPanel>
        <FlowPanel title="February 1, 2027" titleId="ga-ip-later-title" describedBy="ga-ip-flow-desc" frame="later" titleFill="#2F6B52">
          <text x="28" y="78" fontFamily={ui} fontSize="13" fill="#4B5852">
            email · linked property · EEA, UK, Switzerland
          </text>
          <path d={wobble(28, 100, 364, 58, 11)} fill="#FFD2E7" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="136" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            GA4
          </text>
          <Down x={210} y={166} />
          <path d={wobble(28, 210, 364, 58, 12)} fill="#98C3AF" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="246" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            Encrypted IP
          </text>
          <Down x={210} y={276} />
          <path d={wobble(28, 320, 364, 84, 13)} fill="#E0AEC5" stroke="#2F6B52" strokeWidth="2.2" />
          <text x="210" y="354" textAnchor="middle" fontFamily={ui} fontSize="18" fontWeight="700" fill={ink}>
            Google Ads
          </text>
          <text x="210" y="380" textAnchor="middle" fontFamily={hand} fontSize="17" fill="#9A4E6C">
            measurement and personalization
          </text>
        </FlowPanel>
      </div>
      <p id="ga-ip-flow-desc" className="sr-only">
        Two equal panels. Today, the EU, Switzerland, and UK help page: a visitor reaches GA4, which uses the IP address for location and then drops it, and the IP does not go to Google Ads. February 1, 2027, from the email, for a linked property in the EEA, the UK, and Switzerland: GA4 sends an encrypted IP address to Google Ads for measurement and personalization. The help page has not published that date.
      </p>
      <figcaption className="mt-3 font-serif text-sm italic text-ink-soft">
        The Today panel is what the EU, Switzerland, and UK help page says now. The February 1, 2027 panel is the date in the email, for a linked property. The help page has not published that date.
      </figcaption>
    </figure>
  );
}

export function GaIpChecks() {
  const cards = [
    { n: "1", title: "Ads link", note: "Product links → Google Ads links", fill: "#FFD2E7" },
    { n: "2", title: "Personalization", note: "on the property or the link", fill: "#98C3AF" },
    { n: "3", title: "Consent signal", note: "measurement and personalization", fill: "#E0AEC5" },
  ];
  return (
    <figure className="my-8">
      <svg viewBox="0 0 440 340" role="img" aria-labelledby="ga-ip-checks-title" className="mx-auto h-auto w-full max-w-md">
        <title id="ga-ip-checks-title">Three places to check: the Google Ads link, ads personalization, and consent signals</title>
        <rect width="440" height="340" rx="28" fill="#F8F5F2" />
        {cards.map((card, index) => {
          const y = 20 + index * 78;
          return (
            <g key={card.n}>
              <path d={wobble(20, y, 400, 68, 20 + index)} fill={card.fill} stroke="#2F6B52" strokeWidth="2.2" />
              <circle cx={58} cy={y + 34} r="16" fill="#FFFFFF" stroke="#2F6B52" strokeWidth="2" />
              <text x={58} y={y + 40} textAnchor="middle" fontFamily={hand} fontSize="18" fill={ink}>
                {card.n}
              </text>
              <text x={88} y={y + 30} fontFamily={ui} fontSize="16" fontWeight="700" fill={ink}>
                {card.title}
              </text>
              <text x={88} y={y + 50} fontFamily={hand} fontSize="16" fill="#4B5852">
                {card.note}
              </text>
            </g>
          );
        })}
        <text x="220" y="318" textAnchor="middle" fontFamily={hand} fontSize="18" fill="#9A4E6C">
          no switch that turns off only the IP
        </text>
      </svg>
      <figcaption className="mt-3 font-serif text-sm italic text-ink-soft">
        Three places you can open today. Google has not published a setting name that turns off only this IP flow.
      </figcaption>
    </figure>
  );
}
