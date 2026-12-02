import type { ReactNode } from "react";

export type FigureNote = {
  text: string;
  top: string;
  left: string;
  tone?: "blush" | "sage" | "peach" | "butter";
};

export default function AnnotatedFigure({
  children,
  notes = [],
  caption,
}: {
  children: ReactNode;
  notes?: FigureNote[];
  caption?: string;
}) {
  return (
    <figure className="annotated">
      <div className="annotated-stage">
        {children}
        {notes.map((note) => (
          <span key={note.text} className={`annotated-note annotated-note-${note.tone ?? "blush"}`} style={{ top: note.top, left: note.left }}>
            {note.text}
          </span>
        ))}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
