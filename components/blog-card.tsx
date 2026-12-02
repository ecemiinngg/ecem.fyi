import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BlogPost } from "@/data/blog-posts";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.slug}`} lang={post.language} className="group block h-full">
      <Card className="flex h-full flex-col gap-4 overflow-hidden">
        {post.image ? (
          <Image
            src={post.image}
            alt={post.imageAlt ?? post.title}
            width={1200}
            height={630}
            className="-mx-6 -mt-6 h-auto w-[calc(100%+3rem)] max-w-none"
          />
        ) : null}
        <div className="flex items-center justify-between">
          <Badge>{post.category}</Badge>
          <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </div>
        <h3 className="font-display text-2xl leading-snug text-foreground">
          {post.title}
        </h3>
        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {post.excerpt}
        </p>
        <div className="flex items-center gap-3 text-xs text-muted">
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
          <span>·</span>
          <span className="read-pill">{post.readTime} read</span>
        </div>
      </Card>
    </Link>
  );
}
