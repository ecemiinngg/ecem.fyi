import { BookOpen, FolderOpen, Terminal } from "lucide-react";

const icons = { blog: BookOpen, projects: FolderOpen, sandbox: Terminal };

export type SectionKind = keyof typeof icons;

export default function SectionObject({ kind }: { kind: SectionKind }) {
  const Icon = icons[kind];

  return (
    <div className={`section-object section-object-${kind}`} aria-hidden="true">
      <div className="section-object-shadow" />
      <div className="section-object-stack">
        <div className="section-object-layer" />
        <div className="section-object-layer" />
        <div className="section-object-face"><Icon strokeWidth={1.4} /></div>
      </div>
    </div>
  );
}
