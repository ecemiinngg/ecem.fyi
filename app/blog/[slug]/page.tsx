import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SqlEditor from "@/components/blog/sql-editor";
import TaskCheckbox from "@/components/blog/task-checkbox";
import { GtmArchitecture, GtmBenchmark } from "@/components/blog/gtm-visuals";
import { blogPosts } from "@/data/blog-posts";

/** A ```sql fence arrives as <pre><code class="language-sql">. Route those to
 *  the interactive editor and leave every other fence as a plain block. */
function preRenderer(props: React.ComponentProps<"pre">) {
  const child = props.children as React.ReactElement<{
    className?: string;
    children?: React.ReactNode;
  }> | undefined;
  const lang = child?.props?.className ?? "";
  const source = child?.props?.children;

  if (lang.includes("language-sql") && typeof source === "string") {
    return <SqlEditor code={source} />;
  }
  return (
    <pre
      className="mb-6 overflow-x-auto rounded-xl border border-border bg-background-alt p-4 font-mono text-sm [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-foreground"
      {...props}
    />
  );
}

function headingId(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

const mdxComponents = {
  GtmArchitecture,
  GtmBenchmark,
  h2: (props: React.ComponentProps<"h2">) => (
    <h2 id={typeof props.children === "string" ? headingId(props.children) : undefined} className="mt-10 mb-4 scroll-mt-24 text-xl font-semibold text-foreground" {...props} />
  ),
  h3: (props: React.ComponentProps<"h3">) => (
    <h3 className="mt-8 mb-3 text-lg font-semibold text-foreground" {...props} />
  ),
  p: (props: React.ComponentProps<"p">) => (
    <p className="mb-4 leading-relaxed text-muted" {...props} />
  ),
  // A GFM task list carries `contains-task-list`; those rows lead with a
  // checkbox, so they shouldn't also get a bullet.
  ul: ({ className, ...props }: React.ComponentProps<"ul">) => {
    const isTaskList = (className ?? "").includes("contains-task-list");
    return (
      <ul
        className={`mb-4 space-y-2 text-muted ${
          isTaskList ? "list-none pl-1" : "list-disc pl-6"
        }`}
        {...props}
      />
    );
  },
  ol: (props: React.ComponentProps<"ol">) => (
    <ol className="mb-4 list-decimal space-y-2 pl-6 text-muted" {...props} />
  ),
  li: (props: React.ComponentProps<"li">) => (
    <li className="leading-relaxed" {...props} />
  ),
  strong: (props: React.ComponentProps<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  a: (props: React.ComponentProps<"a">) => (
    <a className="text-accent underline underline-offset-4 hover:text-accent-2" {...props} />
  ),
  code: (props: React.ComponentProps<"code">) => (
    <code
      className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-accent-3"
      {...props}
    />
  ),
  pre: preRenderer,
  // GFM emits a disabled checkbox for `- [ ]`; swap in a tickable one.
  input: TaskCheckbox,

  // GFM tables. Wrapped so a wide table scrolls on its own instead of
  // pushing the article into a horizontal scroll.
  table: (props: React.ComponentProps<"table">) => (
    <div className="mb-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: React.ComponentProps<"thead">) => (
    <thead className="bg-background-alt/60" {...props} />
  ),
  th: (props: React.ComponentProps<"th">) => (
    <th
      className="whitespace-nowrap border-b border-border px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent"
      {...props}
    />
  ),
  td: (props: React.ComponentProps<"td">) => (
    <td
      className="border-b border-border/50 px-4 py-3 align-top leading-relaxed text-muted"
      {...props}
    />
  ),
  tr: (props: React.ComponentProps<"tr">) => (
    <tr className="transition-colors hover:bg-white/[0.03]" {...props} />
  ),
};

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return {};
  const url = `https://ecem.fyi/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      siteName: "ecem.fyi",
      publishedTime: post.date,
      authors: ["Ecem Bircan"],
      ...(post.image ? { images: [{ url: `https://ecem.fyi${post.image}`, width: 1200, height: 630, alt: post.title }] } : {}),
    },
    twitter: {
      card: post.image ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      ...(post.image ? { images: [`https://ecem.fyi${post.image}`] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  const headings = post.tableOfContents
    ? [...post.content.matchAll(/^## (.+)$/gm)].map((match) => match[1])
    : [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Person", name: "Ecem Bircan", url: "https://ecem.fyi" },
    mainEntityOfPage: `https://ecem.fyi/blog/${post.slug}`,
    ...(post.language ? { inLanguage: post.language } : {}),
    ...(post.image ? { image: `https://ecem.fyi${post.image}` } : {}),
  };

  return (
    <article lang={post.language} className="site-detail route-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link
        href="/blog"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to blog
      </Link>
      <header className="detail-header detail-header-blog mb-10">
        <Badge className="mb-4 border-accent/30 text-accent">{post.category}</Badge>
        <h1 className="mb-4 font-display text-4xl leading-tight sm:text-5xl">
          {post.title}
        </h1>
        <div className="flex items-center gap-3 text-sm text-muted">
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </time>
          <span>·</span>
          <span>{post.readTime} read</span>
        </div>
      </header>
      <div className="detail-content">
        {headings.length > 0 && (
          <nav aria-label="Table of contents" className="pixel-panel mb-10 p-5 sm:p-6">
            <p className="section-label mb-4">In this guide</p>
            <ol className="grid gap-3 text-sm sm:grid-cols-2">
              {headings.map((heading, index) => (
                <li key={heading}>
                  <a href={`#${headingId(heading)}`} className="flex gap-3 leading-relaxed text-muted transition-colors hover:text-accent">
                    <span aria-hidden="true" className="font-mono text-accent-3">{String(index + 1).padStart(2, "0")}</span>
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="article-content text-base">
          <MDXRemote
            source={post.content}
            components={mdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </div>
      </div>
    </article>
  );
}
