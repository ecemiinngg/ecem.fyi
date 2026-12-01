import type { Metadata } from "next";
import ProjectCard from "@/components/project-card";
import RouteHeading from "@/components/studio/route-heading";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Analytics engineering, server-side tracking, and data pipeline projects.",
};

export default function ProjectsPage() {
  return (
    <div className="site-shell route-page">
      <RouteHeading kind="projects" title="Projects">
        Case studies from analytics engineering, server-side tracking
        migrations, and the data pipelines behind them.
      </RouteHeading>
      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((project) => <ProjectCard project={project} key={project.slug} />)}
      </div>
    </div>
  );
}
