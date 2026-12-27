import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";

import { CommandTriggerButton } from "@/components/shared/command-trigger-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Signal lost — Page not found",
  description: "This coordinate does not exist in the NEXORA UNIVERSE.",
};

export default function NotFound() {
  return (
    <section className="pointer-events-auto relative z-10 flex flex-1 items-center overflow-hidden px-5 pt-32 pb-24 sm:px-8 sm:pt-36">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">
            <span className="text-foreground/40">404</span>
            <span className="text-primary/50">/</span>
            Signal lost
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.94] font-bold tracking-[-0.05em] text-foreground">
            This coordinate
            <br />
            <span className="text-aurora">isn&apos;t on the map.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
            The page you were looking for may have drifted out of orbit, been
            renamed, or never existed in this universe. Let&apos;s get you back
            to familiar stars.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/">
                <Home aria-hidden="true" />
                Return home
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/#missions">
                <Compass aria-hidden="true" />
                Browse missions
              </Link>
            </Button>
            <CommandTriggerButton label="Quick jump" className="h-13 px-5" />
          </div>

          <p className="mt-8 inline-flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.18em] text-muted-foreground/60 uppercase">
            <Search className="size-3.5 text-primary/70" aria-hidden="true" />
            Or press Ctrl / ⌘ + K to search the universe
          </p>
        </div>

        <div className="lg:col-span-5" aria-hidden="true">
          <div className="glass-panel relative mx-auto grid aspect-square w-full max-w-md place-items-center overflow-hidden rounded-full">
            <div className="panel-grid absolute inset-0 opacity-40" />
            <div className="absolute inset-8 rounded-full border border-dashed border-white/10" />
            <div className="absolute inset-16 rounded-full border border-primary/20" />
            <div className="orbit-ring inset-6" />
            <div className="orbit-ring orbit-ring--spin inset-16 border-accent/25" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(99,230,255,0.18),transparent_58%)]" />

            <div className="relative flex flex-col items-center text-center">
              <span className="font-display text-[5.5rem] leading-none font-bold tracking-[-0.06em] text-foreground sm:text-[7rem]">
                4<span className="text-primary">0</span>4
              </span>
              <span className="mt-3 rounded-full border border-white/10 bg-[#060a16]/80 px-4 py-1.5 font-mono text-[0.6rem] tracking-[0.22em] text-muted-foreground uppercase">
                Unknown coordinates
              </span>
            </div>

            <span className="absolute top-10 right-12 size-2 rounded-full bg-[#ffc86b] shadow-[0_0_16px_rgba(255,200,107,0.9)]" />
            <span className="absolute bottom-16 left-12 size-1.5 rounded-full bg-primary shadow-[0_0_14px_rgba(99,230,255,0.9)]" />
          </div>
        </div>
      </div>

      <Link
        href="/"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[0.6rem] tracking-[0.2em] text-muted-foreground/55 uppercase transition-colors hover:text-primary sm:inline-flex"
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
        Back to the known universe
      </Link>
    </section>
  );
}
