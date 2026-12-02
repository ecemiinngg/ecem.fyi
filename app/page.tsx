import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ExternalWritingList from "@/components/external-writing-list";
import ToolChips from "@/components/tool-chips";
import { blogPosts } from "@/data/blog-posts";
import { caseStudies } from "@/data/case-studies";
import { certifications } from "@/data/certifications";
import { earlierRoles, education, experience } from "@/data/experience";
import { homepageExternalPosts } from "@/data/external-posts";
import styles from "./home.module.css";

const capabilities = [
  {
    mark: "01",
    title: "GA4 & measurement",
    href: "/blog/ga4-ecommerce-datalayer-schema",
  },
  {
    mark: "02",
    title: "Server-side tagging",
    href: "/blog/server-side-gtm-first-party-data",
  },
  {
    mark: "03",
    title: "Consent",
    href: "/blog/consent-mode-v2-signal-loss",
  },
  {
    mark: "04",
    title: "Attribution",
    href: "/projects/attribution-tycoon",
  },
  {
    mark: "05",
    title: "Paid media & MMPs",
    href: "/blog/silent-sdk-death-appsflyer-bigquery",
  },
];

const coverLines = [
  {
    kicker: "Google Ads API v26",
    title: "Enhanced conversions, explained",
    href: "https://medium.com/@eceminngg/google-ads-api-v26-enhanced-conversions-changes-explained-66689ce070ff",
    tone: "blush",
  },
  {
    kicker: "GA4 Data Manager",
    title: "Duplicate conversion risk",
    href: "https://medium.com/@eceminngg/ga4-data-manager-setup-guide-duplicate-conversion-risks-2b96cd5520a2",
    tone: "paper",
  },
  {
    kicker: "GTM · October 2026",
    title: "What changed in your container",
    href: "https://medium.com/@eceminngg/google-tag-manager-october-2026-update-what-changed-and-how-to-check-your-gtm-container-eb6d170988d8",
    tone: "rose",
  },
  {
    kicker: "Safari 26–27",
    title: "Could your measurement setup break?",
    href: "https://usehardal.com/safari-2026-2027-could-your-measurement-setup-break-the-next-update",
    tone: "hot",
  },
] as const;

const moreLines = [
  {
    kicker: "Meta Custom Attribution",
    title: "Optimize to your own model",
    href: "https://medium.com/@eceminngg/optimizing-your-ads-according-to-your-own-model-with-meta-custom-attribution-f2e065f342e7",
    tone: "sage",
  },
  {
    kicker: "SKAdNetwork",
    title: "How it works, and its limits",
    href: "https://usehardal.com/skadnetwork-skan-guide",
    tone: "paper",
  },
  {
    kicker: "LLM search ads",
    title: "Measurement beyond last click",
    href: "https://usehardal.com/blog/llm-search-advertising-measurement-guide",
    tone: "blush",
  },
  {
    kicker: "Offline store sales",
    title: "How to send them to Meta",
    href: "https://usehardal.com/blog/send-offline-store-sales-to-meta-conversions-api",
    tone: "rose",
  },
] as const;

