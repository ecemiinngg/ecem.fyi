"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Box, FlaskConical, FolderOpen, RotateCcw, RotateCw } from "lucide-react";
import type { Hotspot, mountWorkspace, StudioView } from "./workspace-renderer";
import styles from "./workspace-tour.module.css";

const destinations = [
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "blog", label: "Blog", icon: BookOpen },
  { id: "sandbox", label: "Sandbox", icon: FlaskConical },
] as const;

type Workspace = ReturnType<typeof mountWorkspace>;

export default function WorkspaceTour() {
  const layer = useRef<HTMLDivElement>(null);
  const markers = useRef<Record<Hotspot, HTMLAnchorElement | null>>({
    projects: null,
    blog: null,
    sandbox: null,
  });
  const workspace = useRef<Workspace | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [view, setView] = useState<StudioView>("overview");

  useEffect(() => {
    const target = layer.current;
    if (!target) return;
    let active = true;

    function unavailable() {
      workspace.current?.dispose();
      workspace.current = null;
      if (active) setStatus("unavailable");
    }

    void import("./workspace-renderer").then(({ mountWorkspace }) => {
      if (!active) return;
      workspace.current = mountWorkspace(target, {
        markers: markers.current,
        onReady: () => setStatus("ready"),
        onUnavailable: unavailable,
      });
    }).catch(unavailable);

    return () => {
      active = false;
      workspace.current?.dispose();
      workspace.current = null;
    };
  }, []);

  function select(next: StudioView) {
    workspace.current?.select(next);
    setView(next);
  }

  return (
    <section className={styles.tour} aria-label="Interactive 3D studio">
      <div className={styles.stage} data-studio-status={status}>
        <div className={styles.stageHeader}>
          <span className={styles.stageLabel}><Box size={15} aria-hidden="true" /> Studio view</span>
          <span className={styles.stageHint}>
            {status === "ready" ? "Drag to rotate" : "Studio preview"}
          </span>
        </div>
        <div ref={layer} className={styles.canvas} />
        {destinations.map(({ id, label }) => (
          <Link
            href={`/${id}`}
            key={id}
            ref={(element) => { markers.current[id] = element; }}
            className={styles.hotspot}
            hidden={status !== "ready"}
            aria-label={`Open ${label}`}
          >
            <span className={styles.hotspotDot} aria-hidden="true" />
            {label}
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        ))}
        {status === "ready" && (
          <div className={styles.rotation} aria-label="Rotate the studio">
            <button type="button" onClick={() => workspace.current?.rotate(-0.22)} aria-label="Rotate left"><RotateCcw size={16} aria-hidden="true" /></button>
            <button type="button" onClick={() => workspace.current?.rotate(0.22)} aria-label="Rotate right"><RotateCw size={16} aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <div className={styles.controls}>
        <div className={styles.views} aria-label="Camera views">
          {status === "ready" && (
            <button className={styles.view} type="button" aria-pressed={view === "overview"} onClick={() => select("overview")}>
              <Box size={15} aria-hidden="true" /> Overview
            </button>
          )}
          {destinations.map(({ id, label, icon: Icon }) => (
            status === "ready" ? (
              <button className={styles.view} key={id} type="button" aria-pressed={view === id} onClick={() => select(id)}>
                <Icon size={15} aria-hidden="true" /> {label}
              </button>
            ) : (
              <Link className={styles.view} key={id} href={`/${id}`}>
                <Icon size={15} aria-hidden="true" /> {label}
              </Link>
            )
          ))}
        </div>
        {view !== "overview" && status === "ready" && (
          <Link className={styles.destination} href={`/${view}`}>
            Open {view} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
