import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AnnotatedFigure from "@/components/annotated-figure";
import FollowBox from "@/components/follow-box";
import GlossaryDiagram from "@/components/glossary-diagram";
import { MarkRead } from "@/components/glossary-read";
import { glossary, glossaryBySlug } from "@/data/glossary";
import styles from "../glossary.module.css";

export function generateStaticParams() {
  return glossary.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = glossaryBySlug(slug);
  if (!entry) return {};
  return {
    title: entry.title,
    description: entry.sentences.join(" "),
    alternates: { canonical: `https://ecem.fyi/glossary/${entry.slug}` },
  };
}

export default async function GlossaryEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = glossary.findIndex((entry) => entry.slug === slug);
  const entry = glossary[index];
  if (!entry) notFound();
  const previous = glossary[index - 1];
  const next = glossary[index + 1];
  const related = glossary.filter((item) => item.group === entry.group && item.slug !== entry.slug).slice(0, 2);
  const step = index + 1;

  return (
    <article className={`site-shell route-page ${styles.entry}`}>
      <MarkRead slug={entry.slug} />
      <p className={styles.kicker}>
        Step {step} / {glossary.length}
        <span className={styles.pill} data-level={entry.level}>{entry.level}</span>
        <span>{entry.minutes} min</span>
      </p>
      <div className={styles.track} aria-hidden="true">
        <span style={{ width: `${(step / glossary.length) * 100}%` }} />
      </div>
      <div className={styles.sheet}>
        <h1 className="play-title">{entry.title}</h1>
        <AnnotatedFigure notes={entry.notes} caption={entry.hook}>
          <GlossaryDiagram name={entry.diagram} />
        </AnnotatedFigure>
        {entry.sentences.map((sentence) => (
          <p key={sentence}>{sentence}</p>
        ))}
        <p className={styles.sign}>— Ecem</p>
      </div>
      <nav className={styles.links} aria-label="More on this path">
        {previous ? <Link href={`/glossary/${previous.slug}`}>← {previous.title}</Link> : <span />}
        <Link href="/glossary">All steps</Link>
        {next ? <Link href={`/glossary/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
      <div className={styles.more}>
        <p>Keep going</p>
        {related.map((item) => (
          <Link key={item.slug} href={`/glossary/${item.slug}`}>{item.title}</Link>
        ))}
        {entry.relatedPost ? <Link href={entry.relatedPost.href}>{entry.relatedPost.label}</Link> : null}
      </div>
      <FollowBox />
    </article>
  );
}
