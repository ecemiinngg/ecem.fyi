import raw from "./external-posts.json";

export type ExternalSource = "Medium" | "Hardal";
export type ExternalLanguage = "en" | "tr" | "tr/en";

export type ExternalPost = {
  source: ExternalSource;
  title: string;
  publish_date: string;
  canonical_url: string;
  byline: string;
  excerpt: string;
  language: ExternalLanguage;
  cover_image_url: string | null;
  updated_date?: string;
  coauthors?: string[];
};

const posts = raw.posts as ExternalPost[];

export const externalPosts: ExternalPost[] = [...posts].sort((a, b) =>
  b.publish_date.localeCompare(a.publish_date),
);

export const homepageExternalPosts = externalPosts.slice(0, 9);

export function languageLabel(language: ExternalLanguage) {
  if (language === "tr") return "TR";
  if (language === "tr/en") return "TR/EN";
  return "EN";
}

export function formatPostDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
