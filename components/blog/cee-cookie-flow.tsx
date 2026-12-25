import styles from "./cee-cookie-flow.module.css";

const steps = [
  {
    n: "1",
    tone: styles.visit1,
    title: "Visit 1 · Purchase / Lead",
    body: "A visitor triggers an event that already includes customer parameters.",
    chips: ["em", "ph", "fn / ln", "external_id"],
  },
  {
    n: "2",
    tone: styles.hash,
    title: "SHA-256 hash → cee cookie (90d)",
    body: "Meta hashes those existing parameters with SHA-256 and stores them in a browser cookie named cee. The cookie expires 90 days after its last update.",
    chips: ["SHA-256", "cee", "90 days"],
  },
  {
    n: "3",
    tone: styles.visit2,
    title: "Visit 2 · ViewContent / AddToCart",
    body: "The same visitor returns in the same browser and fires an upper-funnel event without contact details. The stored cee parameters are appended automatically.",
    chips: ["same browser", "cee appended"],
  },
  {
    n: "4",
    tone: styles.result,
    title: "Result · Meta CAPI matching",
    body: "Upper-funnel events carry more matching input. That can help Event Match Quality, conversion reporting, custom audiences, and optimization.",
    chips: ["EMQ", "reporting", "audiences", "optimization"],
  },
] as const;

const boundaries = [
  "Same browser only",
  "Not a 90-day attribution window",
  "Off by default",
  "Not available to EU businesses",
];

export function CeeCookieFlow() {
  return (
    <figure className={styles.figure}>
      <p className={styles.label}>cee cookie flow</p>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step.n} className={`${styles.step} ${step.tone}`}>
            <span className={styles.num} aria-hidden="true">
              {step.n}
            </span>
            <div>
              <p className={styles.title}>{step.title}</p>
              <p className={styles.body}>{step.body}</p>
              <ul className={styles.chips}>
                {step.chips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.boundary} aria-label="Boundaries of the cee cookie setting">
        {boundaries.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <figcaption className={styles.caption}>
        The setting reuses hashed customer parameters already sent on an earlier event. It does not collect new information, follow a person across browsers, or change Meta&apos;s attribution window.
      </figcaption>
    </figure>
  );
}
