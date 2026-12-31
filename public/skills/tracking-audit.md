---
name: tracking-audit
description: In-account tracking audit for GTM, GA4, Google Ads, Meta, and consent. Use when reviewing a measurement setup and producing a scored fix list. Read only. Never publish, never create a container version, and never change a live tag.
license: MIT
---

# Tracking audit skill

Repository context: this skill is the deep audit that pairs with the outside-in scanner at https://ecem.fyi/projects/tracking-audit.

The outside scanner loads a public URL and reports what a browser can see. This skill runs the same checklist from inside the accounts, then adds the checks an outside scan cannot see: checkout tags, server events, and the gap between platform reports and the order backend.

## Hard rules

1. **Read only.** Do not publish a container, create a version, edit a live tag, change a conversion action, or accept a consent banner on a production property as part of the audit.
2. **Preview is allowed.** GTM Preview and Tag Assistant may be used. Preview does not stop tags from sending hits, so do not complete a real purchase unless the account owner asks for a test order.
3. **No personal data in the report.** Do not copy email addresses, phone numbers, click IDs, or cookie values into the fix list. Name the parameter and say that a raw value was present.
4. **Do not invent a pass.** If a screen, export, or permission is missing, mark the check `not-detectable` and say what access would settle it.
5. **One scored list.** Every check ends as `pass`, `warn`, `fail`, or `not-detectable`, with one sentence of evidence and one line on how to fix it.
6. **Nothing goes live from this skill.** The output is a fix list for a person to approve.

## What to ask for

Ask only for what the audit needs:

- The public site URL, and the thank-you or purchase URL if one exists.
- GTM web container ID, and the server container ID if there is one.
- GA4 property and measurement ID.
- Google Ads customer ID, and whether auto-tagging is expected.
- Meta pixel ID, and whether Conversions API is in use.
- The consent platform, and the markets that require a consent choice.
- Optional: a recent order count from the backend for the same date range as GA4 and Ads.

If an account is not available, run the checks that the public page and the published container can support, and mark the rest `not-detectable`.

## Output

Return Markdown in this order:

1. Scope: URLs, container IDs, property IDs, date range, and what access was missing.
2. Score: passed, warned, failed, not detectable. A warn is half a point. Leave `not-detectable` out of the denominator.
3. Failed checks.
4. Fix list, failures first, then warnings. Each line says what to change and where.
5. Full checklist, grouped in the order below.
6. Blind spots that remain after this audit.
7. A statement that nothing was published or changed.

Use the same check IDs as the outside scanner where the check overlaps, and add the in-account IDs listed here.

## Audit sequence

1. Read the published web container. Do not open a workspace edit.
2. Read the server container, if one exists: clients, and the GA4, Ads, and Meta tags.
3. Read GA4: data stream, Google tag settings, key events, unwanted referrals, and data retention.
4. Read Google Ads: auto-tagging, conversion actions, enhanced conversions, and the linked GA4 property.
5. Read Meta: pixel, event setup, and whether Conversions API events share an event ID with the pixel.
6. Read consent in two phases. First, with the banner untouched, record Consent Mode defaults, `gcs` / `gcd`, cookies, and any tag that fires before a choice. Then accept consent and record the update: `gcs` moving to `G111`, Conversion Linker, GA4, and the Meta pixel. A tag that fires before consent is a privacy fail. A tag that fires after Accept is a pass. A tag that never fires after Accept is missing or blocked. If the banner cannot be accepted, mark the post-consent checks `not-detectable` rather than failing them. If the scan is served a bot-protection challenge or an empty page, mark the shop checks `not-detectable`. Do not treat that interstitial as proof that tags or the banner are missing. The public page then offers Scan in your own browser: a console snippet the visitor runs on the shop, before and after consent, then pastes back for the same score. That snapshot includes cookie names only.
7. Compare, for one recent period, backend orders with GA4 purchases and Ads conversions. Record the gap. Do not "fix" it by changing a tag during the audit.
8. Write the scored list.

## Checklist

### First-party

**tag-host.** Where do `gtm.js` and `gtag/js` load from?

- `pass` if the loader is on the site's own host.
- `warn` if the loader is `googletagmanager.com`.
- `fail` if the page should measure Google traffic and no loader is present.
- Fix: serve the loader from the first-party tagging host when server-side GTM is in use.

**ga4-endpoint.** Where do GA4 hits go?

- `pass` if collect hits go to a first-party host only.
- `warn` if hits go to `google-analytics.com` or `analytics.google.com`, or to both a first-party host and a Google host.
- `fail` if a GA4 tag is published and no collect hit can be produced on a page view.
- In the container, read the Google tag and look for a server container URL or transport URL.
- Fix: send GA4 to one endpoint.

**first-party-shape.** Is the first-party host a CNAME, a subdomain, or a same-origin path?

- `pass` for a same-origin path such as `example.com/metrics`.
- `warn` for a CNAME to Google, because Safari caps those cookies at 7 days.
- `warn` for a tagging subdomain that is not a same-origin path.
- Check DNS. A CNAME to `googletagmanager.com` or another Google host is CNAME cloaking.
- Fix: prefer a same-origin path when the cookie needs to last past Safari's 7-day cap.

