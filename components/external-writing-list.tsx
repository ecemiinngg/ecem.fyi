import { ArrowUpRight } from "lucide-react";
import { externalPosts, formatPostDate, languageLabel, type ExternalPost } from "@/data/external-posts";

export default function ExternalWritingList({
  posts = externalPosts,
  className = "ext-list",
}: {
  posts?: ExternalPost[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {posts.map((post) => (
        <li key={post.canonical_url}>
          <a href={post.canonical_url} target="_blank" rel="noopener noreferrer" lang={post.language === "tr" ? "tr" : undefined}>
            <span className="ext-meta">
              <span>{post.source}</span>
              <span>{languageLabel(post.language)}</span>
              <time dateTime={post.publish_date}>{formatPostDate(post.publish_date)}</time>
            </span>
            <span className="ext-title">{post.title}</span>
            <span className="ext-excerpt">{post.excerpt}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
