import manifest from "./cover-manifest.json";

export type CoverArt = {
  src: string;
  alt: string;
};

const blog = manifest.blog as Record<string, CoverArt>;
const project = manifest.project as Record<string, CoverArt>;
const caseStudy = manifest.caseStudy as Record<string, CoverArt>;
const external = manifest.external as Record<string, CoverArt>;

function required(group: Record<string, CoverArt>, key: string) {
  const cover = group[key];
  if (!cover) throw new Error(`Missing cover art for ${key}`);
  return cover;
}

export function blogCover(slug: string) {
  return blog[slug];
}

export function projectCover(slug: string) {
  return required(project, slug);
}

export function caseStudyCover(title: string) {
  return required(caseStudy, title);
}

export function externalFallbackCover(url: string) {
  return external[url];
}
