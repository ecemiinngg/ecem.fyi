import type { BlogPost } from "./blog-posts";

export const googleCoreUpdatesPost: BlogPost = {
  slug: "google-core-updates-search-console-ga4",
  title: "Google Core Updates: How to Measure the Impact in Search Console and GA4",
  excerpt: "Understand Google's November and December 2026 core update dates, then use Search Console and GA4 to investigate ranking, traffic, and Black Friday demand shifts.",
  category: "Analytics",
  date: "2026-11-30",
  readTime: "6 min",
  language: "en",
  tableOfContents: true,
  content: `
**November 24, 2026 shows up twice on Google's Search Status Dashboard.** It was the day the November core update finished rolling out and the day Google announced its December core update. The December entry has an incident timestamp because that's when Google opened the record. The description says the release was scheduled for December. As of November 30, the dashboard entry still shows the announcement. [November rollout](https://status.search.google.com/incidents/WLxcJyC6jMWMfryxsKMc) · [December announcement](https://status.search.google.com/incidents/AXrqxXXdtSjj3672ux7X)

I shared the date distinction on LinkedIn. The next question is what to do when your organic traffic chart moves during the same week as Black Friday. I'd start by checking which pages and queries changed in Search Console, then see whether GA4 recorded the same shift in visits. [Original LinkedIn post](https://www.linkedin.com/posts/ecembircan_googlesearch-coreupdate-searchconsole-share-7533054192257626112-7ZHQ/)

## What a Google core update changes

A few times a year, Google makes broad changes to the systems it uses to rank search results. If your page moves from position 3 to position 8, Google may now rank other pages higher for that query. Google describes core updates as changes across its ranking systems. Their scope covers many sites and queries, and the same site can gain visibility for one group of queries while losing it for another. [Google's core update guidance](https://developers.google.com/search/docs/appearance/core-updates)

## What Google announced for December 2026

Google said the update would improve how its systems understand and rank relevant content, including for longer and more complex questions. It also announced improvements to personalized results for people who have personalization turned on. The update applies globally across the languages Google Search supports. [December announcement](https://status.search.google.com/incidents/AXrqxXXdtSjj3672ux7X)

Think of a search like “how to compare GA4 organic sessions with Search Console clicks after a core update.” The person searching is asking for a comparison, an explanation of why the numbers differ, and a way to choose a reporting window. A page can make that answer easier to find by showing the two metrics side by side and walking through an example. I’d use actual queries in Search Console to decide which questions to cover in more detail.

Personalized results can vary from what you see in a rank tracker or a single manual search. If you check a result manually, record the query, country, device, and whether Google indicated the results were personalized. Search Console gives you a broader view of how your pages appeared across searches.

## What the new documentation says about AI Overviews

Google added a ranking section and new documentation on generative AI controls and attribution on November 24. Its guidance for AI Overviews and AI Mode applies the same foundational SEO practices as the rest of Search. To appear as a supporting link, a page needs to be indexed and eligible to show a snippet in Google Search. Google includes traffic from those features in Search Console's **Web** search type, so a change in Web clicks alone cannot tell you whether AI Overviews drove it. [Search documentation updates](https://developers.google.com/search/updates) · [Google's AI features guidance](https://developers.google.com/search/docs/appearance/ai-features)

## How to measure the change in Search Console and GA4

### 1. Mark the dates before choosing a baseline

I’d add separate markers for November 10, when the November rollout began, November 24, when it finished, and November 27, Black Friday. I’d label the December announcement separately and add its rollout dates when Google confirms them. GA4 annotations and notes alongside a Search Console export also give you somewhere to record promotions, site releases, or tracking changes.

Google recommends waiting at least a full week after a rollout finishes before analyzing the change, then comparing a post-rollout week with a week before the rollout began. For November, **November 3–9** is a seven-day pre-rollout baseline. **November 25–December 1** gives you seven post-rollout days, including Black Friday and Cyber Monday. Wait for that data to settle, compare the matching weekdays, and look at last year's Black Friday and Cyber Monday period as a separate seasonality check. If another rollout starts, flag the overlap before drawing conclusions. [Google's guidance on comparing dates](https://developers.google.com/search/docs/appearance/core-updates#check-search-console)

### 2. Find the pages and queries behind the change

Open **Search Console → Performance → Search results**, select **Web**, and compare the two date ranges. Start with pages that gained or lost the most clicks. For those pages, open the Queries tab and review **clicks, impressions, CTR, and average position** together. Split branded queries from non-branded queries where the visible data allows, and check country and device if the site-wide chart hides a change in a specific segment. Review Image or Video search separately if either matters to your site.

- **Impressions fall and positions hold for the same queries.** Check whether search demand changed, especially for promotional terms. Last year's holiday period and Google Trends can help.
- **Impressions hold and CTR drops.** Inspect the affected results for changes in titles, snippets, or the layout of the search results.
- **Positions and impressions fall for a related group of pages.** Inspect representative URLs for indexing, canonical, or redirect issues. If those checks pass and the decline persists, review how well each affected page answers the queries it used to rank for.

Keep query and page filters consistent. A shift in the mix of queries can move the site-wide average position even when your most important pages are stable. [Google's guide to debugging Search traffic drops](https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops)

### 3. Compare the trend with Google organic sessions

In **GA4 → Reports → Acquisition → Traffic acquisition**, filter for **Session source = google** and **Session medium = organic**. Review sessions over the same dates and break them down by landing page in an exploration if needed. Once you've identified the affected landing pages, check whether those visits led to purchases, sign-ups, or other key events you track.

A Search Console click happens on Google's results page. A GA4 session depends on activity that GA4 can measure on your site. Consent settings, tag firing, and reporting time zones can all affect the gap between the two charts. Search Console generally reports against the canonical URL and GA4 shows the landing page visitors actually reached, so check redirects and URL variants before treating a page-level difference as a tracking problem. [Google's guide to comparing Search Console and GA4](https://developers.google.com/search/docs/monitor-debug/google-analytics-search-console)

## A Black Friday example

Suppose an online store came out of Black Friday week with fewer Google organic sessions. Here’s what I'd check before opening a ticket. The numbers are illustrative.

| What I see | Where I'd look first |
| --- | --- |
| Black Friday queries lose 30% of impressions while their positions stay in the usual range | Compare demand around the same retail event last year and check whether the promotion dates moved |
| Product guides drop from positions 4–6 to 15–20 for the same non-branded queries, and their clicks and sessions fall together | Inspect those URLs for technical issues, then review query intent and the pages currently ranking if the drop persists |
| Search Console clicks stay flat, but GA4 sessions fall 20% on mobile landing pages after a consent banner release | Test consent behavior and GA4 tag firing on those pages and check whether source attribution changed |

I’d keep the first report focused on the affected pages, the dates, and the evidence for each explanation. If a group of pages still ranks lower after the rollout and the holiday week, that gives me a specific set of queries and pages to review before editing content.
`,
};
