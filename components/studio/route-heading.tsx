import type { ReactNode } from "react";

type SectionKind = "blog" | "projects" | "sandbox";

export default function RouteHeading({
  kind,
  label,
  title,
  children,
}: {
  kind: SectionKind;
  label?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className={`route-heading route-heading-${kind}`}>
      <div className="route-heading-copy">
        {label && <p className="section-label mb-3">{label}</p>}
        <h1 className="font-display leading-[0.98]">{title}</h1>
        <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-muted">{children}</p>
      </div>
    </header>
  );
}
