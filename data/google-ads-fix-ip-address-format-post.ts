import type { BlogPost } from "./blog-posts";

const faq = [
  {
    question: "Where does the Fix IP Address Format alert appear?",
    answer:
      "Google lists Data Manager and the Diagnostics tab. In Data Manager, the alert can influence the inline warning banner on the data source card, including sources marked Urgent or Needs Attention. When the card is expanded, it is flagged in the Status column for the impacted Connection. Opening that Connection also shows the alert as an Action item in Connection Quality at the top of Connection Details. In Google Ads, go to Goals, then Summary, then the Diagnostics tab, and look at the Offline Conversion card.",
  },
  {
    question: "Should I hash the IP address the way I hash an email?",
    answer:
      "No. Google's help page says to send the IP address in unhashed plain text. Hashed IP addresses are one of the issues the Fix IP Address Format alert flags. Email and other customer identifiers follow a different rule. This alert is about the IP field.",
  },
  {
    question: "Does this alert apply to conversions collected by the Google tag?",
    answer:
      "Google says using the Google tag gives you IP attribution automatically, so you do not need to take extra steps for that path. The Fix IP Address Format alert is about IP addresses uploaded through offline conversion imports in Data Manager and the Data Manager API.",
  },
  {
    question: "Can I send more than one IP address in a single row?",
    answer:
      "No. The alert flags a list of multiple IP addresses in one field. Google asks for one properly formatted IP address per row, in standard IPv4 or IPv6 form.",
  },
  {
    question: "Which IP address should I upload?",
    answer:
      "Google says to capture the person's device IP address, not your server's IP address. In the Data Manager API, that value goes in the ipAddress field of events.ingest requests. Google also recommends including transaction_id when you upload an IP address for conversion measurement.",
  },
];

