import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, FlaskConical, FolderOpen } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { LinkButton } from "@/components/ui/button";
import BlogCard from "@/components/blog-card";
import ProjectCard from "@/components/project-card";
import WorkspaceTour from "@/components/studio/workspace-tour";
import SectionObject from "@/components/studio/section-object";
import { blogPosts } from "@/data/blog-posts";
import { projects } from "@/data/projects";

export default function Home() {
  const latestPosts = blogPosts.slice(0, 3);
  const featuredProjects = projects.filter((project) => project.featured).slice(0, 2);

  return (
    <>
      <div className="studio-home">
        <div className="site-shell">
          <section id="about" className="studio-intro">
            <div className="studio-intro-copy">
              <p className="section-label mb-5">Data &amp; Analytics Engineer</p>
              <h1 className="studio-title">
                Hi, I&apos;m Ecem.
                <em>Welcome to<br className="hidden min-[450px]:block" /> my studio.</em>
              </h1>
              <p className="mt-5 max-w-[28rem] text-base leading-[1.75] text-muted sm:text-[1.05rem]">
                I build server-side tracking, GA4 and BigQuery pipelines, and tools for making sense of raw events.
              </p>
              <div className="studio-actions mt-7 flex flex-wrap items-center gap-3">
                <LinkButton href="/projects" size="lg">
                  Explore my work <ArrowUpRight size={17} aria-hidden="true" />
                </LinkButton>
                <LinkButton href="#writing" variant="outline" size="lg">
                  Read the blog <ArrowDown size={15} aria-hidden="true" />
                </LinkButton>
              </div>
              <div className="studio-socials mt-7 flex flex-wrap items-center gap-5">
                <Link href="https://github.com/ecemiinngg" target="_blank" rel="noopener noreferrer">
                  <GithubIcon className="size-4" /> GitHub
                </Link>
                <Link href="https://www.linkedin.com/in/ecembircan/" target="_blank" rel="noopener noreferrer">
                  <LinkedinIcon className="size-4" /> LinkedIn
                </Link>
              </div>
            </div>
            <WorkspaceTour />
          </section>
        </div>
      </div>

      <section id="writing" className="site-section scroll-mt-20">
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="section-label mb-3"><BookOpen size={15} aria-hidden="true" /> Writing</p>
              <h2 className="font-display text-3xl sm:text-5xl">Latest from the blog</h2>
            </div>
            <Link href="/blog" className="text-link">All posts <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => <BlogCard post={post} key={post.slug} />)}
          </div>
        </div>
      </section>

      <section className="site-section site-section-tinted">
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="section-label mb-3"><FolderOpen size={15} aria-hidden="true" /> Selected work</p>
              <h2 className="font-display text-3xl sm:text-5xl">Featured projects</h2>
            </div>
            <Link href="/projects" className="text-link">All projects <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {featuredProjects.map((project) => <ProjectCard project={project} key={project.slug} />)}
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-shell">
          <div className="route-heading route-heading-sandbox home-sandbox">
            <div className="route-heading-copy">
              <p className="section-label mb-3"><FlaskConical size={15} aria-hidden="true" /> DataLayer Sandbox</p>
              <h2 className="font-display text-3xl sm:text-5xl">See GA4 events fire live</h2>
              <p className="mt-4 max-w-lg leading-relaxed text-muted">
                Add a product to the cart, check out, and see the ecommerce events as they reach Google Tag Manager.
              </p>
              <LinkButton href="/sandbox" className="mt-6">
                Open the sandbox <ArrowUpRight size={16} aria-hidden="true" />
              </LinkButton>
            </div>
            <SectionObject kind="sandbox" />
          </div>
        </div>
      </section>
    </>
  );
}
