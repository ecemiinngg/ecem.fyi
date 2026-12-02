import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Globe, Mail } from "lucide-react";
import { siMedium } from "simple-icons";
import ExternalWritingList from "@/components/external-writing-list";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import ToolChips from "@/components/tool-chips";
import { caseStudyCover, externalFallbackCover, projectCover } from "@/data/covers";
import { caseStudies } from "@/data/case-studies";
import { certifications } from "@/data/certifications";
import { earlierRoles, education, experience } from "@/data/experience";
import { externalPosts, type ExternalPost } from "@/data/external-posts";
import { projects } from "@/data/projects";
import styles from "./home.module.css";

const profiles = [
  { href: "https://github.com/ecemiinngg", label: "GitHub" },
  { href: "https://www.linkedin.com/in/ecembircan", label: "LinkedIn" },
  { href: "https://medium.com/@eceminngg", label: "Medium" },
  { href: "https://ecem.fyi", label: "Website" },
] as const;

type WorkCard = {
  key: string;
  href: string;
  title: string;
  description: string;
  tags: string[];
  kind: string;
  image?: string | null;
  alt: string;
  external?: boolean;
  lang?: string;
};

const tagRules: [RegExp, string][] = [
  [/GA4|Google Analytics/i, "GA4"],
  [/Tag Manager|\bGTM\b/i, "GTM"],
  [/BigQuery/i, "BigQuery"],
  [/\bSQL\b/i, "SQL"],
  [/Meta CAPI|Conversions API|\bCAPI\b/i, "Meta CAPI"],
  [/SKAdNetwork|\bSKAN\b/i, "SKAN"],
  [/Safari|\bITP\b/i, "Safari"],
  [/Consent/i, "Consent"],
  [/ChatGPT|\bLLM\b|AI Mode/i, "LLM"],
  [/Adjust/i, "Adjust"],
  [/Firebase/i, "Firebase"],
  [/AppsFlyer/i, "AppsFlyer"],
  [/TikTok/i, "TikTok"],
  [/Looker/i, "Looker Studio"],
  [/\bSDK\b/i, "SDK"],
  [/\biOS\b/i, "iOS"],
  [/Android/i, "Android"],
];

function tagsFrom(text: string, fallback: string) {
  const found: string[] = [];
  for (const [pattern, label] of tagRules) {
    if (pattern.test(text) && !found.includes(label)) found.push(label);
  }
  return (found.length ? found : [fallback]).slice(0, 4);
}

function writingTags(post: ExternalPost) {
  return tagsFrom(`${post.title} ${post.excerpt}`, post.source);
}

const cards: WorkCard[] = [
  ...caseStudies.map((study) => {
    const cover = caseStudyCover(study.title);
    return {
      key: study.title,
      href: study.related?.href ?? "#experience",
      title: study.title,
      description: study.summary,
      tags: tagsFrom(`${study.title} ${study.summary}`, study.org),
      kind: "Case study",
      image: cover.src,
      alt: cover.alt,
    };
  }),
  ...projects.map((project) => {
    const cover = projectCover(project.slug);
    return {
      key: project.slug,
      href: `/projects/${project.slug}`,
      title: project.title,
      description: project.summary,
      tags: project.stack.slice(0, 4),
      kind: "Project",
      image: cover.src,
      alt: cover.alt,
    };
  }),
  ...externalPosts.slice(0, 6).map((post) => {
    const fallback = externalFallbackCover(post.canonical_url);
    return {
      key: post.canonical_url,
      href: post.canonical_url,
      title: post.title,
      description: post.excerpt,
      tags: writingTags(post),
      kind: post.source,
      image: post.cover_image_url ?? fallback?.src,
      alt: post.cover_image_url
        ? `Cover image for “${post.title}” on ${post.source}`
        : fallback?.alt ?? post.title,
      external: true,
      lang: post.language === "tr" ? "tr" : undefined,
    };
  }),
];

function ProfileIcon({ label }: { label: (typeof profiles)[number]["label"] }) {
  if (label === "GitHub") return <GithubIcon className={styles.profileSvg} aria-hidden="true" />;
  if (label === "LinkedIn") return <LinkedinIcon className={styles.profileSvg} aria-hidden="true" />;
  if (label === "Medium") {
    return (
      <svg viewBox="0 0 24 24" className={styles.profileSvg} aria-hidden="true">
        <path d={siMedium.path} fill="currentColor" />
      </svg>
    );
  }
  return <Globe className={styles.profileSvg} aria-hidden="true" />;
}

function CardCover({ card }: { card: WorkCard }) {
  if (!card.image) return null;
  return (
    <Image
      src={card.image}
      alt={card.alt}
      width={1200}
      height={630}
      className={styles.thumbImg}
    />
  );
}

