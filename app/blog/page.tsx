import type { Metadata } from "next";
import RouteHeading from "@/components/studio/route-heading";
import BlogExplorer from "./blog-explorer";
import { blogCategories, blogPosts } from "@/data/blog-posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing on analytics, server-side tracking, tag management, and data engineering.",
};

export default function BlogPage() {
  return (
    <div className="site-shell route-page">
      <RouteHeading kind="blog" title="Blog">
        Notes on analytics engineering, server-side tracking, tag management,
        and the data pipelines behind them.
      </RouteHeading>
      <BlogExplorer posts={blogPosts} categories={blogCategories} />
    </div>
  );
}