export const googleAdsFixIpAddressFormatPost: BlogPost = {
  slug: "google-ads-fix-ip-address-format",
  title: "Google Ads Fix IP Address Format: What the Offline Import Alert Flags",
  excerpt:
    "Google Ads added a Fix IP Address Format alert for offline conversion imports through Data Manager and the Data Manager API. Here is what it flags, the required format, and what I would check before the next upload.",
  category: "Paid Media",
  date: "2026-12-28",
  readTime: "8 min",
  language: "en",
  tableOfContents: true,
  faq,
  content: `
Google Ads has a new alert called **Fix IP Address Format**. It is for offline conversion imports that go through **Data Manager** and the **Data Manager API**. The alert tells you when uploaded IP addresses are formatted in a way that can affect conversion attribution.

PPC News Feed reported the alert on December 27, 2026. Hana Kobzová spotted it. Google's help page, [About IP Addresses for conversion measurement](https://support.google.com/google-ads/answer/18206965?hl=en), is the official description.

I want to walk through why the IP field is there, what the alert actually flags, and the checks I would finish before the next upload. Google does not publish a lift number for sending a correctly formatted IP. I am not going to invent one.

## Why the IP address is in the upload

Google Ads can use the converting device's IP address as an additional matching signal when identifiers such as \`gclid\` or \`gbraid\` are missing or of poor quality. Google says those addresses can help attribute both click conversions and engaged-view conversions.

The help page is specific about the click ID. **GCLIDs remain a requirement at the conversion action level.** Uploading an individual event with only an IP address is acceptable when other signals are missing. Google still recommends uploading all possible signals. It also recommends including \`transaction_id\` when you upload an IP address for conversion measurement.

The Google tag handles IP attribution automatically. If conversions already arrive through the Google tag, Google says you do not need extra steps for that path. This alert is about **offline conversion imports**.

[About IP Addresses for conversion measurement](https://support.google.com/google-ads/answer/18206965?hl=en)

## What the alert flags

The **Fix IP Address Format** alert triggers when uploaded IP addresses contain issues such as these four:

1. **Hashed IP addresses.** The value is hashed before upload instead of being shared as plain text.
2. **Multiple IP addresses.** The value includes a list of addresses, for example a proxy list such as \`192.0.2.1, 198.51.100.4\`, instead of one address per row.
3. **Non-IP text or placeholders.** The value is placeholder text such as \`"example.com"\`, \`"US"\`, or \`"N/A"\`.
4. **Invalid or extra characters.** The value contains a port number (\`192.0.2.1:8080\`), brackets (\`[2001:db8::1]\`), leading or trailing spaces, quotation marks, or masked characters (\`192.0.2.xxx\`).

<IpAddressFormatCompare />

Those four cases are formatting problems. They are separate from whether the conversion itself happened. A hashed IP, a proxy list, a placeholder, or a value with a port attached is not the plain-text device IP Google asks for.

## The required IP format

Google asks for the customer's **device IP**, not the server IP. The value must be **unhashed plain text**, in standard IPv4 or IPv6 form, with **one IP per row**.

| Format | What Google documents | Example |
| --- | --- | --- |
| IPv4 | Four numbers separated by periods, each from 0 to 255 | \`192.0.2.1\` |
| IPv6 | Eight groups of four hexadecimal digits separated by colons. Leading zeros in a group can be omitted. Consecutive groups of zeros can be replaced once per address with \`::\`. | \`2001:db8::1\` |

In the Data Manager API, the device IP goes in the \`ipAddress\` field of \`events.ingest\` requests. In the Data Manager UI, Google says to include the IP address in one of the supported data sources, then follow that source's mapping instructions.

Google also says to include IP addresses for every conversion event, even when click IDs were not captured. Some events may contain only an IP address when you cannot map a click to the conversion.

## Where the alert appears

Google lists two product surfaces.

**Data Manager**

- The alert can influence the inline warning banner on the data source card. It may appear under data sources marked **Urgent** or **Needs Attention**.
- When the card is expanded, the alert is flagged in the **Status** column for the impacted Connection.
- Opening that Connection shows the alert as an Action item in **Connection Quality** at the top of the Connection Details page.

**Goals > Summary > Diagnostics**

- The alert appears on the **Offline Conversion** card on the Diagnostics tab.
- The path Google documents is Goals, then Summary, then the Diagnostics tab.

If you import through Data Manager, I would open the data source card first. If you watch conversion health from Goals, I would also open the Offline Conversion card on Diagnostics.

## How to fix a flagged upload

Google's fix list is short. I would follow it in this order.

1. **Inspect the data source.** Review the file, database table, or API payload and see how IP addresses are formatted.
2. **Find row-level examples.** For a direct Data Manager connection, review the row-level download. For the Data Manager API, query the Status API.
3. **Send unhashed, plain-text IP addresses.** Remove any hashing applied to the IP field before upload.
4. **Send one properly formatted IP address per row.** Strip port numbers, brackets, spaces, quotes, and other extra characters. Keep a standard IPv4 or IPv6 value.
5. **Confirm the value is the customer device IP.** Google asks for the person's device IP, not your server's IP.
6. **Check consent.** Google's conversion tracking page asks for clear information about the data you collect, and for consent where required by law or by applicable Google policies, including the [EU user consent policy](https://www.google.com/about/company/user-consent-policy/).

Hashing is the step I would look at first in a pipeline that already hashes email or phone. Google's instruction for this field is the opposite of that hashing step: the IP stays in plain text.

## What I would check before the next upload

- [ ] Confirm the conversions in question are offline imports through Data Manager or the Data Manager API.
- [ ] Open Data Manager and look for the alert on the data source card, in the Status column, and in Connection Quality.
- [ ] Open Goals, then Summary, then Diagnostics, and check the Offline Conversion card.
- [ ] Download row-level examples from a direct Data Manager connection, or query the Status API for a Data Manager API upload.
- [ ] Confirm the IP field is unhashed plain text.
- [ ] Confirm each row holds one IPv4 or IPv6 address, with no port, brackets, spaces, quotes, or masked characters.
- [ ] Confirm the value is the customer device IP, not the server IP.
- [ ] In the Data Manager API, confirm the value is in the \`ipAddress\` field of \`events.ingest\`.
- [ ] Include \`transaction_id\` alongside the IP address, as Google recommends.
- [ ] Check that consent and the EU user consent policy are covered for the data you upload.

If the alert stays after those checks, I would look at the row-level examples again. A single clean test row does not prove that every source, proxy header, or CRM export is sending the same format.

## A short wrap-up

**Fix IP Address Format** is a Data Manager alert for offline conversion imports. It flags hashed IPs, multiple IPs in one field, placeholder text, and extra characters such as ports, brackets, spaces, quotes, or masked digits.

The format Google asks for is the customer device IP, unhashed, in standard IPv4 or IPv6, one address per row. In the Data Manager API that value belongs in \`ipAddress\` on \`events.ingest\`. Google also recommends \`transaction_id\` next to the IP.

The Google tag already handles IP attribution on its own path. This work sits on the offline import. The useful checks are the alert surfaces, a row-level sample, a clean device IP, and consent.

## Sources

- [Google Ads Help: About IP Addresses for conversion measurement](https://support.google.com/google-ads/answer/18206965?hl=en)
- [PPC News Feed: Google Ads Adds an Alert for Misformatted IP Addresses (December 27, 2026)](https://ppcnewsfeed.com/ppc-news/2026-12/google-ads-alert-misformatted-ip-addresses/)
- [EU user consent policy](https://www.google.com/about/company/user-consent-policy/)
`,
};
