"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { clamp } from "@/lib/utils";
import { setUniverseScroll } from "@/lib/universe-scroll";

/**
 * Global scroll progress bar. Also feeds scroll metrics to the WebGL camera
 * and gently dims the universe layer once the hero is behind the visitor.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const scrollTop = window.scrollY;
      const viewport = window.innerHeight || 1;
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - viewport,
      );
      const progress = clamp(scrollTop / scrollable);
      const hero = clamp(scrollTop / viewport);

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }

      setUniverseScroll(progress, hero);

      const layer = document.querySelector<HTMLElement>(".universe-layer");
      if (layer) {
        layer.style.opacity = String(clamp(1 - hero * 0.38, 0.6, 1));
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(document.body);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={barRef} className="scroll-progress__bar" />
    </div>
  );
}
