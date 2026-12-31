import { headers } from "next/headers";
import {ProfessionalPage,ModeLabel} from "@/components/professional-page";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Layers,
  Quote,
  Sparkles,
  Target,
  UserRound,
  Users,
} from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

import { catalog } from "@/lib/catalog";
import { Showcase } from "@/components/showcase";

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await catalog();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Mission not found" };
  }

  const path = `/projects/${project.slug}`;

  return {
    title: `${project.title} — ${project.category} Case Study`,
    description: project.seo || project.summary,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "article",
      url: path,
      title: `${project.title} · ${siteConfig.brand}`,
      description: project.seo || project.summary,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteConfig.brand} — ${project.title} case study`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} · ${siteConfig.brand}`,
      description: project.seo || project.summary,
      images: ["/opengraph-image"],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const { slug } = await params;
  const { projects } = await catalog();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  if (!project.id) {
    return <ProfessionalPage section="projects" detail={project.title}>
      <div className="portfolio-page">
        <Link className="orbit-back" href="/projects">All projects</Link>
        <article className="chapter work-story">
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <div className="story-links">{project.links.map(l=><a key={l.kind} data-measure={l.kind==="live"?"demo":"source"} href={l.href}>{l.label} &#8599;</a>)}</div>
          {!project.media?.includes(project.cover) && <Image src={project.cover} alt={project.title} unoptimized width={960} height={540} className="w-full rounded-xl mb-5"/>}
          <Showcase project={project}/>
          {project.challenge && <><h2>The problem</h2><p>{project.challenge}</p></>}
          {!!project.approach.length && <h2>How I built it</h2>}
          <ol>{project.approach.map((step,i)=><li key={step.title}><h3>{i+1}. {step.title}</h3><p>{step.detail}</p></li>)}</ol>
          {project.outcome && <><h2>Result</h2><p>{project.outcome}</p></>}
          {!!project.stack.length && <><h2>Tools I used</h2><p>{project.stack.join(" / ")}</p></>}
        </article>
      </div>
    </ProfessionalPage>
  }
  const index = projects.indexOf(project),
    previous = projects[index - 1],
    next = projects[index + 1];
  const [leadMetric, ...otherMetrics] = project.metrics;

  const facts = [
    { icon: UserRound, label: "Role", value: project.role },
    { icon: Clock, label: "Timeline", value: project.timeline },
    { icon: Users, label: "Team", value: project.team },
    {
      icon: Layers,
      label: "Year",
      value: `${project.year} · ${project.category}`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.tagline,
    description: project.seo || project.summary,
    dateCreated: project.year,
    creator: { "@type": "Organization", name: siteConfig.name },
    keywords: project.stack.join(", "),
    url: `${siteConfig.url}/projects/${project.slug}`,
  };

  return (
    <ProfessionalPage section="projects" detail={project.title} sample={(await catalog()).sample}><article className="pointer-events-auto relative z-10 pt-24 pb-24 sm:pt-28 sm:pb-32"
      style={
        {
          "--project-accent": project.accent,
          "--project-accent-soft": project.accentSoft,
        } as CSSProperties
      }
    >
      <script nonce={nonce}
        type="application/ld+json"
        // Content is static, bundled data — safe to serialise for search engines.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.62rem] tracking-[0.16em] text-muted-foreground/65 uppercase">
            <li>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-md transition-colors outline-none hover:text-primary focus-visible:text-primary"
              >
                <ArrowLeft className="size-3" aria-hidden="true" />
                Universe
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted-foreground/35">
              /
            </li>
            <li>
              <Link
                href="/projects"
                className="rounded-md transition-colors outline-none hover:text-primary focus-visible:text-primary"
              >
                Missions
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted-foreground/35">
              /
            </li>
            <li aria-current="page" className="text-foreground/75">
              {project.title}
            </li>
          </ol>
        </nav>

        <header className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[0.6rem] tracking-[0.16em] text-foreground/80 uppercase">
                  <span
                    className="size-1.5 rounded-full"
                    style={{
                      backgroundColor: project.accent,
                      boxShadow: `0 0 12px ${project.accent}`,
                    }}
                    aria-hidden="true"
                  />
                  {project.category}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[0.6rem] tracking-[0.16em] text-muted-foreground uppercase">
                  <ModeLabel plain="Case study">Mission</ModeLabel> · {project.year}
                </span>
              </div>
            </Reveal>

            <Reveal delay={70}>
              <h1 className="mt-6 font-display text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.92] font-bold tracking-[-0.05em] text-foreground">
                {project.title}
                <span style={{ color: project.accent }}>.</span>
              </h1>
            </Reveal>

            <Reveal delay={130}>
              <p className="mt-6 max-w-2xl font-display text-xl leading-snug font-medium tracking-[-0.025em] text-foreground/90 sm:text-2xl">
                {project.tagline}
              </p>
            </Reveal>

            {project.summary !== project.tagline && <Reveal delay={190}>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {project.summary}
              </p>
            </Reveal>}

            <Reveal delay={250}>
              <ul
                className="mt-7 flex flex-wrap gap-2"
                aria-label="Tools used"
              >
                {project.stack.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 font-mono text-[0.64rem] tracking-[0.02em] text-foreground/75"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={180} className="lg:col-span-5">
            <div
              className="glass-panel hud-frame relative overflow-hidden rounded-[1.75rem] p-6 sm:p-7"
              style={{
                background: `linear-gradient(155deg, color-mix(in srgb, ${project.accent} 12%, rgba(15, 21, 42, 0.88)) 0%, rgba(7, 10, 22, 0.9) 62%)`,
              }}
            >
              <div
                className="pointer-events-none absolute -top-20 -right-16 size-52 rounded-full opacity-25 blur-3xl"
                style={{ backgroundColor: project.accent }}
                aria-hidden="true"
              />
              <div className="relative grid grid-cols-3 gap-4">
                <div className="col-span-3 border-b border-white/[0.08] pb-5">
                  <p className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/65 uppercase">
                    Headline result
                  </p>
                  <p
                    className="mt-2 font-display text-[2.6rem] leading-none font-semibold tracking-[-0.045em]"
                    style={{ color: project.accent }}
                  >
                    {leadMetric?.value}
                  </p>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">
                    {leadMetric?.label}
                  </p>
                </div>
                {otherMetrics.map((metric) => (
                  <div key={metric.label} className="col-span-3 sm:col-span-1">
                    <p className="font-display text-xl leading-none font-semibold tracking-[-0.03em] text-foreground">
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-xs leading-snug text-muted-foreground">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </header>

        <Reveal className="mt-12 sm:mt-16" delay={80}>
          <figure className="glass-panel group relative m-0 overflow-hidden rounded-[1.75rem] p-2 sm:rounded-[2rem] sm:p-3">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[1.35rem] sm:rounded-[1.6rem]">
              <Image
                src={project.cover}
                alt={`${project.title} — case study cover`}
                width={1200}
                height={800}
                unoptimized
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.025]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050812]/70 via-transparent to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 sm:bottom-6 sm:left-6 sm:right-6">
                <span className="rounded-full border border-white/12 bg-[#050812]/70 px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.16em] text-foreground/80 uppercase backdrop-blur-md">
                  {project.title} · Case study
                </span>
                <span className="rounded-full border border-white/10 bg-[#050812]/60 px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.14em] text-foreground/60 uppercase backdrop-blur-md">
                  Project artwork
                </span>
              </figcaption>
            </div>
          </figure>
        </Reveal>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact, index) => {
            const Icon = fact.icon;
            return (
              <Reveal key={fact.label} delay={index * 60}>
                <div className="glass-subtle flex h-full items-start gap-3.5 rounded-2xl p-4 sm:p-5">
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.035]"
                    style={{ color: project.accent }}
                    aria-hidden="true"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm leading-snug font-medium text-foreground/90">
                      {fact.value}
                    </dd>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </dl>

        <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7 xl:col-span-8">
            <Showcase project={project} />
            {project.overview.length > 0 && <section aria-labelledby="overview-heading">
              <Reveal>
                <p className="eyebrow">
                  <span className="text-foreground/40">01</span>
                  <span className="text-primary/50">/</span>
                  Overview
                </p>
                <h2
                  id="overview-heading"
                  className="mt-4 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-foreground"
                >
                  The goal
                </h2>
              </Reveal>
              <Reveal delay={80}>
                <div className="prose-nexora mt-5">
                  {project.overview.map((paragraph) => (
                    <p key={paragraph.slice(0, 42)}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
            </section>}

            <section aria-labelledby="challenge-heading" className="mt-14">
              <Reveal>
                <div
                  className="hud-frame relative overflow-hidden rounded-[1.6rem] border border-white/[0.08] p-6 sm:p-8"
                  style={{
                    background: `linear-gradient(140deg, color-mix(in srgb, ${project.accent} 11%, rgba(10, 15, 31, 0.9)) 0%, rgba(7, 10, 21, 0.9) 70%)`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="grid size-9 place-items-center rounded-full border"
                      style={{
                        color: project.accent,
                        borderColor: `color-mix(in srgb, ${project.accent} 35%, transparent)`,
                        backgroundColor: `color-mix(in srgb, ${project.accent} 10%, transparent)`,
                      }}
                      aria-hidden="true"
                    >
                      <Target className="size-4" />
                    </span>
                    <h2
                      id="challenge-heading"
                      className="font-mono text-[0.64rem] tracking-[0.22em] text-foreground/75 uppercase"
                    >
                      The core challenge
                    </h2>
                  </div>
                  <p className="mt-5 max-w-3xl font-display text-xl leading-snug font-medium tracking-[-0.025em] text-foreground sm:text-[1.55rem]">
                    {project.challenge}
                  </p>
                </div>
              </Reveal>
            </section>

            <section aria-labelledby="approach-heading" className="mt-14">
              <Reveal>
                <p className="eyebrow">
                  <span className="text-foreground/40">02</span>
                  <span className="text-primary/50">/</span>
                  Approach
                </p>
                <h2
                  id="approach-heading"
                  className="mt-4 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-foreground"
                >
                  How it was built
                </h2>
              </Reveal>

              <ol className="mt-8 space-y-4">
                {project.approach.map((step, index) => (
                  <li key={step.title}>
                    <Reveal delay={index * 70}>
                      <div className="glass-panel group relative overflow-hidden rounded-[1.5rem] p-6 transition-[border-color,transform] duration-500 hover:-translate-y-0.5 sm:p-7">
                        <div className="flex items-start gap-5">
                          <span
                            className="grid size-11 shrink-0 place-items-center rounded-full border font-mono text-[0.68rem] font-medium"
                            style={{
                              color: project.accent,
                              borderColor: `color-mix(in srgb, ${project.accent} 34%, transparent)`,
                              backgroundColor: `color-mix(in srgb, ${project.accent} 9%, transparent)`,
                            }}
                            aria-hidden="true"
                          >
                            0{index + 1}
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.025em] text-foreground sm:text-[1.35rem]">
                              {step.title}
                            </h3>
                            <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted-foreground">
                              {step.detail}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="outcome-heading" className="mt-14">
              <Reveal>
                <p className="eyebrow">
                  <span className="text-foreground/40">03</span>
                  <span className="text-primary/50">/</span>
                  Outcome
                </p>
                <h2
                  id="outcome-heading"
                  className="mt-4 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-foreground"
                >
                  Results
                </h2>
              </Reveal>

              <Reveal delay={80}>
                <div className="prose-nexora mt-5">
                  <p>{project.outcome}</p>
                </div>
              </Reveal>

              {(project.problem ||
                project.solution ||
                project.approachSummary ||
                project.process ||
                project.challengeSolution ||
                project.dbArchitecture ||
                project.futureImprovements ||
                project.videoUrl) && (
                <div className="mt-10 space-y-6">
                  {[
                    ["Problem statement", project.problem],
                    ["Solution", project.solution],
                    ["Development approach", project.approachSummary],
                    ["Development process", project.process],
                    ["Technical challenge resolution", project.challengeSolution],
                    ["Database architecture", project.dbArchitecture],
                    ["Future improvements", project.futureImprovements],
                  ]
                    .filter(([, text]) => !!text)
                    .map(([heading, text]) => (
                      <section
                        key={heading}
                        className="rounded-[1.5rem] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-7"
                      >
                        <h3 className="font-mono text-[0.62rem] tracking-[0.22em] text-primary/75 uppercase">
                          {heading}
                        </h3>
                        <p className="mt-3 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-foreground/85">
                          {text}
                        </p>
                      </section>
                    ))}
                  {project.videoUrl && (
                    <section className="rounded-[1.5rem] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-7">
                      <h3 className="font-mono text-[0.62rem] tracking-[0.22em] text-primary/75 uppercase">
                        Video demonstration
                      </h3>
                      <a
                        data-measure="video"
                        href={project.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                      >
                        Watch demo
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    </section>
                  )}
                </div>
              )}

              <Reveal delay={140}>
                <div className="mt-8 rounded-[1.5rem] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-7">
                  <h3 className="font-mono text-[0.62rem] tracking-[0.22em] text-primary/75 uppercase">
                    What shipped
                  </h3>
                  <ul className="mt-4 space-y-3.5">
                    {project.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-foreground/85"
                      >
                        <span
                          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full"
                          style={{
                            color: project.accent,
                            backgroundColor: `color-mix(in srgb, ${project.accent} 14%, transparent)`,
                          }}
                          aria-hidden="true"
                        >
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </section>

            {project.reflection && project.reflection !== project.outcome && <Reveal className="mt-14" delay={60}>
              <figure
                className="relative m-0 overflow-hidden rounded-[1.6rem] border border-white/[0.08] p-6 sm:p-8"
                style={{
                  background: `linear-gradient(140deg, color-mix(in srgb, ${project.accentSoft} 14%, rgba(10, 14, 29, 0.9)) 0%, rgba(7, 10, 21, 0.92) 72%)`,
                }}
              >
                <Quote
                  className="size-6 opacity-70"
                  style={{ color: project.accent }}
                  aria-hidden="true"
                />
                <blockquote className="mt-4">
                  <p className="font-display text-xl leading-snug font-medium tracking-[-0.025em] text-foreground sm:text-[1.4rem]">
                    {project.reflection}
                  </p>
                </blockquote>
                <figcaption className="mt-5 font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/65 uppercase">
                  Reflection · {siteConfig.name}
                </figcaption>
              </figure>
            </Reveal>}
          </div>

          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="flex flex-col gap-5 lg:sticky lg:top-28">
              <Reveal delay={100}>
                <div
                  className="glass-panel hud-frame rounded-[1.6rem] p-6 sm:p-7"
                  style={{
                    background: `linear-gradient(155deg, color-mix(in srgb, ${project.accent} 10%, rgba(15, 21, 42, 0.86)) 0%, rgba(7, 10, 22, 0.9) 60%)`,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles
                      className="size-4"
                      style={{ color: project.accent }}
                      aria-hidden="true"
                    />
                    <p className="font-mono text-[0.6rem] tracking-[0.22em] text-foreground/75 uppercase">
                      At a glance
                    </p>
                  </div>

                  <dl className="mt-6 space-y-4 border-t border-white/[0.08] pt-5">
                    <div>
                      <dt className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                        My role
                      </dt>
                      <dd className="mt-1 text-sm leading-snug font-medium text-foreground/90">
                        {project.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                        Timeline & team
                      </dt>
                      <dd className="mt-1 text-sm leading-snug font-medium text-foreground/90">
                        {project.timeline} · {project.team}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                        Stack
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {project.stack.map((tool) => (
                          <span
                            key={tool}
                            className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 font-mono text-[0.6rem] text-foreground/70"
                          >
                            {tool}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                    <p className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                      Links
                    </p>
                    {project.links.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {project.links.map((link) => (
                          <a
                            key={link.href}
                            data-measure={link.kind==="live"?"demo":"source"} href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/[0.07] px-3 py-1.5 text-xs font-semibold text-primary transition-colors outline-none hover:bg-primary/[0.14] focus-visible:ring-2 focus-visible:ring-primary/70"
                          >
                            {link.label}
                            <ArrowUpRight
                              className="size-3"
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        No public demo or
                        repository is linked for this project.
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={180}>
                <div className="glass-soft rounded-[1.6rem] p-6">
                  <p className="font-mono text-[0.6rem] tracking-[0.22em] text-primary/75 uppercase">
                    Have a similar project?
                  </p>
                  <p className="mt-2.5 font-display text-lg leading-snug font-medium tracking-[-0.02em] text-foreground">
                    Let&apos;s talk about what you&apos;re building and where
                    it&apos;s stuck.
                  </p>
                  <Button asChild className="mt-5 w-full">
                    <Link href="/contact">
                      Contact me
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </Reveal>
            </div>
          </aside>
        </div>

        <nav
          aria-label="More projects"
          className="mt-20 border-t border-white/[0.08] pt-8"
        >
          <p className="font-mono text-[0.6rem] tracking-[0.22em] text-muted-foreground/60 uppercase">
            Continue exploring
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {previous ? (
              <Link
                href={`/projects/${previous.slug}`}
                className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-white/[0.025] p-6 transition-[border-color,transform,background-color] duration-500 outline-none hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-primary/70 sm:p-7"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                  <ArrowLeft
                    className="size-3 transition-transform duration-300 group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                  Previous project
                </span>
                <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground transition-colors group-hover:text-primary">
                  {previous.title}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {previous.category} · {previous.year}
                </p>
                <span
                  className="pointer-events-none absolute -right-10 -bottom-10 size-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                  style={{ backgroundColor: previous.accent }}
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <span />
            )}

            {next ? (
              <Link
                href={`/projects/${next.slug}`}
                className={cn(
                  "group relative overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-white/[0.025] p-6 text-right transition-[border-color,transform,background-color] duration-500 outline-none hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-primary/70 sm:p-7",
                )}
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                  Next project
                  <ArrowRight
                    className="size-3 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
                <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground transition-colors group-hover:text-primary">
                  {next.title}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {next.category} · {next.year}
                </p>
                <span
                  className="pointer-events-none absolute -bottom-10 -left-10 size-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                  style={{ backgroundColor: next.accent }}
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <span />
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild variant="secondary">
              <Link href="/projects">
                <ArrowLeft aria-hidden="true" />
                All projects
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">
                Back to home
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </nav>
      </div>
    </article></ProfessionalPage>
  );
}
