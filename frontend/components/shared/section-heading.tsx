import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
  titleId?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  className,
  titleId,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-5",
        centered && "mx-auto items-center text-center",
        className,
      )}
    >
      <Reveal>
        <p
          className={cn(
            "eyebrow",
            centered && "after:h-px after:w-7 after:bg-gradient-to-l after:from-transparent after:to-current",
          )}
        >
          <span className="text-foreground/40">{index}</span>
          <span className="text-primary/50">/</span>
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={70}>
        <h2 id={titleId} className="section-title text-foreground">
          {title}
        </h2>
      </Reveal>
      {description ? (
        <Reveal delay={140}>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-[1.05rem]">
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
