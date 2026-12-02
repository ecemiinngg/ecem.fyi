import type { BlogPost } from "./blog-posts";

const faq = [
  {
    question: "When can Google Ads use a Google Analytics IP address in the EEA, UK, and Switzerland?",
    answer:
      "The email I received says February 1, 2027. From that date, Google Ads can use IP addresses collected from a linked Google Analytics property for measurement and personalization. Google says those IP addresses are always encrypted and stored with privacy-enhancing technologies.",
  },
  {
    question: "Does the Google Analytics help page confirm February 1, 2027?",
    answer:
      "When I opened Updates to Google Analytics Data Controls on December 2, 2026, it described encrypted IP addresses flowing to a linked Google Ads account and said the exact dates for ads personalization and IP address controls would be shared later. February 1, 2027 was not on that page. I am taking the date from the email.",
  },
  {
    question: "Is there a setting that turns off only this IP sharing?",
    answer:
      "The help pages I read do not name a switch that turns off only this IP flow. They do describe the Google Ads link, ads personalization settings on the property and on a single link, and Consent Mode signals named ad_user_data and ad_personalization.",
  },
  {
    question: "Will raw IP addresses show up in Google Analytics reports?",
    answer:
      "The pages I read do not say raw IP addresses will appear in Google Analytics reports. They describe the encrypted IP being used in Google Ads, under that account's settings.",
  },
  {
    question: "What can someone who just visits a site turn off?",
    answer:
      "My Ad Center lets a signed-in Google Account turn personalized ads on or off on Google services. When they are off, Google does not use information and activity saved to the account to show ads. Google does not describe that setting as a switch for this Analytics IP change.",
  },
];

