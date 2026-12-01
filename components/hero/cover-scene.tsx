"use client";

import { useEffect, useState } from "react";
import HeroPoster from "@/components/hero/hero-poster";
import SplineScene from "@/components/hero/spline-scene";
import styles from "@/app/home.module.css";

type Connection = { saveData?: boolean };

function wantsStillPoster() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = window.matchMedia("(max-width: 767px)").matches;
  const saveData = (navigator as Navigator & { connection?: Connection }).connection?.saveData;
  return reduce || narrow || Boolean(saveData);
}

/** Dark hero stage. Spline mounts only when a scene URL is allowed to play. */
export default function CoverScene({ scene }: { scene: string }) {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!scene) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => {
      const next = !wantsStillPoster();
      setLive(next);
      if (!next) setReady(false);
    };

    update();
    reduce.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      reduce.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, [scene]);

  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.poster}>
        <HeroPoster />
      </div>
      {live && scene ? (
        <div className={ready ? styles.sceneOn : styles.sceneOff}>
          <SplineScene scene={scene} onLoad={() => setReady(true)} />
        </div>
      ) : null}
      <div className={styles.scrim} />
    </div>
  );
}