**sgtm-clients.** In-account. Does the server container have a GA4 client, and do the GA4, Ads, and Meta tags read that client?

- `pass` if the client exists and the downstream tags use it.
- `fail` if the web container sends to the server URL and the server container has no matching client.
- `not-detectable` if there is no server container.

### Cookies

**cookie-writers.** Who writes `_ga`, `_ga_*`, `_gcl_au`, `_gcl_aw`, `FPID`, `FPLC`, `_fbp`, and `_fbc`?

- Record, for each cookie that exists: JavaScript or `Set-Cookie`, HttpOnly or not, and the expiry.
- `pass` if the client ID is a server-set HttpOnly cookie on the site's own host.
- `warn` if the measurement cookies are written by `document.cookie`.
- In server-side GTM, confirm the cookie settings on the GA4 client. `FPID` should be HttpOnly when the server owns the ID.

**safari-lifetime.** Estimate the Safari lifetime.

- JavaScript cookies: at most 7 days.
- CNAME-cloaked cookies: at most 7 days.
- Server-set HttpOnly cookies on the site's own host: the stated expiry, unless Safari classifies the host as a tracker.
- `warn` if the primary client ID is capped at 7 days.
- `pass` if a server-set first-party cookie can keep a longer stated expiry.

**cookie-domain.** In-account. Is the cookie domain the registrable domain, and is the path `/`?

- `fail` if `_ga` or `FPID` is set on a host that the rest of the site cannot read.

### Google Ads

**ads-ids.** Are the Ads tag and conversion IDs present?

- Read the web container for `AW-` IDs and conversion labels.
- `pass` if each live conversion action has a matching tag or GA4 import that is actually used.
- `warn` if an `AW-` ID is missing from the thank-you page.
- `fail` if Ads is spending and no conversion tag or import is connected.

**conversion-linker.** Does Conversion Linker turn a `gclid` into `_gcl_aw`?

- The linker tag should fire on every page, including the landing page.
- Load a URL with a test `gclid` in Preview. Do not use a real click ID from a customer.
- `pass` if `_gcl_aw` stores that `gclid` and `_gcl_au` is present.
- `fail` if an Ads tag is published and `_gcl_aw` is not written.
- `warn` if a redirect strips `gclid` before the linker runs.
- Also check that auto-tagging is on in the Ads account.

**enhanced-conversions.** Are enhanced conversions sending hashed, consented user data?

- `pass` if the conversion tag sends hashed email or phone, and only after consent.
- `fail` if a raw email or phone is present in the tag, the dataLayer, or the hit.
- `warn` if enhanced conversions are on in Ads but the tag sends no user-provided data.
- `not-detectable` if the conversion page was not in scope.

**ads-ga4-link.** In-account. Is the GA4 property linked, and are imported conversions the ones bidding uses?

- `warn` if both a native Ads tag and a GA4 import count the same purchase as a primary conversion.
- Fix: pick one primary conversion for bidding.

### Meta

**meta-pixel.** Is the pixel present, and does PageView fire once?

**meta-duplicate-pixel.**

- `fail` if the same pixel ID is initialised twice.
- `warn` if more than one pixel ID is present and the second ID is not required by a second ad account.

**meta-event-id.** Do browser events carry an event ID?

- `pass` if PageView and the conversion events include `eventID`, and the Conversions API sends the same `event_id` and event name.
- `warn` if the pixel fires with no event ID.
- `fail` if CAPI and the pixel both send Purchase and neither carries an event ID. That double-counts.
- `not-detectable` for the server event if there is no Events Manager access. Say so.

**meta-capi-match.** In-account. For a recent day, do browser events and server events deduplicate?

- Compare event counts before and after deduplication in Events Manager.
- `warn` if server events arrive with no matching browser event ID.
- Do not paste customer payloads into the report.

### Double firing

**duplicate-page-view.** Count `page_view` hits per GA4 measurement ID on one load.

- `fail` if the same ID sends two page views.
- Check for a hardcoded `gtag('config')`, a second Google tag in GTM, and an automatic page view beside a manual one.

**duplicate-config.** Is `gtag('config', ID)` called twice for the same ID?

**gtag-beside-gtm.** Is a hardcoded gtag snippet on the page beside the GTM container?

- `warn` if both are present. This is a common double count.

**multiple-containers.** Is more than one `GTM-` ID loaded on the page?

- `fail` unless the second container is a documented zone.

**duplicate-purchase.** In-account. Does the purchase event fire from more than one tag?

- Check the web container, the server container, and any hardcoded snippet.
- `fail` if two purchase tags fire for one order ID.

### Consent

**cmp-present.** Is a consent platform on the page, and does it pass a choice to the tags?

