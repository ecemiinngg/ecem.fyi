"use client";

import { useMemo, useState } from "react";
import ExternalWritingList from "@/components/external-writing-list";
import TopicFilter from "@/components/topic-filter";
import type { ExternalPost } from "@/data/external-posts";
import { topicsForText, type TopicName } from "@/data/topic-groups";

export default function WritingExplorer({ posts }: { posts: ExternalPost[] }) {
  const [topic, setTopic] = useState<TopicName | null>(null);
  const filtered = useMemo(
    () =>
      topic
        ? posts.filter((post) => topicsForText(post.title, post.excerpt).includes(topic))
        : posts,
    [posts, topic],
  );

  return (
    <>
      <TopicFilter value={topic} onChange={setTopic} />
      <div className="mt-6">
        <ExternalWritingList posts={filtered} />
      </div>
    </>
  );
}
