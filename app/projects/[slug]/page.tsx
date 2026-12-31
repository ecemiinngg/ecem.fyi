import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { projects } from "@/data/projects";
import PlayableEmbed from "@/components/projects/playable-embed";
import { hasPlayableEmbed } from "@/lib/playable-embeds";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const wideTool = project.slug === "tracking-audit";

  return (
    <article className={wideTool ? "site-shell route-page" : "site-detail route-page"}>
      <Link
        href="/projects"
        className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink underline decoration-highlight underline-offset-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
      </Link>

      <header className="detail-header mb-10">
        <div className="mb-4 flex items-center gap-3 text-sm text-muted">
          <span className="font-mono">{project.year}</span>
          <span>·</span>
          <span>{project.role}</span>
        </div>
        <h1 className="mb-6 text-4xl sm:text-5xl">
          {project.title}
        </h1>
        <p className="mb-8 text-lg leading-relaxed text-muted">
          {project.summary}
        </p>

        <div className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <Badge key={tech}>
              {tech}
            </Badge>
          ))}
        </div>

        {(project.liveUrl || project.repoUrl || project.writeupUrl) && (
          <div className="mt-5 flex flex-wrap gap-4">
            {project.liveUrl && (
              <Link
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink underline underline-offset-4"
              >
                Live demo <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {project.writeupUrl && (
              <Link
                href={project.writeupUrl}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink underline underline-offset-4"
              >
                Read the write-up <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {project.repoUrl && (
              <Link
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
              >
                <GithubIcon className="h-3.5 w-3.5" /> View source
              </Link>
            )}
          </div>
        )}
      </header>

      <div className={wideTool ? "mx-auto w-full max-w-5xl" : "detail-content"}>
        <div className="pixel-panel mb-10 p-6 sm:p-8">
          <p className="leading-relaxed text-foreground/90">
            {project.description}
          </p>
        </div>

        {hasPlayableEmbed(project.slug) && (
          <div className="mb-10">
            <h2 className="mb-4 font-serif text-3xl italic text-ink">
              {wideTool ? "Run a scan" : "Try it"}
            </h2>
            <PlayableEmbed slug={project.slug} />
          </div>
        )}

        <h2 className="mb-4 font-serif text-3xl italic text-ink">Highlights</h2>
        <ul className="space-y-3">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-start gap-3 text-muted">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-3" />
              <span className="leading-relaxed">{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
