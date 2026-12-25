import type { BlogPost } from "./blog-posts";

const faq = [
  {
    question: "Where do I find Match more events to your customers?",
    answer:
      "In Events Manager, select the dataset, open the Settings tab, and look in the Conversions API section. The toggle is off by default. It is only available for datasets connected to Conversions API with Meta. Self-hosted Conversions API Gateway users have a similar setting inside the Gateway. If the setting is missing, Meta says it may not be available for the business's location.",
  },
  {
    question: "Does the cee cookie collect new customer information?",
    answer:
      "No. Meta hashes customer information parameters that your events already include and stores those hashes in the cee cookie. If a visitor never provides those details, and your events never send them, there is nothing for this setting to store.",
  },
  {
    question: "Does this extend Meta's attribution window to 90 days?",
    answer:
      "No. The 90 days describe how long the cee cookie lasts after its last update. Attribution windows stay as they were. The setting can help Meta match events you already send. It does not create conversions that did not happen.",
  },
  {
    question: "Does the cee cookie follow a person across devices?",
    answer:
      "No. It lives in the browser where it was set. A later visit from another device or browser does not carry that cookie. Clearing cookies removes cee.",
  },
  {
    question: "Can EU businesses turn this setting on?",
    answer:
      "Meta's documentation says the feature is not available for businesses in the European Union. If your business is outside the EU and you still receive EU or EEA visitors, local privacy and consent laws can still apply. Meta places that compliance duty on the advertiser.",
  },
];

