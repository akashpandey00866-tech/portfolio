"use client";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { openCommandPalette } from "@/lib/command";
import { cn } from "@/lib/utils";

interface CommandTriggerButtonProps {
  label?: string;
  variant?: "ghost" | "secondary" | "outline";
  className?: string;
}

export function CommandTriggerButton({
  label = "Quick jump",
  variant = "ghost",
  className,
}: CommandTriggerButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={openCommandPalette}
      className={cn("h-11 gap-2 px-4", className)}
    >
      <Search aria-hidden="true" />
      {label}
      <kbd className="ml-1 inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-black/25 px-1.5 py-0.5 font-mono text-[0.6rem] font-normal text-muted-foreground">
        <span className="platform-mod">⌘</span>
        <span className="platform-pc">Ctrl</span>
        <span>K</span>
      </kbd>
    </Button>
  );
}
