// TODO(Ecem): these cards are shortened from LinkedIn role descriptions only.
// Replace them with real projects (scope and outcome you want public) when you have them.
// Do not add client names, metrics, or results that are not already in the source.

export type CaseStudy = {
  title: string;
  org: string;
  dates: string;
  summary: string;
  related?: { href: string; label: string };
};

export const caseStudies: CaseStudy[] = [
  {
    title: "E-commerce measurement setups",
    org: "AnalyticaHouse",
    dates: "Feb 2023 – Jul 2023",
    summary:
      "GA4 integration and configuration, advanced GTM, dataLayer work for web and app, and BigQuery plus SQL analysis for e-commerce clients, with Looker Studio reporting.",
    related: {
      href: "/blog/ga4-ecommerce-datalayer-schema",
      label: "Related note on this site",
    },
  },
  {
    title: "Third-party and app measurement",
    org: "AnalyticaHouse",
    dates: "Feb 2023 – Jul 2023",
    summary:
      "Third-party tracking for RTB House, Insider, TikTok, and Criteo, and app analytics with Adjust, Firebase, and AppsFlyer.",
  },
  {
    title: "SDK integrations across 120+ apps",
    org: "Netmera",
    dates: "Sep 2022 – Feb 2023",
    summary:
      "SDK integration into 120+ apps in banking, e-commerce, retail, telco, fintech, gaming, and media, covering iOS, Android, React, Flutter, and Unity.",
  },
];
