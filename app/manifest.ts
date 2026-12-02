import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ecem Uğurlu",
    short_name: "ecem.fyi",
    description:
      "Portfolio and interactive server-side tracking sandbox — data, analytics, and tag management projects and writing.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F5F2",
    theme_color: "#98C3AF",
    icons: [
      { src: "/icons/eu-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/eu-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
