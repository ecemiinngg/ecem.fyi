"use client";

import dynamic from "next/dynamic";
import type { SplineProps } from "@splinetool/react-spline";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => null,
});

/**
 * Client-only Spline canvas. The runtime stays out of the server render and
 * out of the initial bundle until this component actually mounts.
 */
export default function SplineScene({
  scene,
  onLoad,
}: Pick<SplineProps, "scene" | "onLoad">) {
  return (
    <Spline
      scene={scene}
      onLoad={onLoad}
      renderOnDemand
      htmlContentMode="sandbox"
      style={{ width: "100%", height: "100%" }}
    />
  );
}
