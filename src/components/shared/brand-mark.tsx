import Link from "next/link";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("size-9", className)}
    >
      <circle
        cx="24"
        cy="24"
        r="20.5"
        fill="rgba(99,230,255,0.06)"
        stroke="rgba(160,180,255,0.28)"
        strokeWidth="1"
      />
      <path
        d="M15.5 33V15l17 18V15"
        stroke="#63e6ff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38.6 11.6c4.4 6.3 5.3 12.4 3.8 17.9"
        stroke="#b4a2ff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="41.6" cy="12.6" r="1.9" fill="#ffc86b" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  onClick?: () => void;
}

export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="NEXORA UNIVERSE — home"
      className={cn(
        "group inline-flex shrink-0 items-center gap-3 rounded-xl outline-none",
        className,
      )}
    >
      <BrandMark className="size-9 transition-transform duration-700 group-hover:rotate-[22deg]" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.02rem] font-bold tracking-[0.24em] text-foreground">
          NEXORA
        </span>
        <span className="mt-1.5 font-mono text-[0.5rem] font-medium tracking-[0.46em] text-primary/70">
          UNIVERSE
        </span>
      </span>
    </Link>
  );
}