export const metaMatchMoreEventsPost: BlogPost = {
  slug: "meta-match-more-events-cee-cookie",
  title: "Meta Match More Events: What the 90-Day cee Cookie Actually Does",
  excerpt:
    "Meta Events Manager has a new Conversions API setting that stores hashed customer parameters in a 90-day cee cookie. Here is how it works, what it leaves unchanged, and what I would check before turning it on.",
  category: "Paid Media",
  date: "2026-12-25",
  readTime: "8 min",
  language: "en",
  tableOfContents: true,
  faq,
  content: `
Meta has added a setting in Events Manager called **Match more events to your customers**. When it is on, Conversions API with Meta keeps hashed customer information that your events already send in a browser cookie named \`cee\`, then adds that information to later events from the same browser.

The official description is short:

> Add the customer information your events already include to a 90-day cookie in each visitor's browser. This information is added to events from their later visits, so more events match your customers. No new information is collected, and it's only used for your events.

I want to walk through what that actually changes in measurement, because the early write-ups mix cookie lifetime with attribution, and hashed values with anonymity.

## What changed in Events Manager

The path Meta documents is:

1. Open Events Manager and select the dataset.
2. Open the **Settings** tab.
3. In the **Conversions API** section, find **Match more events to your customers**.
4. Use the toggle. It is **off by default**.

A few availability rules sit next to that toggle.

- The setting is only available for datasets connected to **Conversions API with Meta**.
- If you run a **self-hosted Conversions API Gateway**, Meta points you to a similar setting inside the Gateway itself.
- The feature is **not available to businesses in the European Union**.
- If you do not see the setting, Meta says it may not be available for your business's location.

[Meta's Match more events documentation](https://developers.facebook.com/documentation/ads-commerce/gateway-products/conversions-api-gateway/match-more-events)

## How the cee cookie works

The useful case is a returning visitor whose later event would normally carry no contact details.

<CeeCookieFlow />

1. A visitor triggers an event that already passes customer information parameters, for example a \`Purchase\` or a \`Lead\` form submission.
2. Meta hashes each available value with **SHA-256** and stores those hashes in a cookie named \`cee\` in that visitor's browser.
3. The \`cee\` cookie expires **90 days after its last update**.
4. When the same visitor returns in the same browser and triggers an upper-funnel event such as \`ViewContent\` or \`AddToCart\`, Meta adds the stored \`cee\` parameters to that event, on top of any customer information you already send with it.

Meta lists these supported parameters:

| Parameter | What it holds |
| --- | --- |
| \`em\` | Email |
| \`ph\` | Phone number |
| \`fn\`, \`ln\` | First and last name |
| \`ge\` | Gender |
| \`ct\`, \`st\`, \`zp\` | City, state, and ZIP or postal code |
| \`country\` | Country |
| \`db\` | Date of birth |
| \`external_id\` | External ID |

That extra matching input is why people are talking about Event Match Quality. Meta uses customer information parameters to match website events to people who saw or clicked ads. Upper-funnel events often arrive with fewer of those parameters than a purchase or a lead form. If a previous visit already stored hashed values in \`cee\`, a later \`ViewContent\` or \`AddToCart\` from the same browser can carry more match keys than it would have on its own.

Jon Loomer's write-up of the feature is the clearest public explanation of the measurement upside: better matching can help Event Match Quality, conversion reporting, website custom audiences, and ad optimization. Meta itself does not publish a lift number for this setting. I am not going to invent one.

## What this setting leaves unchanged

A 90-day cookie is easy to misread. These are the boundaries I would keep in the same note as the toggle.

**It reuses parameters your events already send.** Meta's documentation says no new information is collected, and the stored information is only used to match events for your dataset. If someone never provides an email, phone number, or other supported field, this setting has nothing new to store.

**The 90 days belong to the cookie.** The cookie expires 90 days after its last update. That lifetime is separate from Meta's attribution window. The setting can help Meta match events you already send. It does not create conversions that did not happen.

**Matching stays inside the same browser.** The stored values are available on later visits from that browser. A different device or browser does not inherit \`cee\`. Clearing cookies removes it.

## Hashed still means matchable

SHA-256 is the hashing step Meta documents for the values stored in \`cee\`. Hashing changes the form of the value. It does not make the value anonymous.

The hash exists so Meta can match the person. An email hash is still a customer identifier for matching. I would treat \`cee\` as a cookie that holds hashed personal data, and I would review it with the same consent and disclosure questions I use for other advertising cookies.

## Privacy still sits with the advertiser

Meta's documentation is explicit: before you turn this on, make sure your use of it, including the cookie it sets, follows the laws and regulations where you advertise, as required by the Meta Business Tools Terms.

The EU restriction is about the **business**, not only the visitor. The feature is not available to businesses in the European Union. If your business is outside the EU and you still receive visitors from the EU or EEA, local privacy and consent laws can still apply to those visits. Meta defers that legal compliance to the advertiser.

I cannot tell you whether to turn the setting on. I can tell you which checks I would finish first.

## What I would check before turning it on

- [ ] Confirm the dataset uses Conversions API with Meta, or that a self-hosted Gateway has the equivalent Gateway setting.
- [ ] Confirm the business is eligible. EU businesses do not get this feature.
- [ ] Verify marketing consent gating **before** cookies are written. \`cee\` should not appear on a test session where marketing consent was denied.
- [ ] Note the exact date you toggle it on, so you can compare \`ViewContent\` and \`AddToCart\` Event Match Quality before and after.
- [ ] On a consented test session, complete a \`Purchase\` or \`Lead\` that already sends customer parameters, then open browser DevTools and confirm the \`cee\` cookie is present.
- [ ] Return in the same browser, fire \`ViewContent\` or \`AddToCart\`, and check that later events can use the stored parameters.
- [ ] Clear cookies on that test browser and confirm \`cee\` is gone.

If Event Match Quality on those upper-funnel events does not move after the toggle date, I would look at consent, parameter coverage on the original purchase or lead event, and whether the later visit happened in the same browser. I would not assume the setting failed from a single account-level score.

## A short wrap-up

Match more events to your customers is a matching setting. It stores hashed customer parameters your events already send in a 90-day \`cee\` cookie, then adds those parameters to later events from the same browser. It is off by default, limited to Conversions API with Meta datasets, and unavailable to EU businesses.

The work before the toggle is consent, eligibility, and a dated before-and-after check on \`ViewContent\` and \`AddToCart\`. The cookie is a reuse layer. It is not a new data source, a longer attribution window, or a cross-device identifier.

## Sources

- [Meta for Developers: Match more events to your customers](https://developers.facebook.com/documentation/ads-commerce/gateway-products/conversions-api-gateway/match-more-events)
- [Jon Loomer: Match More Events to Your Customers (December 22, 2026)](https://www.jonloomer.com/match-more-events-to-your-customers/)
- [Social Media Today: Meta adds more data to help connect ads to conversions (December 22, 2026)](https://www.socialmediatoday.com/news/meta-adds-more-data-to-help-connect-ads-to-conversions/886665/)
`,
};
