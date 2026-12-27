"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  Boxes,
  Check,
  Database,
  PanelsTopLeft,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { skillDomains } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  interface: PanelsTopLeft,
  immersive: Boxes,
  systems: Database,
  delivery: Workflow,
};

export function Expertise() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = skillDomains[activeIndex];
  const ActiveIcon = DOMAIN_ICONS[active.id] ?? Boxes;

  const activateTab = (index: number) => {
    const next = (index + skillDomains.length) % skillDomains.length;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        activateTab(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        activateTab(index - 1);
        break;
      case "Home":
        event.preventDefault();
        activateTab(0);
        break;
      case "End":
        event.preventDefault();
        activateTab(skillDomains.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <section
      id="expertise"
      aria-labelledby="expertise-title"
      className="relative scroll-mt-24 py-24 sm:py-32"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            index="02"
            eyebrow="Expertise"
            titleId="expertise-title"
            title={
              <>
                A full-stack toolkit,
                <br />
                <span className="text-gradient-warm">
                  tuned for the impossible.
                </span>
              </>
            }
          />
          <Reveal delay={160} className="max-w-md lg:pb-1">
            <p className="text-base leading-relaxed text-muted-foreground">
              Four disciplines, one throughline: making ambitious products feel
              clear, quick and inevitable. Explore what each one looks like in
              practice.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-12" delay={80}>
          <div className="glass-panel overflow-hidden rounded-[1.75rem] p-2 sm:p-3">
            <div
              role="tablist"
              aria-label="Areas of expertise"
              className="grid grid-cols-2 gap-2 lg:grid-cols-4"
            >
              {skillDomains.map((domain, index) => {
                const selected = index === activeIndex;
                const Icon = DOMAIN_ICONS[domain.id] ?? Boxes;

                return (
                  <button
                    key={domain.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`expertise-tab-${domain.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`expertise-panel-${domain.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    style={
                      {
                        "--domain-accent": domain.accent,
                        borderColor: selected
                          ? `color-mix(in srgb, ${domain.accent} 42%, transparent)`
                          : "transparent",
                        backgroundColor: selected
                          ? `color-mix(in srgb, ${domain.accent} 9%, transparent)`
                          : undefined,
                      } as CSSProperties
                    }
                    className={cn(
                      "group relative flex flex-col gap-4 rounded-[1.3rem] border px-4 py-4 text-left transition-[background-color,border-color,color,transform] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary/70 sm:px-5 sm:py-5",
                      selected
                        ? "text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        : "text-muted-foreground hover:-translate-y-0.5 hover:bg-white/[0.035] hover:text-foreground",
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-4">
                      <span className="font-mono text-[0.6rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                        {domain.index}
                      </span>
                      <Icon
                        className="size-4 transition-colors"
                        style={{ color: selected ? domain.accent : undefined }}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-display text-[1.05rem] font-medium tracking-[-0.02em]">
                        {domain.label}
                      </span>
                      <span className="hidden text-xs leading-relaxed text-muted-foreground/75 sm:block">
                        {domain.title}
                      </span>
                    </span>
                    <span
                      className="absolute inset-x-4 bottom-0 h-px origin-left transition-transform duration-500 sm:inset-x-5"
                      style={{
                        backgroundColor: domain.accent,
                        transform: selected ? "scaleX(1)" : "scaleX(0)",
                        opacity: 0.75,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div
              key={active.id}
              id={`expertise-panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`expertise-tab-${active.id}`}
              tabIndex={0}
              className="domain-panel relative mt-2 grid gap-8 overflow-hidden rounded-[1.4rem] border border-white/[0.07] bg-[#070b16]/75 p-6 outline-none focus-visible:ring-2 focus-visible:ring-primary/70 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10"
            >
              <div
                className="pointer-events-none absolute -top-28 -left-20 size-72 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: active.accent }}
                aria-hidden="true"
              />

              <div className="relative lg:col-span-7">
                <div className="flex items-center gap-3 font-mono text-[0.6rem] tracking-[0.2em] uppercase">
                  <ActiveIcon
                    className="size-4"
                    style={{ color: active.accent }}
                    aria-hidden="true"
                  />
                  <span style={{ color: active.accent }}>{active.index}</span>
                  <span className="h-px w-7 bg-white/15" aria-hidden="true" />
                  <span className="text-muted-foreground/65">
                    {active.label} domain
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2rem]">
                  {active.title}
                </h3>
                <p className="mt-3 max-w-xl font-display text-lg leading-snug font-medium tracking-[-0.02em] text-foreground/85 sm:text-xl">
                  {active.tagline}
                </p>
                <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-muted-foreground">
                  {active.summary}
                </p>

                <div className="mt-8">
                  <p className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                    Tools in rotation
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {active.tools.map((tool) => (
                      <li
                        key={tool}
                        className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-foreground/80 transition-colors duration-300 hover:border-white/20 hover:text-foreground"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="relative flex flex-col gap-4 lg:col-span-5">
                <div className="hud-frame rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                  <p className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                    In practice
                  </p>
                  <ul className="mt-4 space-y-3.5">
                    {active.signals.map((signal) => (
                      <li
                        key={signal}
                        className="flex items-start gap-3 text-sm leading-snug text-foreground/85"
                      >
                        <span
                          className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${active.accent} 16%, transparent)`,
                            color: active.accent,
                          }}
                          aria-hidden="true"
                        >
                          <Check className="size-2.5" strokeWidth={3} />
                        </span>
                        {signal}
                      </li>
                    ))}
                  </ul>
                </div>

                <blockquote className="relative m-0 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                  <span
                    className="pointer-events-none absolute top-1 right-4 font-display text-6xl leading-none text-white/[0.07]"
                    aria-hidden="true"
                  >
                    &ldquo;
                  </span>
                  <p className="relative font-display text-[1.05rem] leading-relaxed text-foreground/90">
                    {active.proof}
                  </p>
                  <footer className="mt-3 font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/55 uppercase">
                    Operating principle
                  </footer>
                </blockquote>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
