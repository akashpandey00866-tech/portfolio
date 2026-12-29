"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { type Project, type ProjectCategory } from "@/data/portfolio";
import { cn } from "@/lib/utils";

import type { Moon } from "@/lib/moons";
import { Constellation } from "../constellation";
import { Galaxy } from "../map";
import { useProfessional } from "../mode";
type Filter = "All" | ProjectCategory;

export function Projects({
  projects,
  moons,
  skills,
}: {
  projects: Project[];
  moons: Moon[];
  skills: string[];
}) {
  const projectCategories = useMemo(
    () => ["All", ...new Set(projects.map((p) => p.category))],
    [projects],
  );
  const [q, search] = useState(""),
    [tech, choose] = useState(""),
    [sort, order] = useState("Featured"),
    [galaxy, show] = useState(false);
  const professional = useProfessional();
  const tools = Array.from(
    new Set([...skills, ...projects.flatMap((p) => p.stack)]),
  );

  const [filter, setFilter] = useState<Filter>("All");

  const counts = useMemo(() => {
    const map = new Map<Filter, number>();
    map.set("All", projects.length);
    for (const category of projectCategories) {
      if (category === "All") continue;
      map.set(
        category,
        projects.filter((project) => project.category === category).length,
      );
    }
    return map;
  }, [projects, projectCategories]);
  const filteredProjects = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            (filter === "All" || p.category === filter) &&
            (!tech || p.stack.includes(tech)) &&
            [p.title, p.summary, ...p.stack]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "Title"
            ? a.title.localeCompare(b.title)
            : sort === "Newest"
              ? b.year.localeCompare(a.year)
              : Number(!!b.featured) - Number(!!a.featured),
        ),
    [q, tech, filter, sort, projects],
  );

  return (
    <>
      <Constellation moons={moons}
        tools={tools}
        projects={projects}
        tech={tech}
        choose={choose}
      />
      <section
        id="missions"
        aria-labelledby="missions-title"
        className="relative scroll-mt-24 py-24 sm:py-32"
      >
        <div className="pointer-events-auto mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              index="03"
              eyebrow="Portfolio"
              titleId="missions-title"
              title={
                <>
                  Selected <span className="text-gradient-warm">projects</span>
                </>
              }
            />
            <Reveal delay={160} className="max-w-md lg:pb-1">
              <p className="text-base leading-relaxed text-muted-foreground">
                Search by name or skill. Select a project to see its design, code and results.
              </p>
            </Reveal>
          </div>

          <div className="controls mt-8">
            <input
              type="search"
              placeholder="Search projects"
              aria-label="Search projects"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Sort projects"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              {["Featured", "Title", "Newest"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {tech && <button onClick={() => choose("")}>Clear {tech} ×</button>}
            {!professional && (
              <button onClick={() => show(!galaxy)}>
                {galaxy ? "Close galaxy" : "Open galaxy"}
              </button>
            )}
          </div>
          {!filteredProjects.length ? (
            <p>No matching projects.</p>
          ) : (
            galaxy &&
            !professional && (
              <Galaxy
                key={JSON.stringify([tech, q, filter, sort])}
                projects={filteredProjects}
              />
            )
          )}
          <Reveal className="mt-10" delay={80}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2"
              >
                {projectCategories.map((category) => {
                  const active = filter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(category)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
                        active
                          ? "border-primary/45 bg-[#081426]/85 text-foreground shadow-[0_0_28px_-12px_rgba(99,230,255,0.8)] backdrop-blur-md"
                          : "border-white/10 bg-[#070b18]/75 text-muted-foreground backdrop-blur-md hover:-translate-y-0.5 hover:border-white/20 hover:text-foreground",
                      )}
                    >
                      {category}
                      <span
                        className={cn(
                          "font-mono text-[0.6rem]",
                          active
                            ? "text-primary/80"
                            : "text-muted-foreground/55",
                        )}
                      >
                        {counts.get(category) ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p
                className="w-fit rounded-full bg-[#050812]/60 px-3 py-1 font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground/80 uppercase backdrop-blur-sm"
                aria-live="polite"
              >
                Showing {filteredProjects.length} of {projects.length} projects
              </p>
            </div>
          </Reveal>

          <div
            key={filter}
            className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredProjects.map((project, index) => (
              <article
                key={project.slug}
                className="mission-enter project-card glass-panel group relative flex h-full flex-col overflow-hidden rounded-[1.6rem]"
                style={
                  {
                    "--project-accent": project.accent,
                    "--mission-index": index,
                  } as CSSProperties
                }
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={project.cover}
                    alt=""
                    width={1200}
                    height={800}
                    unoptimized
                    sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0a0e1d] via-[#0a0e1d]/20 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#050812]/65 px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.14em] text-foreground/85 uppercase backdrop-blur-md">
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: project.accent }}
                        aria-hidden="true"
                      />
                      {project.category}
                    </span>
                    <span className="rounded-full border border-white/10 bg-[#050812]/55 px-2.5 py-1.5 font-mono text-[0.58rem] tracking-[0.14em] text-foreground/65 uppercase backdrop-blur-md">
                      {project.year}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 pt-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-[1.45rem] leading-tight font-semibold tracking-[-0.03em] text-foreground">
                      {project.title}
                    </h3>
                    <span
                      className="mt-1 font-mono text-[0.6rem] tracking-[0.18em] text-muted-foreground/45"
                      aria-hidden="true"
                    >
                      0{index + 1}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {project.tagline}
                  </p>

                  <ul
                    className="mt-5 flex flex-wrap gap-1.5"
                    aria-label="Core stack"
                  >
                    {project.stack.slice(0, 3).map((tool) => (
                      <li
                        key={tool}
                        className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.04em] text-foreground/65"
                      >
                        {tool}
                      </li>
                    ))}
                    {project.stack.length > 3 ? (
                      <li className="px-1 py-1 font-mono text-[0.6rem] text-muted-foreground/55">
                        +{project.stack.length - 3}
                      </li>
                    ) : null}
                  </ul>

                  <div className="mt-auto pt-5">
                    <div className="flex items-baseline gap-2.5 border-t border-white/[0.07] pt-4">
                      <span
                        className="font-display text-xl leading-none font-semibold tracking-[-0.03em]"
                        style={{ color: project.accent }}
                      >
                        {project.metrics[0]?.value}
                      </span>
                      <span className="line-clamp-1 text-xs text-muted-foreground">
                        {project.metrics[0]?.label}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                        Open case study
                        <ArrowRight
                          className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                      <span
                        className="font-mono text-[0.58rem] tracking-[0.16em] text-muted-foreground/55 uppercase"
                        aria-hidden="true"
                      >
                        {project.timeline}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/projects/${project.slug}`}
                  aria-label={`Open ${project.title} case study — ${project.category}, ${project.year}`}
                  className="absolute inset-0 z-10 rounded-[1.6rem] outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
              </article>
            ))}
          </div>

          <Reveal className="mt-10" delay={60}>
            <div className="glass-soft hud-frame flex flex-col justify-between gap-5 rounded-[1.5rem] p-6 sm:flex-row sm:items-center sm:p-7">
              <div>
                <p className="font-mono text-[0.6rem] tracking-[0.22em] text-primary/75 uppercase">
                  Have a project in mind?
                </p>
                <p className="mt-2 max-w-xl font-display text-lg leading-snug font-medium tracking-[-0.02em] text-foreground sm:text-xl">
                  Have an ambitious idea that doesn&apos;t fit a neat category?
                  Describe the problem you want to solve.
                </p>
              </div>
              <Button
                asChild
                variant="secondary"
                className="shrink-0 self-start sm:self-auto"
              >
                <a href="#contact">
                  Contact me
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            </div>
          </Reveal>

          <p className="sr-only">
            Currently showing {filteredProjects.length} project
            {filteredProjects.length === 1 ? "" : "s"}
            {filter === "All" ? "" : ` in the ${filter} category`}:{" "}
            {filteredProjects.map((project) => project.title).join(", ")}.
          </p>
        </div>
      </section>
    </>
  );
}
