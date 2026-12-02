import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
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
