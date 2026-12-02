import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AnnotatedFigure from "@/components/annotated-figure";
import FollowBox from "@/components/follow-box";
import GlossaryDiagram from "@/components/glossary-diagram";
import { MarkRead } from "@/components/glossary-read";
import { glossary, glossaryBySlug } from "@/data/glossary";
import styles from "../sozluk.module.css";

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
    alternates: { canonical: `https://ecem.fyi/sozluk/${entry.slug}` },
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
  const step = index + 1;

  return (
    <article className={`site-shell route-page ${styles.entry}`}>
      <MarkRead slug={entry.slug} />
      <p className={styles.progressLabel}>
        Adım {step} / {glossary.length}
        <span className={styles.pill} data-level={entry.level}>{entry.level}</span>
        <span>{entry.minutes} dk</span>
      </p>
      <div className={styles.track} aria-hidden="true">
        <span style={{ width: `${(step / glossary.length) * 100}%` }} />
      </div>
      <h1>{entry.title}</h1>
      <AnnotatedFigure notes={entry.notes} caption={entry.sentences[0]}>
        <GlossaryDiagram name={entry.diagram} />
      </AnnotatedFigure>
      {entry.sentences.slice(1).map((sentence) => (
        <p key={sentence}>{sentence}</p>
      ))}
      <nav className={styles.pager} aria-label="Önceki ve sonraki madde">
        {previous ? (
          <Link href={`/sozluk/${previous.slug}`}>← {previous.title}</Link>
        ) : (
          <span />
        )}
        <Link href="/sozluk">Yol</Link>
        {next ? <Link href={`/sozluk/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
      <FollowBox />
    </article>
  );
}
