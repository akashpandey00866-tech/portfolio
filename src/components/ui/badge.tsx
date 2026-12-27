import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "border-primary/25 bg-primary/[0.08] text-primary",
        secondary:
          "border-white/10 bg-white/[0.045] text-muted-foreground",
        outline: "border-white/15 bg-transparent text-foreground/80",
        accent:
          "border-accent/30 bg-accent/[0.09] text-accent",
        success:
          "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
