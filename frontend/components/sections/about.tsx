import { Award, GraduationCap, Users } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import {
  credentials,
  orbitFacts,
  principles,
  siteConfig,
} from "@/data/portfolio";

const CREDENTIAL_ICONS = [GraduationCap, Award, Users];

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-24 py-24 sm:py-32"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            index="01"
            eyebrow="Mission log"
            titleId="about-title"
            title={
              <>
                Human behind the hologram.
                <br />
                <span className="text-gradient-warm">
                  Engineer behind the pixels.
                </span>
              </>
            }
          />
          <Reveal delay={160} className="max-w-md lg:pb-1">
            <p className="text-base leading-relaxed text-muted-foreground">
              I sit between product thinking, interface craft and real-time
              graphics — close enough to the code to ship it, close enough to
              design to care deeply about how it feels.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="glass-panel hud-frame h-full rounded-[1.75rem] p-6 sm:p-9">
              <p className="max-w-2xl font-display text-xl leading-snug font-medium tracking-[-0.025em] text-foreground sm:text-[1.6rem]">
                I build products that make complex ideas feel simple — and,
                when the moment calls for it, a little bit like magic.
              </p>

              <div className="prose-nexora mt-5 max-w-2xl">
                <p>
                  For the past seven years I&apos;ve helped startups and
                  product teams ship software people rely on every day: B2B
                  analytics suites, headless commerce, creative tools and a few
                  experiments that started as &ldquo;wouldn&apos;t it be cool
                  if…&rdquo;. My sweet spot is the messy middle — where a
                  strong idea meets real users, real networks and real
                  deadlines.
                </p>
                <p>
                  Explore with me is my own small proof of that philosophy: an
                  interactive 3D portfolio that still respects a slow
                  connection, a keyboard and a visitor who would rather not be
                  spun around. The spectacle is optional. The substance
                  isn&apos;t.
                </p>
              </div>

              <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.07] sm:grid-cols-2">
                {principles.map((principle) => (
                  <article
                    key={principle.index}
                    className="group bg-[#080c19]/95 p-5 transition-colors duration-300 hover:bg-[#0b1122] sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-display text-[1.02rem] font-semibold tracking-[-0.02em] text-foreground">
                        {principle.title}
                      </h3>
                      <span className="font-mono text-[0.6rem] tracking-[0.18em] text-primary/55 transition-colors group-hover:text-primary">
                        {principle.index}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[0.83rem] leading-relaxed text-muted-foreground">
                      {principle.detail}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={120} className="flex-1">
              <div className="glass-panel relative h-full overflow-hidden rounded-[1.75rem] p-6 sm:p-8">
                <div
                  className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary/10 blur-3xl"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-4">
                  <p className="eyebrow before:hidden">Pilot profile</p>
                  <span className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/55 uppercase">
                    ID · NX-2026
                  </span>
                </div>

                <div className="mt-7 flex items-center gap-5">
                  <div className="relative grid size-[5.5rem] shrink-0 place-items-center">
                    <span
                      className="orbit-ring inset-0"
                      aria-hidden="true"
                    />
                    <span
                      className="orbit-ring inset-[0.55rem] border-primary/20"
                      aria-hidden="true"
                    />
                    <span className="grid size-[3.35rem] place-items-center rounded-full border border-primary/35 bg-[radial-gradient(circle_at_30%_25%,rgba(99,230,255,0.35),rgba(124,92,255,0.22)_55%,rgba(8,12,25,0.95))] font-display text-lg font-bold tracking-[0.04em] text-white shadow-[0_0_36px_-8px_rgba(99,230,255,0.65)]">
                      {siteConfig.initials}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground">
                      {siteConfig.name}
                    </p>
                    <p className="mt-1 text-sm leading-snug text-muted-foreground">
                      {siteConfig.role}
                    </p>
                    <p className="mt-2.5 inline-flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.16em] text-emerald-200/80 uppercase">
                      <span
                        className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_9px_rgba(110,231,183,0.8)]"
                        aria-hidden="true"
                      />
                      Online · accepting missions
                    </p>
                  </div>
                </div>

                <dl className="mt-8 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                  {orbitFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="grid grid-cols-[6.8rem_1fr] gap-4 py-3.5"
                    >
                      <dt className="font-mono text-[0.6rem] leading-[1.7] tracking-[0.16em] text-muted-foreground/65 uppercase">
                        {fact.label}
                      </dt>
                      <dd className="text-sm leading-snug text-foreground/85">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <span
                    className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/[0.08] text-primary"
                    aria-hidden="true"
                  >
                    <span className="font-mono text-[0.6rem]">NX</span>
                  </span>
                  <p className="text-[0.82rem] leading-relaxed text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Currently:
                    </span>{" "}
                    building Explore, writing about spatial interfaces and
                    taking on two new product partnerships for Q1 2027.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {credentials.map((credential, index) => {
            const Icon = CREDENTIAL_ICONS[index] ?? Award;
            return (
              <Reveal key={credential.label} delay={index * 80}>
                <div className="glass-subtle flex h-full items-start gap-4 rounded-2xl p-5">
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.035] text-primary"
                    aria-hidden="true"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                      {credential.label}
                    </p>
                    <p className="mt-1.5 text-sm leading-snug font-medium text-foreground/90">
                      {credential.value}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
