import Link from "next/link";
import { ArrowUpRight, Box } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell flex flex-wrap items-center justify-between gap-6 py-8">
        <div>
          <Link href="/" className="site-brand mb-2" aria-label="ecem.fyi home">
            <span className="site-brand-mark"><Box size={17} strokeWidth={1.65} aria-hidden="true" /></span>
            <span className="site-wordmark">ecem<span>.fyi</span></span>
          </Link>
          <p className="text-xs text-muted">© {new Date().getFullYear()} Ecem Bircan · Data &amp; Analytics Engineer</p>
        </div>
        <div className="studio-socials flex flex-wrap items-center gap-4">
          <Link href="https://github.com/ecemiinngg" target="_blank" rel="noopener noreferrer">
            <GithubIcon className="size-4" /> GitHub <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <Link href="https://www.linkedin.com/in/ecembircan/" target="_blank" rel="noopener noreferrer">
            <LinkedinIcon className="size-4" /> LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