- Look for OneTrust, Cookiebot, Usercentrics, Didomi, iubenda, Complianz, CookieYes, Quantcast, TrustArc, Termly, Osano, Google Funding Choices, Efilli, and CookieSeal. Also look for a custom banner whose accept control says Accept all, Kabul et, Tümünü kabul et, or Onayla, including inside iframes and shadow DOM. Some Turkish banners put that label on a `div` or `span` rather than a button.
- `pass` if the banner is found.
- `warn` if no banner is found.
- `not-detectable` if the scan never reached the shop page because of a bot challenge or an empty response.

**tags-before-consent.** With the banner untouched, did advertising or analytics tags fire, or were measurement cookies written?

- Google tags may send cookieless pings while consent is denied. Those pings should carry `gcs=G100`, not `G111`.
- `fail` if `_ga`, `_gcl_*`, `_fbp`, or `_fbc` is written, if a Meta hit fires, or if a Google hit reports consent as granted before the choice.
- `pass` if none of those happen.
- Meta and other tags with no built-in consent check need an additional consent check. Built-in checks on Google tags are not enough for them.

**consent-update.** After Accept, does the consent state update?

- `pass` if a Google hit after Accept reports `gcs=G111`.
- `warn` if Accept happened and the granted state is missing or only partial.
- `not-detectable` if no banner was found or Accept could not be clicked.

**tags-after-consent.** After Accept, do GA4, Conversion Linker, and the Meta pixel fire?

- `pass` if the tags this page uses fire after consent.
- `warn` if a tag that the page names never fires after Accept. Call that missing or blocked.
- `not-detectable` if Accept could not be clicked. Do not fail the tag for staying quiet before consent.

**consent-defaults.** Are Consent Mode v2 defaults set before tags fire?

- The four signals are `ad_storage`, `analytics_storage`, `ad_user_data`, and `ad_personalization`.
- `pass` if all four default to `denied` before GTM or gtag runs, on Consent Initialization.
- `fail` if the default is missing, runs after the container, omits the v2 signals, or defaults to `granted` in a consent market.
- Built-in consent checks on Google tags are not enough for the Meta pixel or Custom HTML. Those tags need an additional consent check. Read Consent Overview.

**consent-hit-signals.** Do Google hits carry `gcs` and `gcd`?

- On a first visit, before a choice, `gcs` should not report storage as granted.
- `fail` if a consent banner is present and the first hit is `gcs=G111`.
- `warn` if Google hits have no `gcs` or `gcd`.

**cookies-before-consent.** On a fresh load, with the banner left untouched, are `_ga`, `_gcl_*`, `_fbp`, or `_fbc` written?

- `fail` if a CMP is present and those cookies are written before a choice.
- `pass` if they are absent until consent is granted.
- The outside scanner then clicks Accept when it can, and confirms the cookies appear after the update. This in-account skill stays read only: accept a banner only in Preview, and only when the account owner asked for that path.

**consent-withdrawal.** In-account. After consent is withdrawn, do tags stop sending identifiers?

- `fail` if `user_id`, email, or phone continues after withdrawal.

### Privacy

**pii-in-urls.** Is an email address or phone number present in the page URL, the dataLayer, or a hit parameter?

- `fail` if a raw value is present.
- A SHA-256 hash is not a raw value. Still record that a hashed identifier is sent, and whether consent gates it.

**pii-without-consent.** In-account. Are `user_id`, email, phone, or hashed identifiers sent while consent is denied?

- `fail` if they are.
- Check Preview, the outgoing hit, cookies, and the server container's outgoing request.

**session-stability.** In-account. Does `session_id` stay the same across page views, a consent update, and the server hop?

- `fail` if the session ID changes mid-session.

### Data gap

**order-gap.** In-account. For the same dates, compare backend orders, GA4 purchases, and Ads conversions.

- Record the three counts and the percentage gap.
- `warn` if the gap is above 10 percent and no cause is documented.
- `fail` if purchases are missing entirely, or if Ads conversions are far above orders because of double counting.
- Causes to check, in order: consent denial, a missing purchase tag, a duplicate purchase tag, a thank-you page that does not load the container, currency or value missing, and a conversion counted on the wrong action.
- This check is `not-detectable` without the backend count. Do not estimate it from the public page.

**checkout-flow.** In-account. Do `begin_checkout`, `add_payment_info`, and `purchase` fire once, with value, currency, and transaction ID?

- `fail` if purchase has no transaction ID. Deduplication and the order match both need it.

## How to score

- `pass` = 1
- `warn` = 0.5
- `fail` = 0
- `not-detectable` = excluded

Score = points divided by scored checks, shown as a percentage. Also show the raw counts. Do not hide failed checks inside the percentage.

## Fix-list style

Write each fix so a person can approve it:

- Name the container, tag, or setting.
- Say the current state and the state to change to.
- Say what to re-test after the change.
- Do not apply the change.

Example: "`GTM-XXXX` fires two GA4 page_view tags on Initialization. Keep one, publish only after review, then reload the homepage and confirm a single `page_view` for `G-XXXX`."

## What to refuse

- Publishing, versioning, or editing a live container.
- Creating conversion actions or changing bidding.
- Uploading customer lists.
- Pasting secrets, API tokens, or raw personal data into the report.
- Declaring the setup healthy because the homepage tag fired, when the purchase page was not checked.
