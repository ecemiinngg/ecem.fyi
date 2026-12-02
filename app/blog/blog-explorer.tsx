"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import BlogCard from "@/components/blog-card";
import FadeIn from "@/components/fade-in";
import TopicFilter from "@/components/topic-filter";
import type { BlogPost } from "@/data/blog-posts";
import type { TopicName } from "@/data/topic-groups";

export default function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<TopicName | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTopic = !topic || (post.topics ?? []).includes(topic);
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q);
      return matchesTopic && matchesQuery;
    });
  }, [posts, query, topic]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4">
        <TopicFilter value={topic} onChange={setTopic} />
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search posts..."
            aria-label="Search posts"
            className="retro-input w-full py-2.5 pl-9 pr-4 text-sm outline-none placeholder:text-muted focus:border-accent"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-muted">No posts match this filter.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post, index) => (
            <FadeIn key={post.slug} delay={Math.min(index * 0.06, 0.3)}>
              <BlogCard post={post} />
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
