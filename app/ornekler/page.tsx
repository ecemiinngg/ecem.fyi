import type { Metadata } from "next";
import ExamplesGallery from "./gallery";
import FollowBox from "@/components/follow-box";
import { blogPosts } from "@/data/blog-posts";
import { glossary } from "@/data/glossary";

export const metadata: Metadata = {
  title: "Örnekler",
  description: "Sözlük şemaları ve yazı kapaklarından kısa ölçüm örnekleri.",
};

const typeByDiagram: Record<string, string> = {
  ga4: "rapor",
  bigquery: "rapor",
  models: "rapor",
  gtm: "tag",
  tag: "tag",
  datalayer: "şema",
  event: "şema",
  consent: "consent",
  cookie: "consent",
  signal: "consent",
  server: "sunucu",
  sgtm: "sunucu",
  capi: "reklam",
  utm: "reklam",
  marketing: "reklam",
};

const coverLessons: Record<string, string> = {
  "ga4-data-manager-setup-duplicate-conversions": "Aynı veri yolu iki yerde açılırsa dönüşüm iki kez sayılabilir.",
  "consent-mode-v2-signal-loss": "İzin yokken tag susmaz; daha az şey taşır.",
  "optimized-gtm-without-gtag-js-server-side": "Tarayıcıdaki tag sadeleşse de sunucu kabı ayrı bir katmandır.",
  "google-tag-manager-october-2026-update": "Konteynerde tag, trigger ve variable birlikte durur.",
};

export default function ExamplesPage() {
  const fromGlossary = glossary
    .filter((entry) => typeByDiagram[entry.diagram])
    .map((entry) => ({
      id: entry.slug,
      type: typeByDiagram[entry.diagram],
      title: entry.title,
      lesson: entry.sentences[0],
      diagram: entry.diagram,
    }));

  const fromPosts = blogPosts
    .filter((post) => coverLessons[post.slug] && post.image)
    .map((post) => ({
      id: post.slug,
      type: post.slug.includes("consent") ? "consent" : post.slug.includes("gtm") || post.slug.includes("tag-manager") ? "tag" : "rapor",
      title: post.title,
      lesson: coverLessons[post.slug],
      image: post.image as string,
      alt: post.imageAlt ?? post.title,
    }));

  return (
    <div className="site-shell route-page">
      <header className="route-heading">
        <p className="section-label">Swipe file</p>
        <h1>Örnekler</h1>
        <p>Sözlükteki şemalar ve yazı kapakları. Altındaki cümle, o şeklin dersi.</p>
      </header>
      <ExamplesGallery items={[...fromGlossary, ...fromPosts]} />
      <FollowBox />
    </div>
  );
}
