import type { BlogPost } from "./blog-posts";

const faq = [
  {
    question: "What is Simmer's Google Tag Manager Skill Test?",
    answer:
      "It is a 99-question test by Simo Ahava on teamsimmer.com. It covers the GTM interface, tags, triggers, the dataLayer, custom templates, server-side tagging, app containers, and AMP, and it gives a score out of 99 with Beginner, Intermediate, and Advanced breakdowns.",
  },
  {
    question: "What did the AI agent score with zero context?",
    answer:
      "85 out of 99 (85.86%): 90.91% on Beginner, 84.85% on Intermediate, and 81.82% on Advanced.",
  },
  {
    question: "What did it score with the GTM & Measurement skill?",
    answer:
      "98 out of 99 on the first skill-assisted run, then 99 out of 99 (100%) after one correction to the skill, with 100% in every category.",
  },
  {
    question: "Does the skill contain the quiz questions or answers?",
    answer:
      "No. It is a reference on GTM mechanics and a consent and privacy audit guide. It was written from Google's documentation and public articles, and it contains no quiz questions and no answer key.",
  },
  {
    question: "Where is the skill published?",
    answer:
      "On GitHub at https://github.com/ecemiinngg/gtm-measurement-skill under the MIT license.",
  },
];

export const gtmSkillTestBenchmarkPost: BlogPost = {
  slug: "benchmarking-ai-on-simo-ahavas-gtm-skill-test",
  title: "Benchmarking AI on Simo Ahava's GTM Skill Test: From 85/99 to 99/99",
  excerpt:
    "An AI agent scored 85/99 on Simmer's 99-question Google Tag Manager Skill Test with zero context. With an open-source GTM & Measurement skill built around GTM mechanics and consent guardrails, it reached 99/99.",
  category: "Tag Management",
  date: "2026-12-21",
  readTime: "8 min",
  language: "en",
  tableOfContents: true,
  faq,
  content: `
How much does an AI agent really know about Google Tag Manager? And how much does that change when it is given a well-written skill instead of nothing?

I ran a small, controlled experiment to find out. I put an AI agent through [Simo Ahava's Google Tag Manager Skill Test](https://www.teamsimmer.com/google-tag-manager-skill-test/) twice: first with zero context, then with an open-source GTM & Measurement skill that I built from scratch. The score went from **85/99 (85.86%)** to **99/99 (100%)**.

This post covers the setup, where the zero-context run went wrong, what I watched for while testing, and how the skill compares with what Simo's test measures.

## The experiment

The Skill Test has 99 questions and a one-hour limit. It mixes single-choice, multiple-choice, and fill-in-the-blank questions, and it reports a score out of 99 plus Beginner, Intermediate, and Advanced breakdowns.

The plan had two stages:

1. **Zero-context baseline.** The agent answered all 99 questions from its own knowledge only, with no web search and no documentation.
2. **Skill-assisted run.** I built a GTM & Measurement skill from official Google documentation and public GTM articles, gave it to the agent as context, and ran the test again.

| Run | Score | Beginner | Intermediate | Advanced |
| --- | --- | --- | --- | --- |
| Zero context | 85/99 (85.86%) | 90.91% | 84.85% | 81.82% |
| With the skill, iteration 1 | 98/99 (98.99%) | 100% | 100% | 96.97% |
| With the skill, iteration 2 | 99/99 (100%) | 100% | 100% | 100% |

![Results screen of the zero-context run: 85 of 99 questions answered correctly, 85.86%](/images/blog/gtm-skill-test-zero-context-result.png)

*Zero-context baseline: 85/99.*

![Results screen of the skill-assisted run: 99 of 99 questions answered correctly, 100%](/images/blog/gtm-skill-test-skill-result.png)

*Skill-assisted run, second iteration: 99/99.*

## Where zero context fell short

The zero-context run missed 14 questions: 7 single-choice, 6 multiple-choice, and 1 fill-in-the-blank. I am not reproducing the questions here. Grouped by theme, the misses look like this:

| Theme | Misses | Why models tend to stumble |
| --- | --- | --- |
| \`dataLayer\` internals | 4 | General JavaScript intuition misleads. GTM caps the \`dataLayer\` array at 300 entries, merges arrays in its data model by index, returns a boolean from \`dataLayer.push()\` once it has loaded, and accepts command arrays as well as objects and functions. |
| Triggers, template APIs, and multi-select nuances | 4 | Multiple-choice questions punish partial knowledge. It is easy to over-select plausible options or miss one that belongs, for example which listener triggers can be limited to certain pages, or which element types custom template APIs can inject. |
| GTM API, 360, and container lifecycle | 3 | These need precise knowledge of platform boundaries: which features are GTM 360 only, what the REST API exposes, and what a new container creates automatically. |
| Built-in variables and scheduling | 2 | Two similarly named built-in variables can behave the same way, and the time zone of the tag firing schedule is easy to guess wrong. |
| Community trivia | 1 | One fill-in-the-blank depends on a phrase from the GTM interface, not on a technical rule. |

Six of the 14 misses were multiple-choice questions. That matches what I see in practice: models often know the main rule but not its edges.

## How I tested

A benchmark is only useful if the setup is honest, so these are the details I paid attention to:

- **Every question was parsed.** I extracted all 99 questions with their IDs, types, and options. The fill-in-the-blank sentences sit outside the question title in the page structure, so the parser had to read that block too.
- **Question and option order are shuffled on every load.** The automation matched questions by their internal question ID and options by their stored option value, then checked that the option text matched. There were no mismatches.
- **Scoring is done on the server.** The score comes from the official results screen, not from my own grading.
- **One question per page.** Each question must be answered before moving on, and on the last question the "Next" button is relabelled "Finish Quiz".
- **Fresh browser sessions.** Each run started in a clean browser so previous attempts could not affect it. A cookie banner appeared and was accepted.
- **No answer-key contamination.** The results page can show which questions were right or wrong, but not the correct answers. The skill was written from documentation, and it contains no quiz questions and no answer key.

## Building the skill

The skill has two parts.

**GTM platform mechanics.** A reference on how GTM actually behaves: the \`dataLayer\` and GTM's data model, triggers and built-in variables, custom templates and sandboxed APIs, the container lifecycle, the GTM API, and GTM 360 features.

**Consent and measurement guardrails.** This is the part I care about most in real projects. Knowing GTM is one thing. Knowing whether a measurement setup respects the user's choice is another. The skill asks four questions of any analytics integration:

- **Does the tool really respect consent?** It covers Consent Mode v2 signals (\`ad_storage\`, \`analytics_storage\`, \`ad_user_data\`, \`ad_personalization\`), the Consent Initialization trigger, and the difference between built-in consent checks on Google tags and additional consent checks that third-party and Custom HTML tags need.
- **Is zero personal data collected without consent?** When consent is not granted, \`user_id\` and any user-identifying data must never be collected or sent. The skill lists where to check: Preview mode, network payloads, cookies and browser storage, and server-side outgoing requests.
- **Does \`session_id\` stay constant for the whole session?** It should not reset across page views, single-page app route changes, consent updates in the middle of a session, or server-side forwarding.
- **After consent, is the user recognised correctly?** Once consent is granted, \`user_id\` can be collected, and a returning user should be recognised in later sessions without breaking privacy rules.

The skill is open source: [github.com/ecemiinngg/gtm-measurement-skill](https://github.com/ecemiinngg/gtm-measurement-skill).

## Two iterations to 99/99

The first skill-assisted run scored 98/99. The one miss was the time zone used by the custom tag firing schedule. The skill had stated a rule I had not verified. I checked how the setting works, corrected the underlying explanation in the skill, and ran the test again. The second run scored 99/99.

That correction matters more than the point. When a skill is wrong, the fix should be to correct the principle with a source, not to memorise an answer.

## Simo's GTM Skill Test vs. my GTM & Measurement skill

Simo's test, and much of his blog, goes deep into GTM platform mechanics: the \`dataLayer\` and data model, triggers, custom templates, server-side tagging, permissions, the API, and GTM 360. It is a precise test of how well you know the platform.

My skill keeps that platform knowledge and adds a layer the test does not measure: real-world privacy and measurement governance. That means checking whether analytics tools truly respect consent, collecting zero \`user_id\` or personal data when consent is denied, keeping \`session_id\` constant throughout a session, and collecting \`user_id\` and recognising returning users only after consent is granted.

I see them as complementary. Passing the test shows platform mastery. The consent, session, and identity guardrails address compliance and data quality in production.

## Takeaways

- Zero context got 85/99. That is strong, but the misses were concentrated in implementation details and multi-select questions.
- A principled skill, written from documentation rather than answers, took the score to 99/99 in two iterations.
- For measurement work, the more important question is not only "does the tag fire?" but "does it fire in line with consent, and does it keep identity and session data consistent?"
`,
};
