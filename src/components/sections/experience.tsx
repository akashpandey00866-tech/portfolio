import { ArrowUpRight, MapPin } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { experience } from "@/data/portfolio";

const processSteps = [
  {
    step: "01",
    title: "Diagnose",
    detail:
      "A focused working session to frame the real problem, the constraints and what success looks like.",
  },
  {
    step: "02",
    title: "Prototype",
    detail:
      "A clickable or working slice in the first one to two weeks — something real to react to, not a slide deck.",
  },
  {
    step: "03",
    title: "Build & harden",
    detail:
      "Weekly demos, tests, accessibility checks and performance budgets baked into every merge.",
  },
  {
    step: "04",
    title: "Launch & hand over",
    detail:
      "A calm launch with monitoring, documentation and a team that knows how to keep it healthy.",
  },
];

export function Experience() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="relative scroll-mt-24 py-24 sm:py-32"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            index="04"
            eyebrow="Flight path"
            titleId="journey-title"
            title={
              <>
                Seven years of turning
                <br />
                <span className="text-gradient-warm">
                  ambiguity into shipped software.
                </span>
              </>
            }
          />
          <Reveal delay={160} className="max-w-md lg:pb-1">
            <p className="text-base leading-relaxed text-muted-foreground">
              Studio founder, senior frontend engineer, full-stack developer —
              different seats, same habit: stay close to the user, the code and
              the outcome.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7 xl:col-span-8">
            <ol className="relative space-y-6 before:absolute before:top-4 before:bottom-4 before:left-[11px] before:w-px before:bg-gradient-to-b before:from-primary/70 before:via-white/12 before:to-transparent">
              {experience.map((item, index) => (
                <li
                  key={`${item.company}-${item.period}`}
                  className="relative pl-10 sm:pl-12"
                >
                  <span
                    className="absolute top-7 left-0 grid size-6 place-items-center rounded-full border border-primary/35 bg-[#070b16] shadow-[0_0_0_5px_rgba(5,6,13,0.9)]"
                    aria-hidden="true"
                  >
                    <span
                      className={
                        index === 0
                          ? "size-2 rounded-full bg-primary shadow-[0_0_12px_rgba(99,230,255,0.9)]"
                          : "size-1.5 rounded-full bg-primary/45"
                      }
                    />
                  </span>

                  <Reveal delay={index * 70}>
                    <article className="glass-panel rounded-[1.5rem] p-6 transition-[border-color,transform] duration-500 hover:-translate-y-0.5 hover:border-primary/20 sm:p-7">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.07] px-3 py-1 font-mono text-[0.6rem] tracking-[0.14em] text-primary/90 uppercase">
                          {item.period}
                        </span>
                        {index === 0 ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[0.58rem] tracking-[0.16em] text-emerald-200/75 uppercase">
                            <span
                              className="size-1.5 rounded-full bg-emerald-300"
                              aria-hidden="true"
                            />
                            Current orbit
                          </span>
                        ) : null}
                        <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[0.58rem] tracking-[0.12em] text-muted-foreground/60 uppercase">
                          <MapPin className="size-3" aria-hidden="true" />
                          {item.location}
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-xl leading-tight font-semibold tracking-[-0.025em] text-foreground sm:text-[1.4rem]">
                        {item.role}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-primary/80">
                        {item.company}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {item.summary}
                      </p>

                      <ul className="mt-5 space-y-2.5">
                        {item.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="flex items-start gap-3 text-sm leading-relaxed text-foreground/80"
                          >
                            <span
                              className="mt-[0.55rem] size-1.5 shrink-0 rotate-45 bg-primary/70"
                              aria-hidden="true"
                            />
                            {highlight}
                          </li>
                        ))}
                      </ul>

                      <ul
                        className="mt-5 flex flex-wrap gap-1.5"
                        aria-label={`${item.company} stack`}
                      >
                        {item.stack.map((tool) => (
                          <li
                            key={tool}
                            className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.03em] text-muted-foreground"
                          >
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          <aside className="flex flex-col gap-5 lg:col-span-5 lg:sticky lg:top-28 lg:self-start xl:col-span-4">
            <Reveal delay={100}>
              <div className="glass-panel hud-frame rounded-[1.5rem] p-6 sm:p-7">
                <p className="font-mono text-[0.6rem] tracking-[0.22em] text-primary/75 uppercase">
                  Collaboration protocol
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.025em] text-foreground">
                  From first call to launch.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  No black boxes and no big reveals. You see working software
                  early, and every week after that.
                </p>

                <ol className="mt-7 space-y-5">
                  {processSteps.map((stage) => (
                    <li key={stage.step} className="flex gap-4">
                      <span
                        className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] font-mono text-[0.6rem] text-primary/85"
                        aria-hidden="true"
                      >
                        {stage.step}
                      </span>
                      <div>
                        <h4 className="font-display text-[0.95rem] font-semibold tracking-[-0.015em] text-foreground">
                          {stage.title}
                        </h4>
                        <p className="mt-1 text-[0.82rem] leading-relaxed text-muted-foreground">
                          {stage.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="glass-soft rounded-[1.5rem] p-6">
                <p className="font-mono text-[0.6rem] tracking-[0.22em] text-primary/75 uppercase">
                  A good fit if…
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-foreground/80">
                  <li className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#5ff0c2]" />
                    You have a fuzzy problem worth making concrete.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                    You value craft and momentum in equal measure.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    You want a partner, not a ticket-taker.
                  </li>
                </ul>
                <Button asChild variant="secondary" className="mt-6 w-full">
                  <a href="#contact">
                    Start a project brief
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}
