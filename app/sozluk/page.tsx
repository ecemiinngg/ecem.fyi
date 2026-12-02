import type { Metadata } from "next";
import Link from "next/link";
import FollowBox from "@/components/follow-box";
import { ReadMark } from "@/components/glossary-read";
import { glossary, glossaryLevels } from "@/data/glossary";
import styles from "./sozluk.module.css";

export const metadata: Metadata = {
  title: "Sözlük",
  description: "Ölçümü sıfırdan ileriye, kısa adımlarla anlatan bir yol: veri, tag, GA4, consent ve server-side.",
};

export default function GlossaryIndex() {
  return (
    <div className={`site-shell route-page ${styles.page}`}>
      <header className={styles.intro}>
        <p className={styles.kicker}>Ölçüm yolu</p>
        <h1>Sözlük</h1>
        <p>
          Sıfırdan ileriye, kısa adımlar. Her maddede bir iki cümle ve bir şema var.
          Sayı yok; kavram var.
        </p>
      </header>
      {glossaryLevels.map((level) => (
        <section key={level} aria-labelledby={`level-${level}`} className={styles.level}>
          <h2 id={`level-${level}`}>
            <span className={styles.pill} data-level={level}>{level}</span>
          </h2>
          <ol className={styles.path}>
            {glossary.filter((entry) => entry.level === level).map((entry) => {
              const number = glossary.findIndex((item) => item.slug === entry.slug) + 1;
              return (
                <li key={entry.slug}>
                  <Link href={`/sozluk/${entry.slug}`} className={styles.card}>
                    <span className={styles.num}>{String(number).padStart(2, "0")}</span>
                    <span>
                      <span className={styles.cardTitle}>{entry.title}</span>
                      <span className={styles.cardLine}>{entry.sentences[0]}</span>
                    </span>
                    <span className={styles.meta}>
                      <ReadMark slug={entry.slug} />
                      {entry.minutes} dk
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <FollowBox />
    </div>
  );
}
