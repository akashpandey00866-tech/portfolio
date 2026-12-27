"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";

interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

export function CopyEmailButton({ email, className }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2400);
    return () => window.clearTimeout(timeout);
  }, [status]);

  const handleCopy = async () => {
    const copied = await copyText(email);
    setStatus(copied ? "copied" : "error");
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={handleCopy}
        className={className}
        aria-label={`Copy email address ${email}`}
      >
        {status === "copied" ? (
          <Check className="text-emerald-300" aria-hidden="true" />
        ) : (
          <Copy aria-hidden="true" />
        )}
        {status === "copied"
          ? "Copied"
          : status === "error"
            ? "Copy failed"
            : "Copy email"}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? "Email address copied to the clipboard."
          : status === "error"
            ? "Could not copy automatically. Please select the email address manually."
            : ""}
      </span>
    </>
  );
}
