"use client";

import { useEffect, useSyncExternalStore } from "react";

const key = "ecem-sozluk-read";
const eventName = "sozluk-read";

function readSet() {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : []);
  } catch {
    return new Set<string>();
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(eventName, onStoreChange);
  return () => window.removeEventListener(eventName, onStoreChange);
}

export function MarkRead({ slug }: { slug: string }) {
  useEffect(() => {
    const set = readSet();
    set.add(slug);
    localStorage.setItem(key, JSON.stringify([...set]));
    window.dispatchEvent(new Event(eventName));
  }, [slug]);
  return null;
}

export function ReadMark({ slug }: { slug: string }) {
  const on = useSyncExternalStore(
    subscribe,
    () => readSet().has(slug),
    () => false,
  );
  if (!on) return null;
  return <span className="read-mark">opened</span>;
}
