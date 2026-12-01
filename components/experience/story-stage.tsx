"use client";

import { useEffect, useRef } from "react";
import type { mountStory } from "./story-renderer";
import styles from "./story.module.css";

const chapterNames = ["intro", "work", "writing", "lab"];

export default function StoryStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const story = stage?.parentElement;
    if (!stage || !canvas || !story) return;
    const stageElement = stage;
    const chapters = Array.from(story.querySelectorAll<HTMLElement>("[data-story-chapter]"));
    const backgrounds = Array.from(stage.querySelectorAll<HTMLElement>("[data-backdrop]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: ReturnType<typeof mountStory> | null = null;
    let mounted = true;
    let updateFrame = 0;

    function update() {
      updateFrame = 0;
      if (!renderer || chapters.length < 2) return;
      const stageHeight = stageElement.clientHeight;
      const offset = parseFloat(getComputedStyle(stageElement).top) || 0;
      const midpoint = offset + stageHeight / 2;
      const centers = chapters.map((chapter) => {
        const rect = chapter.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const right = centers.findIndex((y) => y > midpoint);
      let progress = centers.length - 1;
      if (right === 0) progress = 0;
      if (right > 0) {
        const left = right - 1;
        progress = left + (midpoint - centers[left]) / (centers[right] - centers[left]);
      }
      const selected = Math.round(progress);
      stageElement.dataset.chapter = chapterNames[selected];
      renderer.setProgress(reducedMotion.matches ? selected : progress);

      backgrounds.forEach((background, index) => {
        const weight = index === Math.floor(progress) ? 1 : index === Math.ceil(progress) ? progress % 1 : 0;
        background.style.opacity = String(reducedMotion.matches ? Number(index === selected) : weight);
      });
    }

    function schedule() {
      if (!updateFrame) updateFrame = window.requestAnimationFrame(update);
    }

    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      renderer?.movePointer((event.clientX / window.innerWidth - 0.5) * 2, (0.5 - event.clientY / window.innerHeight) * 2);
    }

    function resetPointer() { renderer?.movePointer(0, 0); }

    function unavailable() {
      if (!mounted) return;
      renderer?.dispose();
      renderer = null;
      stageElement.dataset.scene = "poster";
    }

    void import("./story-renderer").then(({ mountStory: mount }) => {
      if (!mounted) return;
      renderer = mount(canvas, () => { stageElement.dataset.scene = "ready"; }, unavailable);
      update();
    }).catch(unavailable);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    story.addEventListener("pointermove", onPointer, { passive: true });
    story.addEventListener("pointerleave", resetPointer);
    reducedMotion.addEventListener("change", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(story);

    return () => {
      mounted = false;
      observer.disconnect();
      window.cancelAnimationFrame(updateFrame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      story.removeEventListener("pointermove", onPointer);
      story.removeEventListener("pointerleave", resetPointer);
      reducedMotion.removeEventListener("change", schedule);
      renderer?.dispose();
    };
  }, []);

  return (
    <div className={styles.stage} data-scene="poster" data-chapter="intro" ref={stageRef} aria-hidden="true">
      {chapterNames.map((name) => <div key={name} className={styles.backdrop} data-backdrop={name} />)}
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  );
}
