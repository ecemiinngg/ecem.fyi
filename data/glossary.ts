export type GlossaryLevel = "Basics" | "Intermediate" | "Advanced";
export type GlossaryGroup = "Collect" | "Measure" | "Consent" | "Ads";

export type GlossaryEntry = {
  slug: string;
  title: string;
  hook: string;
  level: GlossaryLevel;
  group: GlossaryGroup;
  minutes: number;
  sentences: [string, string] | [string, string, string];
  diagram: string;
  relatedPost?: { href: string; label: string };
  notes?: { text: string; top: string; left: string; tone?: "blush" | "sage" | "peach" | "butter" }[];
};

export const glossaryLevels: GlossaryLevel[] = ["Basics", "Intermediate", "Advanced"];
export const glossaryGroups: GlossaryGroup[] = ["Collect", "Measure", "Consent", "Ads"];

export const glossary: GlossaryEntry[] = [
  {
    slug: "veri-nedir",
    title: "What data is",
    hook: "A record of something that happened.",
    level: "Basics",
    group: "Measure",
    minutes: 1,
    diagram: "record",
    sentences: [
      "Data is a record of an event.",
      "A click, a page view, or a purchase can be data.",
      "Measurement is keeping those records in a form you can look at later.",
    ],
  },
  {
    slug: "veri-neden-toplanir",
    title: "Why you collect it",
    hook: "So a later decision can see what happened.",
    level: "Basics",
    group: "Measure",
    minutes: 1,
    diagram: "decide",
    sentences: [
      "A record lets you see what happened after the moment has passed.",
      "A decision can use that record instead of a remembered feeling.",
      "You do not need to store everything. Keep what answers the question.",
    ],
  },
  {
    slug: "marketing-verisi",
    title: "What marketing data is",
    hook: "How a person met your ad, site, or app.",
    level: "Basics",
    group: "Ads",
    minutes: 1,
    diagram: "marketing",
    sentences: [
      "Marketing data is a person’s interaction with an ad, a site, or an app.",
      "It says which touch brought the visit, and which one ended in a conversion.",
    ],
  },
  {
    slug: "event-parametre-oturum",
    title: "Events, parameters, users, sessions",
    hook: "The action, the detail, the person, the visit.",
    level: "Basics",
    group: "Measure",
    minutes: 2,
    diagram: "event",
    sentences: [
      "An event is the action: a page view, an add to cart, a purchase.",
      "A parameter is a detail of that action: product, value, page.",
      "A user is the person. A session is the boundary of one visit.",
    ],
  },
  {
    slug: "cerez-first-third",
    title: "First-party and third-party cookies",
    hook: "A small note the browser keeps.",
    level: "Basics",
    group: "Consent",
    minutes: 2,
    diagram: "cookie",
    notes: [
      { text: "your site", top: "14%", left: "8%", tone: "sage" },
      { text: "other domain", top: "14%", left: "58%", tone: "peach" },
    ],
    sentences: [
      "A cookie is a small record the browser stores.",
      "A first-party cookie belongs to the site the person is visiting.",
      "A third-party cookie comes from another domain. Browsers restrict it.",
    ],
  },
  {
    slug: "pixel-ve-tag",
    title: "Pixels and tags",
    hook: "The snippet that sends the event.",
    level: "Basics",
    group: "Collect",
    minutes: 1,
    diagram: "tag",
    notes: [
      { text: "the page", top: "18%", left: "6%", tone: "blush" },
      { text: "this is the tag!", top: "18%", left: "36%", tone: "sage" },
    ],
    sentences: [
      "A tag is measurement code placed on a page.",
      "A pixel is usually an ad platform’s tag.",
      "When the tag runs, it sends an event.",
    ],
  },
  {
    slug: "datalayer",
    title: "The data layer",
    hook: "The page writes. The tag reads.",
    level: "Basics",
    group: "Collect",
    minutes: 1,
    diagram: "datalayer",
    notes: [{ text: "the site says it", top: "16%", left: "6%", tone: "butter" }],
    sentences: [
      "The data layer is a list the page leaves for the measurement layer.",
      "The site writes what happened. The tag reads that list.",
      "Then the site and the tag use the same event name.",
    ],
  },
  {
    slug: "gtm",
    title: "GTM: tag, trigger, variable",
    hook: "What to send, when, and which value.",
    level: "Intermediate",
    group: "Collect",
    minutes: 2,
    diagram: "gtm",
    relatedPost: { href: "/blog/google-tag-manager-october-2026-update", label: "GTM container update" },
    notes: [
      { text: "what", top: "26%", left: "68%", tone: "blush" },
      { text: "when", top: "46%", left: "68%", tone: "sage" },
    ],
    sentences: [
      "GTM is the container the tags live in.",
      "A tag says what to send. A trigger says when it runs.",
      "A variable holds the value to use at that moment.",
    ],
  },
  {
    slug: "ga4",
    title: "GA4: events, reports, conversions",
    hook: "Events in. A report out. One event marked.",
    level: "Intermediate",
    group: "Measure",
    minutes: 2,
    diagram: "ga4",
    relatedPost: { href: "/blog/ga4-data-manager-setup-duplicate-conversions", label: "GA4 Data Manager" },
    sentences: [
      "GA4 records events.",
      "A report is the grouped view of those events.",
      "A conversion is an event you have marked as important.",
    ],
  },
  {
    slug: "utm-ve-attribution",
    title: "UTMs and attribution",
    hook: "A label on the link, and a rule for credit.",
    level: "Intermediate",
    group: "Ads",
    minutes: 2,
    diagram: "utm",
    sentences: [
      "A UTM is a source label added to a link.",
      "Attribution is the rule that splits conversion credit across touches.",
      "Without a label, the source can stay unknown.",
    ],
  },
  {
    slug: "consent-mode",
    title: "Consent and Consent Mode v2",
    hook: "The choice has to arrive before the tag.",
    level: "Intermediate",
    group: "Consent",
    minutes: 2,
    diagram: "consent",
    relatedPost: { href: "/blog/consent-mode-v2-signal-loss", label: "What a decline changes" },
    notes: [
      { text: "choice first", top: "12%", left: "8%", tone: "blush" },
      { text: "then the tag", top: "12%", left: "52%", tone: "sage" },
    ],
    sentences: [
      "Consent is whether the person allows measurement.",
      "Consent Mode v2 limits what a tag may send when there is no permission.",
      "The consent signal has to arrive before the tag runs.",
    ],
  },
  {
    slug: "sinyal-kaybi",
    title: "Blockers, ITP, signal loss",
    hook: "A missing record is not a missing event.",
    level: "Intermediate",
    group: "Consent",
    minutes: 2,
    diagram: "signal",
    sentences: [
      "Ad blockers and ITP stop some records from leaving the browser.",
      "That gap is called signal loss.",
      "A missing record does not mean the event never happened.",
    ],
  },
  {
    slug: "server-side-nedir",
    title: "What server-side tagging is",
    hook: "The browser tells your server. The server tells the platforms.",
    level: "Advanced",
    group: "Collect",
    minutes: 1,
    diagram: "server",
    sentences: [
      "Server-side tagging does part of the measurement on a server.",
      "The browser reports to the server. The server forwards to platforms.",
    ],
  },
  {
    slug: "sgtm",
    title: "sGTM: client, tag, your domain",
    hook: "A client receives. A tag forwards. The host is yours.",
    level: "Advanced",
    group: "Collect",
    minutes: 2,
    diagram: "sgtm",
    relatedPost: { href: "/blog/optimized-gtm-without-gtag-js-server-side", label: "Server-side GTM" },
    notes: [
      { text: "client receives", top: "28%", left: "4%", tone: "sage" },
      { text: "your domain", top: "70%", left: "34%", tone: "peach" },
    ],
    sentences: [
      "In sGTM, a client receives the incoming request.",
      "A tag sends that request on to a platform.",
      "A first-party domain means the server lives on your own domain.",
    ],
  },
  {
    slug: "first-party-strateji",
    title: "A first-party data strategy",
    hook: "Data from the relationship, kept for a purpose.",
    level: "Advanced",
    group: "Collect",
    minutes: 1,
    diagram: "first-party",
    sentences: [
      "First-party data comes from the person’s direct relationship with you.",
      "It does not depend on another site’s cookie.",
      "The strategy is to keep that record with permission, and for a purpose.",
    ],
  },
  {
    slug: "capi-enhanced",
    title: "Conversions API and Enhanced Conversions",
    hook: "A server event, and a permitted match.",
    level: "Advanced",
    group: "Ads",
    minutes: 2,
    diagram: "capi",
    relatedPost: { href: "/blog/google-ads-api-v26-enhanced-conversions", label: "Enhanced conversions changes" },
    sentences: [
      "Conversions API carries an event from a server to an ad platform.",
      "Enhanced conversions matches a permitted customer detail to a conversion.",
      "Neither one closes browser loss by itself. Each one completes the signal.",
    ],
  },
  {
    slug: "bigquery-export",
    title: "The BigQuery export",
    hook: "The raw table behind the report.",
    level: "Advanced",
    group: "Measure",
    minutes: 1,
    diagram: "bigquery",
    relatedPost: { href: "/blog/bigquery-ga4-export-cost-control", label: "GA4 export cost" },
    sentences: [
      "The GA4 export writes events into a raw table.",
      "You query splits the report interface does not show.",
      "The raw table does not replace the report. It is the detail under it.",
    ],
  },
  {
    slug: "attribution-modelleri",
    title: "Attribution models",
    hook: "A rule for credit, not a fact.",
    level: "Advanced",
    group: "Measure",
    minutes: 2,
    diagram: "models",
    sentences: [
      "A model is the rule that splits conversion credit across touches.",
      "Last click picks one touch. Other models look at more of the path.",
      "A model is a chosen rule, not the event itself.",
    ],
  },
  {
    slug: "mmm-incrementality",
    title: "MMM and incrementality",
    hook: "The total, and the question “what if this channel was absent?”",
    level: "Advanced",
    group: "Measure",
    minutes: 2,
    diagram: "mmm",
    sentences: [
      "MMM is a model that relates a total result to channels.",
      "Incrementality asks how the result would change if a channel were absent.",
      "Both are different from one person’s tag record.",
    ],
  },
];

export function glossaryBySlug(slug: string) {
  return glossary.find((entry) => entry.slug === slug);
}
