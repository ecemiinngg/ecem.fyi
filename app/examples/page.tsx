import type { Metadata } from "next";
import FollowBox from "@/components/follow-box";
import ExamplesGallery from "./gallery";
import { blogPosts } from "@/data/blog-posts";
import { glossary } from "@/data/glossary";

export const metadata: Metadata = {
  title: "Examples",
  description: "Short measurement examples from the glossary diagrams and post covers.",
};

const typeByDiagram: Record<string, string> = {
  ga4: "report",
  bigquery: "report",
  models: "report",
  gtm: "tag",
  tag: "tag",
  datalayer: "schema",
  event: "schema",
  consent: "consent",
  cookie: "consent",
  signal: "consent",
  server: "server",
  sgtm: "server",
  capi: "ads",
  utm: "ads",
  marketing: "ads",
};

const coverLessons: Record<string, string> = {
  "ga4-data-manager-setup-duplicate-conversions": "The same path opened in two places can count a conversion twice.",
  "consent-mode-v2-signal-loss": "Without permission, the tag sends less. It does not always stay silent.",
  "optimized-gtm-without-gtag-js-server-side": "A lighter browser tag does not replace the server container.",
  "google-tag-manager-october-2026-update": "A container holds the tag, the trigger, and the variable together.",
};

export default function ExamplesPage() {
  const fromGlossary = glossary
    .filter((entry) => typeByDiagram[entry.diagram])
    .map((entry) => ({
      id: entry.slug,
      type: typeByDiagram[entry.diagram],
      title: entry.title,
      lesson: entry.hook,
      diagram: entry.diagram,
    }));

  const fromPosts = blogPosts
    .filter((post) => coverLessons[post.slug] && post.image)
    .map((post) => ({
      id: post.slug,
      type: post.slug.includes("consent") ? "consent" : post.slug.includes("gtm") || post.slug.includes("tag-manager") ? "tag" : "report",
      title: post.title,
      lesson: coverLessons[post.slug],
      image: post.image as string,
      alt: post.imageAlt ?? post.title,
    }));

  return (
    <div className="site-shell route-page">
      <ExamplesGallery items={[...fromGlossary, ...fromPosts]} />
      <FollowBox />
    </div>
  );
}
