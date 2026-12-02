import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blog-posts";
import { glossary } from "@/data/glossary";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://ecem.fyi";

  return [
    ...["", "/blog", "/projects", "/sandbox", "/glossary", "/examples", "/writing"].map((path) => ({
      url: `${baseUrl}${path}`,
    })),
    ...glossary.map((entry) => ({
      url: `${baseUrl}/glossary/${entry.slug}`,
    })),
    ...blogPosts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.date,
    })),
    ...projects.map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
    })),
  ];
}