function CardBody({ card }: { card: WorkCard }) {
  return (
    <>
      <span className={styles.thumb}>
        <CardCover card={card} />
      </span>
      <span className={styles.cardBody}>
        <span className={styles.kind}>{card.kind}</span>
        <span className={styles.cardTitle} lang={card.lang}>{card.title}</span>
        <span className={styles.tags}>
          {card.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </span>
        <span className={styles.cardText}>{card.description}</span>
      </span>
    </>
  );
}

export default function Home() {
  return (
    <div className={styles.home}>
      <div className={styles.strip}>
        <div className={`site-shell ${styles.stripInner}`}>
          <p>Measurement portfolio</p>
          <p>Issue No. 01 · Winter 2026</p>
        </div>
      </div>

      <div className={`site-shell ${styles.layout}`}>
        <aside className={styles.sidebar}>
          <div className={styles.profile}>
            {/* TODO(Ecem): replace the eu monogram with a real photo. */}
            <span className={styles.avatar} aria-hidden="true" />
            <h1 lang="tr">Ecem Uğurlu</h1>
            <p className={styles.role}>
              Product Marketing & Analytics Expert at{" "}
              <a href="https://usehardal.com" target="_blank" rel="noopener noreferrer">
                Hardal
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            <p className={styles.place}>Based in İstanbul, Türkiye</p>
            <div className={styles.profiles}>
              {profiles.map((profile) => (
                <a key={profile.label} href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={`${profile.label} (opens in a new tab)`}>
                  <ProfileIcon label={profile.label} />
                </a>
              ))}
            </div>
            <a className={styles.email} href="mailto:eceminngg@usehardal.com">
              <Mail size={15} aria-hidden="true" />
              email me
            </a>
          </div>

          <section className={styles.sideBlock} aria-labelledby="about-title">
            <h2 id="about-title">About</h2>
            <p>
              I work at the intersection of product and measurement. I build event
              schemas, implement consent-aware tracking, and use SQL to check
              whether reporting reflects what actually happened.
            </p>
            <p>
              I’m in product at Hardal, on data-driven marketing analytics: GA4,
              Google Tag Manager, server-side tagging, BigQuery, Meta and Google
              Ads, and mobile measurement with partners such as Adjust and
              AppsFlyer. I also write about platform changes and build interactive
              projects to test how measurement behaves in practice.
            </p>
          </section>

          <section className={styles.sideBlock} aria-labelledby="skills-title">
            <h2 id="skills-title">Skills</h2>
            <ToolChips className={styles.chips} />
          </section>

          <section className={styles.sideBlock} aria-labelledby="cert-summary-title">
            <h2 id="cert-summary-title">Certifications</h2>
            <ul className={styles.miniList}>
              {certifications.slice(0, 4).map((item) => (
                <li key={item.title}>
                  <strong lang={/[^\u0000-\u007F]/.test(item.title) ? "tr" : undefined}>{item.title}</strong>
                  <span>{item.issuer}{item.date ? ` · ${item.date}` : ""}</span>
                </li>
              ))}
            </ul>
            <a href="#certifications">All certifications</a>
          </section>

          <section className={styles.sideBlock} aria-labelledby="experience-summary-title">
            <h2 id="experience-summary-title">Experience</h2>
            <ul className={styles.miniList}>
              {experience.map((job) => (
                <li key={job.org}>
                  <strong>{job.org}</strong>
                  <span>{job.roles[0].title}</span>
                  <span>{job.roles[0].dates}</span>
                </li>
              ))}
            </ul>
            <a href="#experience">Full experience</a>
          </section>
        </aside>

        <section className={styles.projects} aria-labelledby="projects-title">
          <h2 id="projects-title">Projects</h2>
          <ul className={styles.grid}>
            {cards.map((card) => (
              <li key={card.key}>
                {card.external ? (
                  <a href={card.href} target="_blank" rel="noopener noreferrer" className={styles.work}>
                    <CardBody card={card} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href={card.href} className={styles.work}>
                    <CardBody card={card} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={`site-shell ${styles.below}`}>
        <section id="experience" className={styles.panel} aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <ol className={styles.jobs}>
            {experience.map((job) => (
              <li key={job.org}>
                <p className={styles.company}>
                  {job.href ? (
                    <a href={job.href} target="_blank" rel="noopener noreferrer">
                      {job.org}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    job.org
                  )}
                  {job.location ? <span> · {job.location}</span> : null}
                </p>
                <ul>
                  {job.roles.map((role) => (
                    <li key={role.title}>
                      <strong>{role.title}</strong>
                      <span className={styles.meta}> · {role.dates}</span>
                      {role.summary ? <p>{role.summary}</p> : null}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <h3>Earlier</h3>
          <ul className={styles.plain}>
            {earlierRoles.map((role) => (
              <li key={`${role.org}-${role.title}`}>
                <strong>{role.org}</strong> — {role.title}
                <span className={styles.meta}> · {role.dates}</span>
              </li>
            ))}
          </ul>
          <h3>Education</h3>
          <ul className={styles.plain}>
            {education.map((school) => (
              <li key={school.credential}>
                <strong>{school.school}</strong>
                <p>{school.credential}</p>
                <span className={styles.meta}>{school.dates}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="certifications" className={styles.panel} aria-labelledby="certifications-title">
          <h2 id="certifications-title">Certifications</h2>
          <ul className={styles.certs}>
            {certifications.map((item) => (
              <li key={item.title}>
                <strong lang={/[^\u0000-\u007F]/.test(item.title) ? "tr" : undefined}>{item.title}</strong>
                <span className={styles.meta}>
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
        </section>

        <section id="writing" className={styles.panel} aria-labelledby="writing-title">
          <div className={styles.panelHead}>
            <h2 id="writing-title">Elsewhere</h2>
            <Link href="/writing">
              All external writing <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ExternalWritingList posts={externalPosts} className="ext-list" />
          <p className={styles.also}>
            On this site: <Link href="/blog">Blog</Link>
            <Link href="/sandbox">DataLayer Sandbox</Link>
            <Link href="/projects">Projects</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
