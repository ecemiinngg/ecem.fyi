import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell flex flex-wrap items-end justify-between gap-8 py-12 sm:py-16">
        <div>
          <h2 className="font-display text-5xl sm:text-6xl">Get in touch.</h2>
          <p className="mt-3 text-sm text-[#d1d7c8]">Ecem Bircan · Data &amp; Analytics Engineer</p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm font-semibold">
          <Link
            href="https://www.linkedin.com/in/ecembircan/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 underline underline-offset-4"
          >
            <LinkedinIcon className="size-4" /> LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <Link
            href="https://github.com/ecemiinngg"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 underline underline-offset-4"
          >
            <GithubIcon className="size-4" /> GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
