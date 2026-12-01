"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import HeroFallback from "@/components/hero/hero-fallback";
import styles from "@/app/home.module.css";

const RoomCanvas = dynamic(() => import("@/components/hero/room-canvas"), {
  ssr: false,
  loading: () => null,
});

type Connection = { saveData?: boolean };

function wantsStillScene() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = window.matchMedia("(max-width: 767px)").matches;
  const saveData = (navigator as Navigator & { connection?: Connection }).connection?.saveData;
  return reduce || narrow || Boolean(saveData);
}

/** Sage hero stage. The 3D room mounts only on a capable desktop. */
export default function CoverScene() {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => {
      const next = !wantsStillScene();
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
  }, []);

  return (
    <div className={styles.stage}>
      <div className={styles.fallback}>
        <HeroFallback />
      </div>
      {live ? (
        <div className={ready ? styles.sceneOn : styles.sceneOff}>
          <RoomCanvas onReady={() => setReady(true)} />
        </div>
      ) : null}
    </div>
  );
}