export const gaAnalyticsIpAdsPost: BlogPost = {
  slug: "google-analytics-ip-address-google-ads-eea-2027",
  title: "Google Analytics IP Address to Ads, Feb 2027",
  excerpt:
    "February 1, 2027: Google Ads can use a linked Google Analytics IP address in the EEA, UK, and Switzerland. The help page still says the date is TBA.",
  category: "Analytics",
  date: "2026-12-02",
  readTime: "8 min",
  language: "en",
  tableOfContents: true,
  faq,
  content: `
Google sent an email. The subject looked routine. In the EEA, the UK, and Switzerland, Google has added Google Analytics to the signal sources it uses for ads personalization and measurement.

The line that matters is this. **Starting February 1, 2027, Google Ads can use IP addresses collected from your linked Google Analytics property for measurement and personalization.** Google says those IP addresses are always encrypted and stored with privacy-enhancing technologies.

I am taking that date from the email. On December 2, 2026, the public page [Updates to Google Analytics Data Controls](https://support.google.com/analytics/answer/17016975?hl=en) says IP addresses collected by the Google tag and SDK will be encrypted and flow to your linked Google Ads account. It also says the exact dates for the ads personalization and IP address changes will be shared later this year. February 1, 2027 is not on that page. If the date moves, I will update this note.

## What these words mean

### IP address

An **IP address** is the number a site sees when it asks “which connection did this request come from?” On home wifi, people in the same house often share one number. On mobile data, the number can change. It is not your name or your email. Ad systems can still use it as a signal.

### Linked property

A **linked property** means you have connected a Google Analytics property to a Google Ads account. Google says that link is what sets up the flow of data into Ads. In Analytics, the link lives under Admin, then Product links, then Google Ads links. [How to link the accounts](https://support.google.com/analytics/answer/9379420?hl=en)

### Ads personalization

**Ads personalization** means the ad changes based on the person. Seeing an ad again for something you already looked at is the simple version. **Measurement** is a different job: counting whether the ad led to a sale or some other result. The email names both.

### Privacy-enhancing technologies

**Privacy-enhancing technologies** is Google’s own phrase in the email. The note does not say which technique it means, so I am not going to invent a list. For people outside the EU, Switzerland, and the UK, the help page is plainer. IP addresses that flow into a linked Google Ads account are encrypted and stored so they are not re-identifiable. A raw IP would only be used for basic service work, such as spam detection. [IP use outside the EU, Switzerland, and the UK](https://support.google.com/analytics/answer/16871531?hl=en)

## What happens now, and what the email adds

Today, for traffic in the EU, Switzerland, or the UK, Analytics says it does not log or store individual IP addresses. The number is used only to derive a coarse location, then it is discarded. It is not used for anything else. [EU, Switzerland, or UK data and privacy](https://support.google.com/analytics/answer/12017362?hl=en)

There is a small wording gap. That page says “EU.” The email says “EEA.” The EEA adds Iceland, Liechtenstein, and Norway to the EU countries. Google has not closed that gap in a separate sentence about this IP change.

Outside the EU, Switzerland, and the UK, today’s sentence is different. If the property is linked to a Google Ads account, an IP address collected through Analytics may flow to that account. Use follows the Google Ads settings, configuration, and terms. [IP use outside the EU, Switzerland, and the UK](https://support.google.com/analytics/answer/16871531?hl=en)

The email opens that same door, from February 1, 2027, for the EEA, the UK, and Switzerland. An IP collected from a linked property can become a measurement and personalization signal in Google Ads.

The [data-controls page](https://support.google.com/analytics/answer/17016975?hl=en) describes the same direction. IP addresses the Google tag and SDK collect automatically will be encrypted, flow to the linked Ads account, and be used there according to Ads settings. The page does not give the date.

It does not say you will start seeing raw IP addresses in Analytics reports. I am not saying that either. The place they describe is Google Ads.

<GaIpBeforeAfter />

## Why Google says it is doing this

I am not going to write that this is because cookies are disappearing. I could not find an official sentence that ties this IP change to cookie loss.

Google’s own reason is on that same help page. They want to simplify settings that overlap between Analytics and Ads. For linked properties, Google Ads settings will control Ads data, including data Analytics shares. Analytics settings will control data used inside Analytics for behavioral reporting. They say this keeps a person’s choice consistent in both products. They also say you stay in control of whether and how data is collected, and that you can change the settings at any time. [Data controls](https://support.google.com/analytics/answer/17016975?hl=en)

The first dated change on that page is not about IP addresses. **From June 15, 2026, the Google signals setting in Analytics stops being the control for collecting Google Ads cookies and IDs.** Consent Mode on the Ads side becomes that control. The Google signals setting will only control tying Analytics data to signed-in user information for behavioral reporting. Keep that separate from this IP news. It is a sibling change in the same article.

For ads personalization, Google says “later in 2026.” Today that control sits at the account, property, Ads link, and event level inside Analytics. The plan is that once the property is linked, the Consent Mode \`ad_personalization\` signal is what decides whether that data is used for personalization in the Ads account. That part has no exact date on the page either.

A rule is already in force. For people in the EEA, the UK, and Switzerland, the [EU user consent policy](https://www.google.com/about/company/user-consent-policy/) asks for legally valid consent, where the law requires it, for cookies and for collecting, sharing, and using personal data to personalize ads. Google says the same duty applies when you use Analytics data in Google Ads, Search Ads 360, or Display & Video 360. [How to check consent settings](https://support.google.com/analytics/answer/14275483?hl=en)

## If you run the ad account

If the property is linked to Ads, then after the date in the email Google Ads may have one more signal from Analytics: an encrypted IP address. Google says it can be used for measurement and personalization. They do not give a number for how many conversions that will recover. I will not invent one.

With no link, the flow Google describes is not set up. Removing the link also cuts other things. Analytics data in Ads reports, audiences, and conversions built from Analytics key events come through that link. I could not find a button, in the public docs, that turns off only the IP. The steps to manage or remove the link are on the [Google Ads linking page](https://support.google.com/google-ads/answer/7519537?hl=en).

I work on server-side measurement at Hardal, so the first place I look is whether the IP is dropped before it reaches Google’s tag. This announcement does not say that a field you drop on your own server will stay out of Ads. I am not writing that down as an off switch.

## If you are just visiting a site

If a site uses Google Analytics and that property is linked to an Ads account, then according to the email, from February 1, 2027, the IP address from that visit can be an encrypted signal in Google Ads for measurement and personalization. Nothing I read says that number will show up in an Analytics report.

You can turn personalized ads off on your own Google Account. My Ad Center lets you turn personalized ads on or off on Google services. When they are off, Google does not use information and activity saved to your account to choose ads. Ads are based on general things, such as the time of day or the topic of the page. [My Ad Center](https://support.google.com/My-Ad-Center-Help/answer/12155154?hl=en) · [What happens when personalized ads are off](https://support.google.com/My-Ad-Center-Help/answer/12155656?hl=en)

Google does not describe that setting as a switch for this Analytics IP change. It is a general ad preference.

Saying no to ad personalization in a cookie banner is a separate layer. The site owner sends that choice to Google with Consent Mode. The next section is those signals.

## What you can check

<GaIpChecks />

The exact date and an IP-only switch are not published, so this list stays with the controls that exist today.

### The Google Ads link

In Analytics, open Admin, then Product links, then Google Ads links, and see which accounts are connected. When you create a link, “Enable Personalized Advertising” is on by default. [Linking steps](https://support.google.com/analytics/answer/9379420?hl=en)

### Ads personalization by region

Open Admin, then Data collection and modification, then Data collection, then Advanced settings to allow for ads personalization. Turning a region off marks events from that location as not eligible for ads personalization. Google calls that NPA. The switch does not turn measurement off. Analytics reports keep running. It applies going forward, not to data you already collected. [Personalization settings](https://support.google.com/analytics/answer/9626162?hl=en)

### One Ads link at a time

The same guide: open Google Ads links, pick the account, turn “Enable Personalized Advertising” off, and click Save.

### Consent signals

For EEA traffic, Analytics expects \`ad_user_data\` as the measurement consent signal and \`ad_personalization\` as the personalization consent signal. You can review them per data stream under Admin, then Data collection and modification, then Consent settings. When \`ad_personalization\` is denied, personalized advertising and remarketing do not receive that data. [Consent settings](https://support.google.com/analytics/answer/14275483?hl=en) · [Consent mode reference](https://support.google.com/google-ads/answer/13802165?hl=en) · [EEA consent mode update](https://support.google.com/google-ads/answer/13695607?hl=en)

Google says that later in 2026, personalization control moves to the \`ad_personalization\` signal. The page does not say that signal stops the IP from being used for measurement. \`ad_user_data\` is the measurement consent. I am not calling either one an IP switch.

### Google signals, by region

You can turn Google signals off for a region. Do not treat that setting as the IP switch. From June 15, 2026, it stops being the main control for collecting Ads cookies and IDs. [Regional controls](https://support.google.com/analytics/answer/12017362?hl=en)

### The text on your site

The EU user consent policy asks for valid consent, where the law requires it, and a clear statement of who receives the data, for people in the EEA, the UK, and Switzerland. If your privacy text does not say that Analytics data can go to Ads, look at that with your legal team. I am not drawing a legal conclusion here. [The policy](https://www.google.com/about/company/user-consent-policy/)

## A short wrap-up

You currently have two sources, and they do not name the same date. The email says February 1, 2027. The public help page describes the direction and leaves the date for later. If you look after a linked Analytics property, open the link, the personalization switch, and the consent signals once this year. If Google publishes one line that says where to turn the IP off, that page will be clearer than this one.

## Sources

- [Updates to Google Analytics Data Controls](https://support.google.com/analytics/answer/17016975?hl=en)
- [EU, Switzerland, or UK-focused data and privacy](https://support.google.com/analytics/answer/12017362?hl=en)
- [Usage of IP address for non-EU, non-Switzerland, or non-UK users](https://support.google.com/analytics/answer/16871531?hl=en)
- [Connect Google Ads to Google Analytics](https://support.google.com/analytics/answer/9379420?hl=en)
- [[GA4] Product linking: Link Google Analytics 4 properties and Google Ads](https://support.google.com/google-ads/answer/7519537?hl=en)
- [Advanced settings to allow for ads personalization](https://support.google.com/analytics/answer/9626162?hl=en)
- [Verify and update consent settings](https://support.google.com/analytics/answer/14275483?hl=en)
- [Consent mode reference](https://support.google.com/google-ads/answer/13802165?hl=en)
- [Updates to consent mode for EEA traffic](https://support.google.com/google-ads/answer/13695607?hl=en)
- [EU user consent policy](https://www.google.com/about/company/user-consent-policy/)
- [Get started with My Ad Center](https://support.google.com/My-Ad-Center-Help/answer/12155154?hl=en)
- [How personalized ads work](https://support.google.com/My-Ad-Center-Help/answer/12155656?hl=en)
`,
};
