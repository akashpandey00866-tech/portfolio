"use client";

import { Pause, Play } from "lucide-react";

import { useExperience } from "@/components/providers/experience-provider";
import { cn } from "@/lib/utils";

interface MotionToggleProps {
  className?: string;
}

/**
 * Lets visitors pause every ambient animation — including the WebGL universe —
 * without changing their operating-system settings.
 */
export function MotionToggle({ className }: MotionToggleProps) {
  const { motionEnabled, toggleMotion } = useExperience();
  const label = motionEnabled
    ? "Pause ambient motion"
    : "Enable ambient motion";

  return (
    <button
      type="button"
      onClick={toggleMotion}
      aria-pressed={motionEnabled}
      aria-label={label}
      title={`${label} (also available in the command deck)`}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground transition-[color,border-color,background-color] duration-300 outline-none hover:border-primary/35 hover:bg-white/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/70",
        className,
      )}
    >
      {motionEnabled ? (
        <Pause className="size-3.5" aria-hidden="true" />
      ) : (
        <Play className="ml-0.5 size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
