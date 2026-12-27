import type { CSSProperties } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { CommandTriggerButton } from "@/components/shared/command-trigger-button";
import { Button } from "@/components/ui/button";
import { heroStats, siteConfig } from "@/data/portfolio";

function delay(ms: number) {
  return { "--hero-delay": `${ms}ms` } as CSSProperties;
}

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative">
      <div className="hero-shell pointer-events-none">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="hero-copy pointer-events-auto">
            <div
              className="hero-in flex flex-wrap items-center gap-x-4 gap-y-2.5"
              style={delay(40)}
            >
              <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-300/20 bg-emerald-300/[0.06] px-3.5 py-1.5 font-mono text-[0.6rem] tracking-[0.16em] text-emerald-200/90 uppercase">
                <span className="status-dot" aria-hidden="true" />
                {siteConfig.availability}
              </span>
              <span className="font-mono text-[0.6rem] tracking-[0.24em] text-primary/70 uppercase">
                Interactive 3D · Portfolio 2026
              </span>
            </div>

            <div className="hero-in mt-7" style={delay(110)}>
              <p className="eyebrow">
                {siteConfig.name} · Full-stack engineer &amp; creative
                technologist
              </p>
            </div>

            <h1
              id="hero-title"
              className="hero-in mt-4"
              style={delay(180)}
            >
              <span className="hero-title block">
                <span className="text-aurora block">Nexora</span>
                <span className="block text-foreground/95">
                  Universe<span className="text-primary">.</span>
                </span>
              </span>
            </h1>

            <p
              className="hero-in mt-6 max-w-lg font-display text-[1.35rem] leading-[1.25] font-medium tracking-[-0.025em] text-foreground sm:text-[1.65rem]"
              style={delay(250)}
            >
              Explore My Universe of{" "}
              <span className="text-gradient-warm">Innovation.</span>
            </p>

            <p
              className="hero-in mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base"
              style={delay(310)}
            >
              I&apos;m {siteConfig.name} — a full-stack engineer and creative
              technologist turning ambitious ideas into fast, accessible,
              spatial products. Every mission here started with one question:{" "}
              <span className="text-foreground/90">
                what if software felt alive?
              </span>
            </p>

            <div
              className="hero-in mt-8 flex flex-wrap items-center gap-3"
              style={delay(380)}
            >
              <Button asChild size="lg">
                <a href="#missions">
                  Explore missions
                  <ArrowDownRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href="#contact">
                  Start a conversation
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
              <CommandTriggerButton className="hidden sm:inline-flex" />
            </div>

            <dl
              className="hero-in mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-4 sm:gap-x-5"
              style={delay(460)}
            >
              {heroStats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block font-display text-[1.75rem] leading-none font-semibold tracking-[-0.04em] text-foreground">
                      {stat.value}
                    </span>
                    <span className="mt-2 block font-mono text-[0.58rem] leading-[1.55] tracking-[0.13em] text-muted-foreground/80 uppercase">
                      {stat.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <div
              className="hero-in mt-10 hidden items-center gap-3 sm:flex"
              style={delay(540)}
            >
              <span className="scroll-cue" aria-hidden="true" />
              <span className="font-mono text-[0.6rem] tracking-[0.22em] text-muted-foreground/60 uppercase">
                Scroll to explore the universe
              </span>
            </div>
          </div>
        </div>

        <p className="sr-only">
          An interactive 3D model of the NEXORA core appears alongside this
          introduction. Each orbiting light beacons links to one of the six
          selected missions listed in the missions section below.
        </p>

        {/* Decorative HUD framing — desktop only */}
        <div
          className="pointer-events-none absolute top-24 right-8 hidden text-right xl:block"
          aria-hidden="true"
        >
          <p className="hud-label">Nexora core · live render</p>
          <div className="mt-2 flex items-center justify-end gap-2">
            <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.85)]" />
            <span className="font-mono text-[0.62rem] tracking-[0.18em] text-foreground/70 uppercase">
              Orbit stable
            </span>
          </div>
          <div className="mt-4 ml-auto h-12 w-px bg-gradient-to-b from-primary/55 to-transparent" />
        </div>

        <div
          className="pointer-events-none absolute right-8 bottom-8 hidden items-center gap-3 2xl:flex"
          aria-hidden="true"
        >
          <div className="glass-soft rounded-full px-4 py-2.5">
            <p className="font-mono text-[0.58rem] tracking-[0.18em] text-foreground/70 uppercase">
              Click a glowing beacon to open a mission
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