const contents = [
  { href: "#about", label: "About" },
  { href: "#practice", label: "What I do" },
  { href: "#studies", label: "Case studies" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#writing", label: "Writing" },
  { href: "#connect", label: "Connect" },
];

function CoverLink({
  kicker,
  title,
  href,
  tone,
}: {
  kicker: string;
  title: string;
  href: string;
  tone: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-tone={tone}>
      <span className={styles.lineKicker}>{kicker}</span>
      <span className={styles.lineTitle}>{title}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function Home() {
  const latestPosts = blogPosts.slice(0, 3);

  return (
    <div className={styles.home}>
      <section className={styles.cover} aria-labelledby="portfolio-title">
        <div className={`site-shell ${styles.coverCopy}`}>
          <div className={styles.mast}>
            <p className={styles.issueTag}>Issue No. 01 · Winter 2026</p>
            <p className={styles.barcode} aria-hidden="true">
              <span />
            </p>
          </div>
          <div className={styles.coverStage}>
            <div className={styles.titleBlock}>
              <p className={styles.numeral} aria-hidden="true">
                01
              </p>
              <h1 id="portfolio-title" lang="tr">
                <span>ECEM</span>
                <span>UĞURLU</span>
              </h1>
              <p className={styles.coverSub}>Measurement portfolio</p>
            </div>
            <ul className={styles.rail}>
              {coverLines.map((line) => (
                <li key={line.href} data-tone={line.tone}>
                  <CoverLink {...line} />
                </li>
              ))}
            </ul>
            <a
              className={styles.sticker}
              href="https://medium.com/@eceminngg/google-tag-gateway-dfc987ac7f1b"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Tag Gateway
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <ul className={styles.moreLines}>
            {moreLines.map((line) => (
              <li key={line.href} data-tone={line.tone}>
                <CoverLink {...line} />
              </li>
            ))}
          </ul>
          <a
            className={styles.banner}
            href="https://medium.com/@eceminngg/google-core-updates-how-to-measure-the-impact-in-search-console-and-ga4-38aae68057cf"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.lineKicker}>Google Core Updates</span>
            <span className={styles.lineTitle}>Measure the impact in GA4</span>
            <ArrowUpRight size={18} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <div className={styles.coverFoot}>
            <p>
              Product Marketing & Analytics Expert at{" "}
              <a href="https://usehardal.com" target="_blank" rel="noopener noreferrer">
                Hardal
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            <a href="#about" className={styles.coverJump}>
              Start reading <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id="about" className={styles.about} aria-labelledby="about-title">
        <div className="site-shell">
          <p className={styles.kicker}>01</p>
          <h2 id="about-title">about me</h2>
          <div className={styles.rule} />
          <div className={styles.aboutGrid}>
            <p className={styles.lede}>
              I work at the intersection of product and measurement. I build event
              schemas, implement consent-aware tracking, and use SQL to check
              whether reporting reflects what actually happened.
            </p>
            <div>
              <p>
                I’m in product at{" "}
                <a href="https://usehardal.com" target="_blank" rel="noopener noreferrer">
                  Hardal
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                , on data-driven marketing analytics: GA4, Google Tag Manager,
                server-side tagging, BigQuery, Meta and Google Ads, and mobile
                measurement with partners such as Adjust and AppsFlyer. I also
                write about platform changes and build interactive projects to
                test how measurement behaves in practice.
              </p>
              <p className={styles.signoff}>
                <strong>Ecem Uğurlu</strong>
                Product Marketing & Analytics Expert, Hardal
              </p>
            </div>
          </div>
          <p className={styles.indexNo} aria-hidden="true">01</p>
        </div>
      </section>

      <section id="practice" className={styles.practice} aria-labelledby="practice-title">
        <div className="site-shell">
          <h2 id="practice-title">what i can do</h2>
          <p className={styles.practiceLead}>
            Five parts of the practice. Each card opens a note or a project
            already on this site.
          </p>
          <div className={styles.cardGrid}>
            {capabilities.map((item) => (
              <Link key={item.href} href={item.href} className={styles.card}>
                <span className={styles.face}>
                  <span className={styles.mark} aria-hidden="true">{item.mark}</span>
                  <span className={styles.cardTitle}>{item.title}</span>
                  <span className={styles.cta}>View work</span>
                </span>
                <span className={styles.edgeRight} aria-hidden="true" />
                <span className={styles.edgeBottom} aria-hidden="true" />
                <span className={styles.edgeCorner} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <nav className={styles.toc} aria-label="Issue contents">
            {contents.map((item, index) => (
              <span key={item.href} className={styles.tocItem}>
                {index > 0 ? <span className={styles.tocDot} aria-hidden="true">·</span> : null}
                <a href={item.href}>{item.label}</a>
              </span>
            ))}
          </nav>
        </div>
      </section>

      <section id="studies" className={styles.studies} aria-labelledby="studies-title">
        <div className="site-shell">
          <p className={styles.kicker}>From the roles</p>
          <h2 id="studies-title">case studies</h2>
          <p className={styles.practiceLead}>
            Three slices of the work, taken from the role descriptions.
          </p>
          <div className={styles.studyGrid}>
            {caseStudies.map((study) => (
              <article key={study.title} className={styles.study}>
                <p className={styles.metaLine}>{study.org} · {study.dates}</p>
                <h3>{study.title}</h3>
                <p>{study.summary}</p>
                {study.related ? (
                  <Link href={study.related.href}>
                    {study.related.label} <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className={`${styles.band} ${styles.bandPink}`} aria-labelledby="skills-title">
        <div className="site-shell">
          <h2 id="skills-title" className={styles.script}>
            skills <span className={styles.amp}>&amp;</span> certifications
          </h2>
          <ToolChips className={styles.chipList} />
          <h3 className={styles.subhead}>Certifications</h3>
          <ul className={styles.certList}>
            {certifications.map((item) => (
              <li key={item.title}>
                <strong lang={/[^\u0000-\u007F]/.test(item.title) ? "tr" : undefined}>{item.title}</strong>
                <span className={styles.metaLine}>
                  {item.issuer}{item.date ? ` · ${item.date}` : ""}
                </span>
                {item.verifyUrl ? (
                  <a href={item.verifyUrl} target="_blank" rel="noopener noreferrer">
                    Verify <ArrowUpRight size={14} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="experience" className={`${styles.band} ${styles.bandSage}`} aria-labelledby="experience-title">
        <div className="site-shell">
          <h2 id="experience-title" className={styles.experienceHead}>Work experience</h2>
          <ol className={styles.timeline}>
            {experience.map((job) => (
              <li key={job.org} className={styles.roleCard}>
                <p className={styles.company}>
                  {job.href ? (
                    <a href={job.href} target="_blank" rel="noopener noreferrer">
                      {job.org}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : job.org}
                  {job.location ? ` · ${job.location}` : ""}
                </p>
                <ul className={styles.roleLines}>
                  {job.roles.map((role) => (
                    <li key={role.title}>
                      <strong>{role.title}</strong>
                      <span className={styles.metaLine}> · {role.dates}</span>
                      {role.summary ? <p>{role.summary}</p> : null}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <h3 className={styles.subhead}>Earlier</h3>
          <ul className={styles.earlier}>
            {earlierRoles.map((role) => (
              <li key={`${role.org}-${role.title}`}>
                <strong>{role.org}</strong> — {role.title}
                <span className={styles.metaLine}> · {role.dates}</span>
              </li>
            ))}
          </ul>
          <h3 className={styles.subhead}>Education</h3>
          <ul className={styles.schoolList}>
            {education.map((school) => (
              <li key={school.credential}>
                <strong>{school.school}</strong>
                <p>{school.credential}</p>
                <span className={styles.metaLine}>{school.dates}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="writing" className={`${styles.paper} ${styles.writing}`} aria-labelledby="writing-title">
        <div className="site-shell">
          <div className={styles.writingHead}>
            <h2 id="writing-title">writing</h2>
            <Link href="/blog">All articles <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className={styles.articles}>
            {latestPosts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} lang={post.language} className={styles.article}>
                  <span className={styles.articleMeta}>
                    <span>{post.category}</span>
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </time>
                  </span>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.elsewhere}>
            <div className={styles.writingHead}>
              <h3 className={styles.subhead}>Elsewhere</h3>
              <Link href="/writing">All external writing <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <ExternalWritingList posts={homepageExternalPosts} className="ext-list" />
          </div>
          <div className={styles.also}>
            <span>Also on the desk</span>
            <Link href="/sandbox">DataLayer Sandbox</Link>
            <Link href="/projects">Projects</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
