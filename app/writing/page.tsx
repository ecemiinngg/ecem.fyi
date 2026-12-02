import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FollowBox from "@/components/follow-box";
import WritingExplorer from "./explorer";
import { externalPosts } from "@/data/external-posts";

export const metadata: Metadata = {
  title: "Writing elsewhere",
  description:
    "Notes Ecem Uğurlu published on Medium and the Hardal blog, separate from the essays on ecem.fyi.",
};

export default function ExternalWritingPage() {
  return (
    <div className="site-shell route-page">
      <Link href="/#writing" className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink underline decoration-ink-soft underline-offset-4">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to the homepage
      </Link>
      <header className="route-heading">
        <p className="section-label">Medium and Hardal</p>
        <h1>Elsewhere</h1>
        <p>
          {externalPosts.length} pieces published outside this site, newest first.
          The essays hosted on ecem.fyi stay on the blog.
        </p>
      </header>
      <WritingExplorer posts={externalPosts} />
      <FollowBox />
    </div>
  );
}
