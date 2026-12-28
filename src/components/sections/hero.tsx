import type { CSSProperties } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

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
                {siteConfig.name}
              </span>
            </div>

            <h1 id="hero-title" className="hero-in mt-4" style={delay(180)}>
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
              Software projects and{" "}
              <span className="text-gradient-warm">case studies.</span>
            </p>

            <p
              className="hero-in mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base"
              style={delay(310)}
            >
              I’m Akash Pandey, a second-year B.Tech student at AKTU in Ghaziabad. Choose Explore orbit to visit each section, or scroll down to see my projects.
            </p>

            <div
              className="hero-in mt-8 flex flex-wrap items-center gap-3"
              style={delay(380)}
            >
              <Button asChild size="lg">
                <a href="#missions">
                  View projects
                  <ArrowDownRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href="#contact">
                  Contact me
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            </div>

            <dl
              className="hero-in mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-2 sm:gap-x-5"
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
                Scroll to browse projects
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
