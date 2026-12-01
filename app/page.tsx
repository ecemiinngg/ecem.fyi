import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import CoverScene from "@/components/hero/cover-scene";
import Placeholder from "@/components/editorial/placeholder";
import { blogPosts } from "@/data/blog-posts";
import { getSplineSceneUrl } from "@/lib/spline-scene";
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

const skills = [
  "GA4",
  "Google Tag Manager",
  "Server-side tagging",
  "Consent Mode",
  "BigQuery",
  "SQL",
  "Looker Studio",
  "Google Ads",
  "Meta Ads",
  "Adjust",
  "AppsFlyer",
  "Cloud Run",
];

const contents = [
  { href: "#about", label: "About" },
  { href: "#practice", label: "What I do" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#writing", label: "Writing" },
  { href: "#connect", label: "Connect" },
];

export default function Home() {
  const latestPosts = blogPosts.slice(0, 3);

  return (
    <div className={styles.home}>
      <section className={`${styles.cover} on-dark`} aria-labelledby="portfolio-title">
        <CoverScene scene={getSplineSceneUrl()} />
        <div className={`site-shell ${styles.coverCopy}`}>
          <div className={styles.mast}>
            <p>Issue no. 01</p>
            <p>Winter 2026</p>
          </div>
          <div className={styles.titleBlock}>
            <h1 id="portfolio-title" lang="tr">
              <span>Ecem</span>
              <span>Bircan</span>
            </h1>
            <p className={styles.coverSub}>Uğurlu · Measurement portfolio</p>
          </div>
          <div className={styles.coverFoot}>
            <p>
              Product at{" "}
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

      <section id="about" className={`${styles.paper} ${styles.about}`} aria-labelledby="about-title">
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
                <strong>Ecem Bircan Uğurlu</strong>
                Product, Hardal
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

      <section id="skills" className={`${styles.band} on-dark`} aria-labelledby="skills-title">
        <div className="site-shell">
          <h2 id="skills-title" className={styles.script}>
            skills <span className={styles.amp}>&amp;</span> certifications
          </h2>
          <ul className={styles.chipList} aria-label="Tools">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
          <Placeholder label="Placeholder — certifications">
            Add courses, certificates, or credentials that should be listed here.
          </Placeholder>
        </div>
      </section>

      <section id="experience" className={`${styles.band} on-dark`} aria-labelledby="experience-title">
        <div className="site-shell">
          <h2 id="experience-title" className={styles.experienceHead}>Work experience</h2>
          <article className={styles.role}>
            <div>
              <h3>Product</h3>
              <p className={styles.company}>
                <a href="https://usehardal.com" target="_blank" rel="noopener noreferrer">
                  Hardal
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <div>
              <p>
                Product work on data-driven marketing analytics and measurement:
                the tagging, consent, and reporting path behind the numbers.
              </p>
              <div className={styles.stack}>
                <Placeholder label="Placeholder — dates">
                  Add the start date, and anything else that should sit beside this role.
                </Placeholder>
                <Placeholder label="Placeholder — earlier roles">
                  Add previous employers, titles, and dates.
                </Placeholder>
              </div>
            </div>
          </article>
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
