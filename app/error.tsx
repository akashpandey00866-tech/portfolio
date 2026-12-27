"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("NEXORA: unexpected application error", error);
  }, [error]);

  return (
    <section className="pointer-events-auto relative z-10 flex flex-1 items-center px-5 pt-32 pb-24 sm:px-8">
      <div className="glass-panel hud-frame mx-auto w-full max-w-2xl rounded-[2rem] p-7 text-center sm:p-12">
        <span
          className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive"
          aria-hidden="true"
        >
          <TriangleAlert className="size-6" />
        </span>
        <p className="eyebrow mt-7 before:hidden">Turbulence detected</p>
        <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-foreground">
          A micrometeorite hit this page.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          Something went wrong while rendering this view. Your data is safe —
          try re-entering orbit, or head back to the home page.
        </p>
        {error.digest ? (
          <p className="mt-4 font-mono text-[0.6rem] tracking-[0.16em] text-muted-foreground/55 uppercase">
            Reference · {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" size="lg" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Try again
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/">
              <Home aria-hidden="true" />
              Return home
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
