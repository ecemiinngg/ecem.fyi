import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const specs = JSON.parse(readFileSync(path.join(root, "data/cover-specs.json"), "utf8"));
const outDir = path.join(root, "public/images/covers");
mkdirSync(outDir, { recursive: true });

const ink = "#191C1A";
const green = "#2F6B52";
const sage = "#98C3AF";
const blush = "#FFD2E7";
const rose = "#E0AEC5";
const paper = "#F8F5F2";
const white = "#FFFFFF";
const soft = "#E7F6EF";

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const rect = (x, y, w, h, fill, radius = 18) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${ink}" stroke-width="3"/>`;

const label = (x, y, value, size = 22, fill = ink, anchor = "start") =>
  `<text x="${x}" y="${y}" font-family="Inter, sans-serif" font-size="${size}" font-weight="600" fill="${fill}" text-anchor="${anchor}">${esc(value)}</text>`;

const line = (x1, y1, x2, y2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${green}" stroke-width="4" marker-end="url(#arrow)"/>`;

function bars(x, y, heights, width = 28, gap = 16) {
  return heights
    .map((height, index) => {
      const fill = [sage, rose, blush, sage, rose][index % 5];
      const bx = x + index * (width + gap);
      return `<rect x="${bx}" y="${y - height}" width="${width}" height="${height}" rx="8" fill="${fill}"/>`;
    })
    .join("");
}

const motifs = {
  gtm: () => `
    ${rect(20, 20, 460, 400, white, 28)}
    ${label(48, 72, "Container", 28)}
    ${rect(48, 100, 404, 78, blush)}
    ${label(72, 148, "Tag", 26)}
    ${rect(48, 196, 404, 78, sage)}
    ${label(72, 244, "Trigger", 26)}
    ${rect(48, 292, 404, 78, rose)}
    ${label(72, 340, "Variable", 26)}
  `,
  "ip-format": () => `
    ${rect(16, 8, 468, 196, blush, 16)}
    ${label(36, 40, "WRONG", 18)}
    ${rect(36, 56, 428, 58, white, 12)}
    ${label(52, 92, "hashed IP", 20)}
    ${rect(36, 126, 428, 58, white, 12)}
    ${label(52, 162, "192.0.2.1:8080", 20)}
    ${rect(16, 220, 468, 214, soft, 16)}
    ${label(36, 252, "RIGHT", 18)}
    ${rect(36, 268, 200, 52, white, 12)}
    ${label(56, 302, "192.0.2.1", 20)}
    ${rect(248, 268, 216, 52, white, 12)}
    ${label(264, 302, "2001:db8::1", 18)}
    ${rect(36, 336, 428, 76, sage, 12)}
    ${label(56, 382, "Unhashed · 1 per row", 20)}
  `,
  "cee-cookie": () => `
    ${rect(18, 8, 484, 86, blush, 16)}
    ${label(40, 40, "1  Visit 1: Purchase/Lead", 20)}
    ${label(40, 70, "event already has customer params", 16, "#4B5852")}
    ${line(260, 94, 260, 122)}
    ${rect(18, 122, 484, 86, sage, 16)}
    ${label(40, 154, "2  SHA-256 → cee (90d)", 20)}
    ${label(40, 184, "hashes stored in the browser cookie", 16, "#4B5852")}
    ${line(260, 208, 260, 236)}
    ${rect(18, 236, 484, 86, rose, 16)}
    ${label(40, 268, "3  Visit 2: ViewContent/AddToCart", 20)}
    ${label(40, 298, "same browser · stored cee appended", 16, "#4B5852")}
    ${line(260, 322, 260, 350)}
    ${rect(18, 350, 484, 86, soft, 16)}
    ${label(40, 382, "4  CAPI Match / EMQ", 20)}
    ${label(40, 412, "more matching input on later events", 16, "#4B5852")}
  `,
  "meta-attribution": () => `
    ${rect(20, 150, 110, 70, blush)}
    ${label(36, 192, "Click", 20)}
    ${rect(20, 250, 110, 70, sage)}
    ${label(36, 292, "View", 20)}
    ${line(130, 185, 190, 210)}
    ${line(130, 285, 190, 250)}
    ${rect(190, 180, 140, 100, white)}
    ${label(214, 228, "Model", 22)}
    ${line(330, 230, 370, 230)}
    ${rect(370, 175, 120, 110, rose)}
    ${label(400, 238, "Meta", 24)}
  `,
  "search-ga4": () => `
    ${rect(16, 40, 230, 360, white)}
    ${label(36, 88, "Search", 24)}
    ${bars(48, 340, [80, 140, 100, 170], 32, 14)}
    ${rect(262, 40, 230, 360, white)}
    ${label(282, 88, "GA4", 24)}
    ${bars(294, 340, [120, 90, 160, 110], 32, 14)}
  `,
  "data-manager": () => `
    ${rect(170, 150, 160, 120, sage, 28)}
    ${label(202, 218, "GA4", 28)}
    ${rect(16, 36, 130, 70, blush)}
    ${label(36, 80, "Source", 20)}
    ${rect(350, 36, 130, 70, rose)}
    ${label(376, 80, "Ads", 20)}
    ${rect(16, 320, 130, 70, white)}
    ${label(40, 364, "Import", 20)}
    ${rect(350, 320, 130, 70, blush)}
    ${label(372, 364, "Cost", 20)}
    ${line(146, 72, 190, 160)}
    ${line(350, 72, 310, 160)}
    ${line(146, 354, 190, 260)}
    ${line(350, 354, 310, 260)}
  `,
  enhanced: () => `
    ${rect(20, 140, 190, 140, white)}
    ${label(40, 188, "email", 20, "#4B5852")}
    ${rect(44, 206, 140, 28, blush, 8)}
    ${line(210, 210, 270, 210)}
    ${rect(270, 130, 200, 160, sage)}
    ${label(300, 220, "Ads", 32)}
  `,
  "server-gtm": () => `
    ${rect(10, 150, 140, 110, blush)}
    ${label(36, 214, "Web GTM", 20)}
    ${line(150, 205, 190, 205)}
    ${rect(190, 140, 150, 130, sage)}
    ${label(214, 214, "Server", 22)}
    ${line(340, 180, 380, 120)}
    ${line(340, 230, 380, 290)}
    ${rect(380, 70, 110, 70, white)}
    ${label(408, 112, "GA4", 22)}
    ${rect(380, 260, 110, 70, rose)}
    ${label(404, 302, "Ads", 22)}
  `,
  utm: () => `
    ${rect(20, 50, 460, 70, white, 16)}
    ${label(40, 94, "campaign url", 22, "#4B5852")}
    ${rect(20, 160, 460, 78, blush)}
    ${label(44, 208, "utm_source", 24)}
    ${rect(20, 256, 460, 78, sage)}
    ${label(44, 304, "utm_medium", 24)}
    ${rect(20, 352, 220, 70, rose)}
    ${label(40, 394, "Search", 22)}
    ${rect(260, 352, 220, 70, white)}
    ${label(286, 394, "Shopping", 22)}
  `,
  audit: () => `
    ${rect(20, 28, 460, 100, white, 16)}
    ${label(44, 88, "Pass", 26)}
    ${rect(360, 52, 92, 48, sage, 10)}
    ${rect(20, 148, 460, 100, white, 16)}
    ${label(44, 208, "Warn", 26)}
    ${rect(360, 172, 92, 48, blush, 10)}
    ${rect(20, 268, 460, 100, white, 16)}
    ${label(44, 328, "Fail", 26)}
    ${rect(360, 292, 92, 48, rose, 10)}
  `,
  "sdk-gap": () => `
    ${rect(24, 70, 120, 220, white, 24)}
    ${rect(40, 90, 88, 16, blush, 6)}
    ${label(48, 200, "SDK", 22)}
    ${line(144, 140, 210, 140)}
    <line x1="144" y1="210" x2="210" y2="210" stroke="${rose}" stroke-width="4" stroke-dasharray="8 8"/>
    ${rect(210, 80, 260, 260, soft, 20)}
    ${label(230, 124, "BigQuery", 22)}
    ${rect(234, 150, 212, 36, white, 8)}
    ${rect(234, 198, 212, 36, white, 8)}
    ${rect(234, 246, 212, 36, rose, 8)}
  `,
  currency: () => `
    ${rect(30, 40, 440, 370, white)}
    ${label(54, 92, "Campaign import", 24)}
    ${rect(54, 120, 392, 48, soft, 10)}
    ${label(70, 152, "campaign", 20)}
    ${rect(54, 184, 392, 48, blush, 10)}
    ${label(70, 216, "currency", 20)}
    ${rect(54, 248, 392, 48, soft, 10)}
    ${label(70, 280, "cost", 20)}
  `,
  bidding: () => `
    ${rect(20, 80, 220, 260, blush)}
    ${label(48, 200, "tCPA", 36)}
    ${rect(260, 80, 220, 260, sage)}
    ${label(282, 200, "tROAS", 36)}
  `,
  "source-group": () => `
    ${rect(20, 40, 140, 64, blush)}
    ${label(40, 80, "Organic", 20)}
    ${rect(180, 40, 140, 64, sage)}
    ${label(208, 80, "Social", 20)}
    ${rect(340, 40, 140, 64, rose)}
    ${label(376, 80, "Paid", 20)}
    ${line(90, 104, 250, 200)}
    ${line(250, 104, 250, 200)}
    ${line(410, 104, 250, 200)}
    ${rect(120, 210, 260, 160, white)}
    ${label(156, 300, "Source group", 24)}
  `,
  "ga-ip-flow": () => `
    ${rect(16, 70, 130, 110, blush)}
    ${label(48, 134, "GA4", 28)}
    ${line(146, 125, 190, 125)}
    ${rect(190, 78, 120, 94, sage)}
    ${label(222, 134, "IP", 28)}
    ${line(310, 125, 350, 125)}
    ${rect(350, 60, 130, 130, rose)}
    ${label(378, 134, "Ads", 28)}
  `,
  "ip-ads": () => `
    ${rect(20, 50, 250, 320, white, 24)}
    ${rect(20, 50, 250, 48, blush, 24)}
    ${rect(44, 140, 200, 56, sage, 12)}
    ${label(110, 176, "IP", 24, ink, "middle")}
    ${line(270, 210, 320, 210)}
    ${rect(320, 130, 160, 160, rose)}
    ${label(360, 220, "Ads", 28)}
  `,
  "first-party": () => `
    ${rect(16, 150, 140, 110, blush)}
    ${label(36, 214, "Browser", 22)}
    ${line(156, 205, 200, 205)}
    ${rect(200, 130, 160, 150, sage)}
    ${label(228, 214, "Server", 24)}
    ${line(360, 205, 400, 205)}
    ${rect(400, 150, 90, 110, white)}
    ${label(418, 214, "GA4", 22)}
  `,
  datalayer: () => `
    ${rect(40, 30, 420, 100, blush)}
    ${label(64, 90, "view_item", 26)}
    ${rect(40, 150, 420, 100, sage)}
    ${label(64, 210, "add_to_cart", 26)}
    ${rect(40, 270, 420, 100, rose)}
    ${label(64, 330, "purchase", 26)}
  `,
  governance: () => `
    ${rect(20, 40, 140, 150, white)}
    ${label(48, 124, "Web", 22)}
    ${rect(180, 40, 140, 150, white)}
    ${label(208, 124, "App", 22)}
    ${rect(340, 40, 140, 150, sage)}
    ${label(368, 124, "Main", 22)}
    ${rect(80, 240, 340, 140, blush)}
    ${label(160, 320, "Governed", 26)}
  `,
  "query-scan": () => `
    ${rect(20, 40, 250, 360, white)}
    ${rect(40, 70, 210, 36, sage, 8)}
    ${rect(40, 120, 210, 36, soft, 8)}
    ${rect(40, 170, 210, 36, soft, 8)}
    ${rect(40, 220, 210, 36, soft, 8)}
    ${label(48, 360, "Table", 22)}
    ${rect(300, 180, 170, 36, rose, 10)}
    ${rect(300, 240, 110, 36, sage, 10)}
    ${label(300, 140, "Scan", 24)}
  `,
  consent: () => `
    ${rect(20, 30, 460, 390, white, 24)}
    ${rect(20, 30, 460, 48, soft, 24)}
    ${rect(48, 250, 404, 130, blush, 20)}
    ${label(72, 300, "Consent", 26)}
    ${rect(72, 318, 120, 36, sage, 10)}
    ${label(96, 342, "Accept", 16)}
    ${rect(210, 318, 120, 36, white, 10)}
    ${label(236, 342, "Reject", 16)}
  `,
  "cloud-run": () => `
    ${rect(10, 160, 120, 90, blush)}
    ${label(36, 212, "Web", 22)}
    ${line(130, 205, 170, 205)}
    ${rect(170, 140, 150, 130, sage)}
    ${label(190, 214, "Cloud Run", 18)}
    ${line(320, 170, 360, 90)}
    ${line(320, 205, 360, 205)}
    ${line(320, 240, 360, 320)}
    ${rect(360, 50, 120, 64, white)}
    ${label(392, 90, "GA4", 20)}
    ${rect(360, 174, 120, 64, rose)}
    ${label(388, 212, "Meta", 20)}
    ${rect(360, 292, 120, 64, blush)}
    ${label(384, 330, "TikTok", 18)}
  `,
  "attribution-model": () => `
    <circle cx="70" cy="90" r="28" fill="${blush}" stroke="${ink}" stroke-width="3"/>
    <circle cx="70" cy="190" r="28" fill="${sage}" stroke="${ink}" stroke-width="3"/>
    <circle cx="70" cy="290" r="28" fill="${rose}" stroke="${ink}" stroke-width="3"/>
    ${line(98, 90, 180, 180)}
    ${line(98, 190, 180, 190)}
    ${line(98, 290, 180, 210)}
    ${rect(180, 140, 140, 120, white)}
    ${label(204, 208, "Model", 24)}
    ${line(320, 200, 360, 200)}
    ${rect(360, 80, 130, 280, soft)}
    ${label(380, 140, "Table", 22)}
    ${rect(380, 160, 90, 28, white, 6)}
    ${rect(380, 200, 90, 28, white, 6)}
    ${rect(380, 240, 90, 28, white, 6)}
  `,
  pipeline: () => `
    ${rect(20, 140, 130, 120, blush)}
    ${label(44, 208, "Extract", 20)}
    ${line(150, 200, 185, 200)}
    ${rect(185, 140, 130, 120, sage)}
    ${label(204, 208, "Transform", 16)}
    ${line(315, 200, 350, 200)}
    ${rect(350, 140, 130, 120, rose)}
    ${label(386, 208, "Load", 22)}
  `,
  decision: () => `
    ${rect(170, 20, 160, 70, sage)}
    ${label(214, 64, "Start", 22)}
    ${line(210, 90, 110, 180)}
    ${line(290, 90, 390, 180)}
    ${rect(30, 180, 160, 90, blush)}
    ${label(62, 232, "Choice A", 20)}
    ${rect(310, 180, 160, 90, rose)}
    ${label(342, 232, "Choice B", 20)}
  `,
  agents: () => `
    ${rect(16, 30, 220, 170, blush)}
    ${label(48, 124, "Traffic", 26)}
    ${rect(256, 30, 220, 170, sage)}
    ${label(280, 124, "Tracking", 26)}
    ${rect(16, 220, 220, 170, rose)}
    ${label(48, 314, "Bidding", 26)}
    ${rect(256, 220, 220, 170, white)}
    ${label(72, 314, "", 20)}
    ${label(300, 314, "Market", 26)}
  `,
  graph: () => `
    <circle cx="80" cy="80" r="26" fill="${blush}" stroke="${ink}" stroke-width="3"/>
    <circle cx="230" cy="60" r="26" fill="${white}" stroke="${ink}" stroke-width="3"/>
    <circle cx="400" cy="110" r="26" fill="${sage}" stroke="${ink}" stroke-width="3"/>
    <circle cx="140" cy="230" r="26" fill="${rose}" stroke="${ink}" stroke-width="3"/>
    <circle cx="300" cy="280" r="26" fill="${white}" stroke="${ink}" stroke-width="3"/>
    <circle cx="430" cy="250" r="26" fill="${blush}" stroke="${ink}" stroke-width="3"/>
    <line x1="106" y1="80" x2="204" y2="60" stroke="${ink}" stroke-width="3"/>
    <line x1="256" y1="60" x2="374" y2="110" stroke="${green}" stroke-width="6"/>
    <line x1="100" y1="96" x2="124" y2="208" stroke="${ink}" stroke-width="3"/>
    <line x1="166" y1="230" x2="274" y2="280" stroke="${green}" stroke-width="6"/>
    <line x1="326" y1="280" x2="404" y2="250" stroke="${green}" stroke-width="6"/>
    <line x1="400" y1="136" x2="420" y2="224" stroke="${ink}" stroke-width="3"/>
  `,
  tank: () => `
    ${Array.from({ length: 6 }, (_, row) =>
      Array.from({ length: 6 }, (_, col) => {
        const fill = (row + col) % 2 === 0 ? soft : white;
        return `<rect x="${30 + col * 72}" y="${30 + row * 64}" width="72" height="64" fill="${fill}" stroke="${sage}" stroke-width="2"/>`;
      }).join(""),
    ).join("")}
    ${rect(168, 150, 120, 70, sage, 8)}
    ${rect(200, 118, 28, 40, green, 4)}
    ${rect(150, 168, 28, 34, rose, 6)}
  `,
  tryon: () => `
    ${rect(30, 40, 200, 360, white, 24)}
    <path d="M90 120 h80 l20 40 h-30 l10 180 h-60 l10-180 h-30 z" fill="${blush}" stroke="${ink}" stroke-width="3"/>
    ${rect(270, 70, 190, 240, soft, 20)}
    ${label(314, 200, "Try-on", 26)}
  `,
  "ecommerce-setup": () => `
    ${rect(16, 140, 140, 140, blush)}
    ${label(48, 220, "Shop", 24)}
    ${line(156, 180, 210, 100)}
    ${line(156, 210, 210, 210)}
    ${line(156, 240, 210, 320)}
    ${rect(210, 50, 250, 70, sage)}
    ${label(300, 94, "GA4", 24, ink, "middle")}
    ${rect(210, 175, 250, 70, white)}
    ${label(300, 218, "GTM", 24, ink, "middle")}
    ${rect(210, 290, 250, 70, rose)}
    ${label(280, 332, "BigQuery", 22, ink, "middle")}
  `,
  "app-partners": () => `
    ${rect(24, 70, 130, 240, white, 24)}
    ${rect(44, 96, 90, 18, blush, 6)}
    ${label(52, 210, "App", 24)}
    ${line(154, 140, 210, 90)}
    ${line(154, 190, 210, 190)}
    ${line(154, 240, 210, 290)}
    ${rect(210, 50, 250, 70, sage)}
    ${label(250, 94, "Adjust", 22)}
    ${rect(210, 155, 250, 70, blush)}
    ${label(246, 198, "Firebase", 22)}
    ${rect(210, 260, 250, 70, rose)}
    ${label(240, 302, "AppsFlyer", 20)}
  `,
  "sdk-grid": () => `
    ${Array.from({ length: 3 }, (_, row) =>
      Array.from({ length: 3 }, (_, col) => rect(20 + col * 100, 30 + row * 100, 84, 84, [blush, sage, rose, white][(row + col) % 4], 16)).join(""),
    ).join("")}
    ${rect(330, 140, 150, 120, white)}
    ${label(372, 208, "SDK", 28)}
    ${line(304, 180, 330, 190)}
  `,
  "bq-ai": () => `
    ${rect(20, 50, 280, 340, white)}
    ${rect(40, 80, 240, 40, sage, 8)}
    ${rect(40, 136, 240, 40, soft, 8)}
    ${rect(40, 192, 240, 40, soft, 8)}
    ${rect(40, 248, 240, 40, soft, 8)}
    ${label(48, 350, "BigQuery", 22)}
    ${rect(330, 150, 150, 120, blush)}
    ${label(378, 218, "AI", 32)}
  `,
};

function coverSvg(lines, motif) {
  const body = motifs[motif]?.() ?? motifs.gtm();
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
      <path d="M0,0 L8,3 L0,6 Z" fill="${green}"/>
    </marker>
  </defs>
  <rect width="1200" height="630" fill="${paper}"/>
  <rect width="1200" height="16" fill="${blush}"/>
  <rect y="614" width="1200" height="16" fill="${sage}"/>
  <text x="72" y="250" font-family="Inter, sans-serif" font-size="68" font-weight="600" fill="${ink}">${esc(lines[0] ?? "")}</text>
  <text x="72" y="332" font-family="Inter, sans-serif" font-size="68" font-weight="600" fill="${ink}">${esc(lines[1] ?? "")}</text>
  <text x="72" y="540" font-family="Inter, sans-serif" font-size="22" font-weight="600" letter-spacing="4" fill="#4B5852">ECEM.FYI</text>
  <g transform="translate(640,80)">${body}</g>
</svg>`;
}

function fileId(group, key) {
  if (group === "external") {
    return createHash("sha1").update(key).digest("hex").slice(0, 10);
  }
  return key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

const manifest = { blog: {}, project: {}, caseStudy: {}, external: {} };

for (const group of ["blog", "project", "caseStudy", "external"]) {
  for (const [key, spec] of Object.entries(specs[group])) {
    if (!motifs[spec.motif]) throw new Error(`Unknown motif ${spec.motif} for ${key}`);
    const id = `${group === "caseStudy" ? "case" : group}-${fileId(group, key)}`;
    const svg = coverSvg(spec.lines, spec.motif);
    const svgPath = path.join(outDir, `${id}.svg`);
    const pngPath = path.join(outDir, `${id}.png`);
    writeFileSync(svgPath, svg);
    await sharp(Buffer.from(svg)).png().toFile(pngPath);
    manifest[group][key] = {
      src: `/images/covers/${id}.png`,
      alt: spec.alt,
    };
  }
}

writeFileSync(path.join(root, "data/cover-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(
  "covers",
  Object.values(manifest).reduce((sum, group) => sum + Object.keys(group).length, 0),
);
