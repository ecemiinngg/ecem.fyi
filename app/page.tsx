import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { blogPosts } from "@/data/blog-posts";
import { projects } from "@/data/projects";
import StoryStage from "@/components/experience/story-stage";
import styles from "@/components/experience/story.module.css";

export default function Home() {
  const latestPosts = blogPosts.slice(0, 3);
  const featuredProjects = projects.filter((project) => project.featured).slice(0, 2);

  return (
    <div className={styles.story}>
      <StoryStage />
      <div className={styles.content}>
        <section id="about" data-story-chapter="intro" className={`${styles.chapter} ${styles.intro}`} aria-labelledby="intro-title">
          <div className={styles.coverPaper} aria-hidden="true" />
          <div className={styles.poster} aria-hidden="true" />
          <div className={styles.coverMotif} aria-hidden="true" />
          <p className={`${styles.eyebrow} ${styles.coverName}`}>Ecem Bircan</p>
          <div className={styles.inner}>
            <div className={styles.copy}>
              <p className={styles.coverRole}>Data &amp; Analytics Engineer</p>
              <h1 id="intro-title" className={styles.title}>From signal<br />to <em>insight.</em></h1>
              <p className={styles.description}>
                I build the systems that turn raw events into reliable measurement, from server-side tracking to GA4 and BigQuery.
              </p>
              <a href="#selected-work" className={styles.action}>
                Explore the work <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section id="selected-work" data-story-chapter="work" className={`${styles.chapter} ${styles.work}`} aria-labelledby="work-title">
          <div className={styles.poster} aria-hidden="true" />
          <div className={styles.inner}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>Selected work</p>
              <h2 id="work-title" className={styles.title}>The systems<br /><em>behind it.</em></h2>
              <p className={styles.description}>Tracking migrations, attribution models, and the infrastructure that makes the numbers trustworthy.</p>
              <ul className={styles.items}>
                {featuredProjects.map((project) => (
                  <li key={project.slug}>
                    <Link href={`/projects/${project.slug}`}>
                      <span>{project.title}</span><ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/projects" className={styles.action}>All projects <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section id="writing" data-story-chapter="writing" className={`${styles.chapter} ${styles.writing}`} aria-labelledby="writing-title">
          <div className={styles.poster} aria-hidden="true" />
          <div className={styles.inner}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>Writing</p>
              <h2 id="writing-title" className={styles.title}>Field <em>notes.</em></h2>
              <p className={styles.description}>What I learn from building, debugging, and measuring things on the web.</p>
              <ul className={styles.items}>
                {latestPosts.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`} lang={post.language}>
                      <span>{post.title}</span><ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/blog" className={styles.action}>All writing <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section id="lab" data-story-chapter="lab" className={`${styles.chapter} ${styles.lab}`} aria-labelledby="lab-title">
          <div className={styles.poster} aria-hidden="true" />
          <div className={styles.inner}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>DataLayer Sandbox</p>
              <h2 id="lab-title" className={styles.title}>Make a <em>signal.</em></h2>
              <p className={styles.description}>Add something to the cart, check out, and watch the GA4 events appear in the live DataLayer console.</p>
              <Link href="/sandbox" className={styles.action}>Open the sandbox <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
