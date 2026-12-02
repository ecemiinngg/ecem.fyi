"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import GlossaryDiagram from "@/components/glossary-diagram";
import styles from "./ornekler.module.css";

type Item = {
  id: string;
  type: string;
  title: string;
  lesson: string;
  diagram?: string;
  image?: string;
  alt?: string;
};

const filters = ["tümü", "rapor", "tag", "consent", "şema", "sunucu", "reklam"];

export default function ExamplesGallery({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState("tümü");
  const visible = useMemo(
    () => (filter === "tümü" ? items : items.filter((item) => item.type === filter)),
    [filter, items],
  );

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Örnek türü">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
            {item}
          </button>
        ))}
      </div>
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
    </>
  );
}
