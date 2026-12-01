import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChartNoAxesCombined, Network, Newspaper, Terminal } from "lucide-react";
import { blogPosts } from "@/data/blog-posts";
import { projects } from "@/data/projects";
import styles from "./portfolio.module.css";

const topics = [
  { id: "measurement", title: "Measurement infrastructure", icon: Network, description: "Tracking, consent, and data pipelines" },
  { id: "attribution", title: "Marketing attribution", icon: ChartNoAxesCombined, description: "What earns credit for a conversion" },
  { id: "writing", title: "Analytics writing", icon: Newspaper, description: "Guides, research, and platform updates" },
  { id: "lab", title: "Interactive lab", icon: Terminal, description: "Hands-on analytics and experiments" },
];

const caseStudies = [
  {
    id: "measurement",
    slug: "server-side-tracking-migration",
    title: "Measurement infrastructure",
    metrics: [
      { value: "40M", label: "events per month migrated" },
      { value: "~38%", label: "less client-side tag JavaScript" },
    ],
    related: ["consent-mode-v2-rollout", "pipeline-observability-dashboard"],
    caseClass: styles.infrastructure,
  },
  {
    id: "attribution",
    slug: "ga4-bigquery-attribution-model",
    title: "Marketing attribution",
    metrics: [
      { value: "90%", label: "reduction in query costs" },
      { value: "~15%", label: "of paid budget reallocated" },
    ],
    related: ["attribution-tycoon"],
    caseClass: styles.attribution,
  },
];

export default function Home() {
  const latestPosts = blogPosts.slice(0, 3);

  return (
    <div className={styles.portfolio}>
      <section className={styles.cover} aria-labelledby="portfolio-title">
        <div className={`site-shell ${styles.coverLayout}`}>
          <div className={styles.coverCopy}>
            <p className={styles.kicker}>Data &amp; analytics engineer</p>
            <h1 id="portfolio-title">Ecem<br />Bircan<span>.</span></h1>
            <p className={styles.coverLead}>I build the measurement behind ecommerce.</p>
            <p className={styles.coverDescription}>From server-side tracking and consent to the attribution models that explain where conversions come from.</p>
            <a href="#contents" className={styles.button}>Explore the portfolio <ArrowDown size={18} aria-hidden="true" /></a>
          </div>
          <div className={styles.coverArt}>
            <Image src="/images/portfolio/measurement-still-life.webp" alt="Layered acrylic sheets etched with data plots on a dark worktable" fill sizes="(max-width: 760px) 92vw, 47vw" preload />
          </div>
        </div>
      </section>

      <section id="about" className={styles.about} aria-labelledby="about-title">
        <div className={`site-shell ${styles.aboutLayout}`}>
          <h2 id="about-title">About me.</h2>
          <div className={styles.aboutCopy}>
            <p>I work at the intersection of data engineering and marketing. I build event schemas, implement consent-aware tracking, and use SQL to check whether reporting reflects what actually happened.</p>
            <p>I also write about platform changes and build interactive projects to test how measurement behaves in practice.</p>
            <div className={styles.tools}>
              <p className={styles.kicker}>Tools I work with</p>
              <ul aria-label="Tools I work with">
                {["GA4", "Google Tag Manager", "BigQuery", "SQL", "Cloud Run", "Looker Studio"].map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="contents" className={`site-shell ${styles.section} ${styles.contents}`} aria-labelledby="contents-title">
        <div className={styles.sectionHead}>
          <h2 id="contents-title">Portfolio contents</h2>
          <p>Case studies and practical notes on collecting, interpreting, and testing marketing data.</p>
        </div>
        <nav aria-label="Portfolio contents">
          <ul className={styles.topicGrid}>
            {topics.map(({ id, title, description, icon: Icon }) => (
              <li key={id}>
                <a href={`#${id}`} className={styles.topic}>
                  <span className={styles.topicIcons}><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><ArrowDown size={18} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <div className={styles.caseStudies}>
        {caseStudies.map(({ id, slug, title, metrics, related, caseClass }) => {
          const project = projects.find((item) => item.slug === slug);
          if (!project) return null;

          return (
            <section id={id} key={id} className={`${styles.caseSection} ${caseClass}`} aria-labelledby={`${id}-title`}>
              <div className={`site-shell ${styles.caseLayout}`}>
                <div className={styles.caseCopy}>
                  <p className={styles.kicker}>Case study · {project.year}</p>
                  <h2 id={`${id}-title`}>{title}</h2>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <Link href={`/projects/${slug}`} className={styles.textLink}>Read the case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  <ul className={styles.related} aria-label="Related projects">
                    {projects.filter((item) => related.includes(item.slug)).map((item) => (
                      <li key={item.slug}><Link href={`/projects/${item.slug}`}>{item.title} <ArrowUpRight size={14} aria-hidden="true" /></Link></li>
                    ))}
                  </ul>
                </div>
                <div className={styles.caseVisual}>
                  <p className={styles.kicker}>Project outcomes</p>
                  <dl className={styles.metrics}>
                    {metrics.map(({ value, label }) => (
                      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                  <ul className={styles.caseTools} aria-label="Project tools">
                    {project.stack.slice(0, 4).map((tool) => <li key={tool}>{tool}</li>)}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section id="writing" className={`site-shell ${styles.section} ${styles.writing}`} aria-labelledby="writing-title">
        <div className={styles.sectionHead}>
          <h2 id="writing-title">Analytics writing</h2>
          <Link href="/blog" className={styles.textLink}>All articles <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className={styles.articles}>
          {latestPosts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} lang={post.language} className={styles.article}>
                <span className={styles.articleMeta}><span>{post.category}</span><span>{post.readTime} read</span></span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <ArrowUpRight size={21} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="lab" className={styles.lab} aria-labelledby="lab-title">
        <div className={`site-shell ${styles.caseLayout}`}>
          <div className={styles.caseCopy}>
            <h2 id="lab-title">Interactive lab</h2>
            <h3>DataLayer Sandbox</h3>
            <p>Add an item, check out, and read the events that an ecommerce site would send to GA4 in a live DataLayer debugger.</p>
            <Link href="/sandbox" className={styles.button}>Open the sandbox <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link href="/projects" className={styles.labProjects}>Browse all projects <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className={styles.sandboxImage}>
            <Image src="/images/portfolio/sandbox.webp" alt="DataLayer Sandbox store and its event debugger" width={1100} height={730} sizes="(max-width: 760px) 92vw, 53vw" />
          </div>
        </div>
      </section>
    </div>
  );
}
