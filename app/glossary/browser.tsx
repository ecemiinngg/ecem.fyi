"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import GlossaryDiagram from "@/components/glossary-diagram";
import { ReadMark } from "@/components/glossary-read";
import { glossary, glossaryGroups, glossaryLevels, type GlossaryGroup, type GlossaryLevel } from "@/data/glossary";
import styles from "./glossary.module.css";

export default function GlossaryBrowser() {
  const [level, setLevel] = useState<GlossaryLevel | null>(null);
  const [group, setGroup] = useState<GlossaryGroup | null>(null);
  const visible = useMemo(
    () => glossary.filter((entry) => (!level || entry.level === level) && (!group || entry.group === group)),
    [level, group],
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.side} aria-label="Glossary filters">
        <p>Level</p>
        <div>
          <button type="button" aria-pressed={level === null} onClick={() => setLevel(null)}>All</button>
          {glossaryLevels.map((item) => (
            <button key={item} type="button" data-level={item} aria-pressed={level === item} onClick={() => setLevel(level === item ? null : item)}>
              {item}
            </button>
          ))}
        </div>
        <p>Topic</p>
        <div>
          {glossaryGroups.map((item) => (
            <button key={item} type="button" data-group={item} aria-pressed={group === item} onClick={() => setGroup(group === item ? null : item)}>
              {item}
            </button>
          ))}
        </div>
      </aside>
      <div>
        <header className={styles.intro}>
          <p className={styles.kicker}>Measurement path</p>
          <h1 className="play-title">Glossary</h1>
          <p>Short steps from zero to advanced. One idea, one drawing.</p>
        </header>
        <ul className={styles.grid}>
          {visible.map((entry) => {
            const number = glossary.findIndex((item) => item.slug === entry.slug) + 1;
            return (
              <li key={entry.slug}>
                <Link href={`/glossary/${entry.slug}`} className={styles.card}>
                  <span className={styles.cover} data-level={entry.level}>
                    <GlossaryDiagram name={entry.diagram} />
                  </span>
                  <span className={styles.body}>
                    <span className={styles.row}>
                      <span className={styles.pill} data-level={entry.level}>{entry.level}</span>
                      <span className={styles.time}>{entry.minutes} min</span>
                    </span>
                    <span className={styles.title}>{String(number).padStart(2, "0")} {entry.title}</span>
                    <span className={styles.hook}>{entry.hook}</span>
                    <ReadMark slug={entry.slug} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
