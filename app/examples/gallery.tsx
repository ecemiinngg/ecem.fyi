"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import GlossaryDiagram from "@/components/glossary-diagram";
import styles from "./examples.module.css";

type Item = {
  id: string;
  type: string;
  title: string;
  lesson: string;
  diagram?: string;
  image?: string;
  alt?: string;
};

const filters = ["all", "report", "tag", "consent", "schema", "server", "ads"];

export default function ExamplesGallery({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState("all");
  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.type === filter)),
    [filter, items],
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.side} aria-label="Example type">
        <p>Type</p>
        <div>
          {filters.map((item) => (
            <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      </aside>
      <div>
        <header className={styles.intro}>
          <p>Swipe file</p>
          <h1 className="play-title">Examples</h1>
          <p>Diagrams from the glossary, plus a few real post covers. The line under each one is the lesson.</p>
        </header>
        <ul className={styles.grid}>
          {visible.map((item) => (
            <li key={item.id}>
              <figure>
                {item.image ? (
                  <Image src={item.image} alt={item.alt ?? item.title} width={1200} height={630} />
                ) : (
                  <GlossaryDiagram name={item.diagram ?? "record"} />
                )}
                <figcaption>
                  <span>{item.type}</span>
                  <strong>{item.title}</strong>
                  <p>{item.lesson}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
