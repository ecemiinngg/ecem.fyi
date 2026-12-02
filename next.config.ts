import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    return [
      { source: "/sozluk", destination: "/glossary", permanent: true },
      { source: "/sozluk/:slug", destination: "/glossary/:slug", permanent: true },
      { source: "/ornekler", destination: "/examples", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "imge.usehardal.com" },
      { protocol: "https", hostname: "usehardal.com" },
      { protocol: "https", hostname: "cdn-images-1.medium.com" },
    ],
  },
};

export default nextConfig;
