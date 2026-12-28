import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SqlEditor from "@/components/blog/sql-editor";
import TaskCheckbox from "@/components/blog/task-checkbox";
import { GtmArchitecture, GtmBenchmark } from "@/components/blog/gtm-visuals";
import { GaIpBeforeAfter, GaIpChecks } from "@/components/blog/ga-ip-diagrams";
import { CeeCookieFlow } from "@/components/blog/cee-cookie-flow";
import { IpAddressFormatCompare } from "@/components/blog/ip-address-format-compare";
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
      className="mb-6 overflow-x-auto border border-highlight/70 bg-[#e7f6ef] p-4 font-mono text-sm text-ink-soft [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-ink-soft"
      {...props}
    />
  );
}

function headingId(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

function mdxComponents(guideSlabs: boolean) {
  let section = 0;
  return {
  GtmArchitecture,
  GtmBenchmark,
  GaIpBeforeAfter,
  GaIpChecks,
  CeeCookieFlow,
  IpAddressFormatCompare,
  h2: (props: React.ComponentProps<"h2">) => {
    const id = typeof props.children === "string" ? headingId(props.children) : undefined;
    if (!guideSlabs) {
      return <h2 id={id} className="mb-4 scroll-mt-24" {...props} />;
    }
    section += 1;
    const tone = section % 2 === 0 ? "mint" : "pink";
    return (
      <h2 id={id} className={`guide-slab guide-slab-${tone} mb-4 scroll-mt-24`}>
        <span className="guide-slab-num">{String(section).padStart(2, "0")}</span>
        <span>{props.children}</span>
      </h2>
    );
  },
  h3: (props: React.ComponentProps<"h3">) => (
    <h3 className="mb-3" {...props} />
  ),
  p: (props: React.ComponentProps<"p">) => (
    <p className="mb-4" {...props} />
  ),
  // A GFM task list carries `contains-task-list`; those rows lead with a
  // checkbox, so they shouldn't also get a bullet.
  ul: ({ className, ...props }: React.ComponentProps<"ul">) => {
    const isTaskList = (className ?? "").includes("contains-task-list");
    return (
      <ul
        className={`mb-4 space-y-2 ${
          isTaskList ? "list-none pl-1" : "list-disc pl-6"
        }`}
        {...props}
      />
    );
  },
  ol: (props: React.ComponentProps<"ol">) => (
    <ol className="mb-4 list-decimal space-y-2 pl-6" {...props} />
  ),
  li: (props: React.ComponentProps<"li">) => (
    <li className="leading-relaxed" {...props} />
  ),
  strong: (props: React.ComponentProps<"strong">) => (
    <strong className="font-semibold text-ink" {...props} />
  ),
  a: (props: React.ComponentProps<"a">) => (
    <a {...props} />
  ),
  code: (props: React.ComponentProps<"code">) => (
    <code className="px-1.5 py-0.5" {...props} />
  ),
  pre: preRenderer,
  // GFM emits a disabled checkbox for `- [ ]`; swap in a tickable one.
  input: TaskCheckbox,

  // GFM tables. Wrapped so a wide table scrolls on its own instead of
  // pushing the article into a horizontal scroll.
  table: (props: React.ComponentProps<"table">) => (
    <div className="mb-6 overflow-x-auto border border-line bg-surface">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: React.ComponentProps<"thead">) => (
    <thead className="bg-wash/40" {...props} />
  ),
  th: (props: React.ComponentProps<"th">) => (
    <th
      className="whitespace-nowrap border-b border-line px-4 py-3 font-sans text-[11px] font-semibold uppercase tracking-wider text-ink"
      {...props}
    />
  ),
  td: (props: React.ComponentProps<"td">) => (
    <td
      className="border-b border-line px-4 py-3 align-top leading-relaxed text-ink-soft"
      {...props}
    />
  ),
  tr: (props: React.ComponentProps<"tr">) => (
    <tr className="transition-colors hover:bg-blush/30" {...props} />
  ),
  };
}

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
      authors: ["Ecem Uğurlu"],
      ...(post.image ? { images: [{ url: `https://ecem.fyi${post.image}`, width: 1200, height: 630, alt: post.imageAlt ?? post.title }] } : {}),
    },
    twitter: {
      card: post.image ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      ...(post.image
        ? { images: [{ url: `https://ecem.fyi${post.image}`, alt: post.imageAlt ?? post.title }] }
        : {}),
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
  const pageUrl = `https://ecem.fyi/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Person", name: "Ecem Uğurlu", url: "https://ecem.fyi" },
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    ...(post.language ? { inLanguage: post.language } : {}),
    ...(post.image ? { image: `https://ecem.fyi${post.image}` } : {}),
  };
  const faqLd = post.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;
  const tocHeadings = [...headings, ...(post.faq?.length ? ["Common questions"] : [])];

  return (
    <article lang={post.language} className="site-detail route-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {faqLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      ) : null}
      <Link
        href="/blog"
        className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink underline decoration-highlight underline-offset-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to blog
      </Link>
      <header className="detail-header mb-10">
        <Badge className="mb-4">{post.category}</Badge>
        <h1 className="mb-4 text-4xl sm:text-5xl">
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
      {post.image ? (
        <Image
          src={post.image}
          alt={post.imageAlt ?? post.title}
          width={1200}
          height={630}
          priority
          className="mb-10 h-auto w-full rounded-2xl border border-line"
        />
      ) : null}
      <div className="detail-content">
        {tocHeadings.length > 0 && (
          <nav aria-label="Table of contents" className="pixel-panel mb-10 p-5 sm:p-6">
            <p className="section-label mb-4" lang="en">In this guide</p>
            <ol className="grid gap-3 font-serif text-sm italic sm:grid-cols-2">
              {tocHeadings.map((heading, index) => (
                <li key={heading}>
                  <a href={`#${headingId(heading)}`} className="flex gap-3 leading-relaxed text-ink-soft underline-offset-4 hover:underline">
                    <span aria-hidden="true" className="font-sans text-xs not-italic tracking-wider text-muted">{String(index + 1).padStart(2, "0")}</span>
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
            components={mdxComponents(Boolean(post.tableOfContents))}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
          {post.faq?.length ? (
            <section aria-labelledby={headingId("Common questions")}>
              <h2 id={headingId("Common questions")} className={`guide-slab guide-slab-${(headings.length + 1) % 2 === 0 ? "mint" : "pink"} mb-4 scroll-mt-24`}>
                <span className="guide-slab-num">{String(headings.length + 1).padStart(2, "0")}</span>
                <span>Common questions</span>
              </h2>
              {post.faq.map((item) => (
                <div key={item.question} className="mb-6">
                  <h3 className="mb-3">{item.question}</h3>
                  <p className="mb-4">{item.answer}</p>
                </div>
              ))}
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
