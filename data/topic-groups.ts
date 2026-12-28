export const topicGroups = [
  {
    id: "toplama",
    label: "Collect",
    topics: ["GTM", "sGTM", "dataLayer"],
  },
  {
    id: "olcum",
    label: "Measure",
    topics: ["GA4", "Attribution", "BigQuery"],
  },
  {
    id: "uyum",
    label: "Consent",
    topics: ["Consent"],
  },
  {
    id: "reklam",
    label: "Ads",
    topics: ["Ads", "UTM", "CAPI"],
  },
] as const;

export type TopicName = (typeof topicGroups)[number]["topics"][number];

export const postTopics: Record<string, TopicName[]> = {
  "google-tag-manager-october-2026-update": ["GTM"],
  "microsoft-advertising-utm-auto-tagging": ["UTM", "Ads"],
  "silent-sdk-death-appsflyer-bigquery": ["BigQuery"],
  "ga4-campaign-data-import-currency": ["GA4"],
  "google-ads-tcpa-troas-bidding-change": ["Ads"],
  "ga4-source-group-dimension": ["GA4", "Attribution"],
  "benchmarking-ai-on-simo-ahavas-gtm-skill-test": ["GTM", "Consent"],
  "google-ads-fix-ip-address-format": ["Ads", "Consent"],
  "meta-match-more-events-cee-cookie": ["CAPI", "Ads", "Consent"],
  "google-analytics-ip-address-google-ads-eea-2027": ["GA4", "Ads", "Consent"],
  "google-ip-address-ad-measurement-europe": ["Consent", "Ads"],
  "server-side-gtm-first-party-data": ["sGTM"],
  "ga4-ecommerce-datalayer-schema": ["GA4", "dataLayer"],
  "tag-management-governance-at-scale": ["GTM"],
  "bigquery-ga4-export-cost-control": ["BigQuery", "GA4"],
  "consent-mode-v2-signal-loss": ["Consent"],
  "optimized-gtm-without-gtag-js-server-side": ["sGTM", "GTM"],
  "meta-custom-attribution": ["Attribution", "Ads"],
  "google-ads-api-v26-enhanced-conversions": ["Ads"],
  "ga4-data-manager-setup-duplicate-conversions": ["GA4"],
  "google-core-updates-search-console-ga4": ["GA4"],
};

const externalRules: [RegExp, TopicName][] = [
  [/tag manager|\bgtm\b/i, "GTM"],
  [/server-side|sgtm|first-party/i, "sGTM"],
  [/datalayer|data layer/i, "dataLayer"],
  [/ga4|analytics|search console/i, "GA4"],
  [/attribution|skan|skad/i, "Attribution"],
  [/bigquery/i, "BigQuery"],
  [/consent|itp|safari|çerez|cerez/i, "Consent"],
  [/conversions api|\bcapi\b/i, "CAPI"],
  [/\butm\b/i, "UTM"],
  [/ads|enhanced conversion|meta |google ads/i, "Ads"],
];

export function topicsForPost(slug: string): TopicName[] {
  return postTopics[slug] ?? [];
}

export function topicsForText(title: string, excerpt = ""): TopicName[] {
  const text = `${title} ${excerpt}`;
  const found: TopicName[] = [];
  for (const [pattern, topic] of externalRules) {
    if (pattern.test(text) && !found.includes(topic)) found.push(topic);
  }
  return found;
}
