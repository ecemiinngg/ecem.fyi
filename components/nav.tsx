"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/glossary", label: "Glossary" },
  { href: "/examples", label: "Examples" },
  { href: "/sandbox", label: "Sandbox" },
];

export default function Nav() {
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <header className="site-nav">
      <div className="site-shell flex min-h-[calc(var(--site-nav-height)-1px)] items-center justify-between gap-4">
        <Link href="/" onClick={() => setOpenPath(null)} className="site-brand" aria-label="ecem.fyi home">
          <img src="/mark.svg" alt="" width={34} height={34} className="site-brand-mark" />
          <span className="site-wordmark">ecem<span>.fyi</span></span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          onClick={() => setOpenPath(open ? null : pathname)}
          className="retro-control min-h-11 min-w-11 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-navigation"
        >
          {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`site-nav-links ${open ? "flex" : "hidden"} md:flex`}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              setOpenPath(null);
              menuButton.current?.focus();
            }
          }}
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => setOpenPath(null)}
              className={href === "/sandbox" ? "site-nav-link site-nav-sandbox" : "site-nav-link"}
            >
              {label}{href === "/sandbox" && <ArrowUpRight size={14} aria-hidden="true" />}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
