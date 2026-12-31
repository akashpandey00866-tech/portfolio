"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
export function Refresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  useEffect(() => {
    const refresh = () => {
      if (
        !document.hidden &&
        !document.querySelector(
          document.querySelector(".analytics-studio")
            ? ".telemetry-settings form[data-edited]"
            : "form:focus-within, details[open], form[data-edited]",
        )
      )
        start(() => router.refresh());
    };
    const markEdited = (event: Event) => {
      const field = event.target;
      if (field instanceof HTMLElement)
        field.closest("form")?.setAttribute("data-edited", "true");
    };
    document.addEventListener("input", markEdited);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("nx:visit-saved", refresh);
    const timer = setInterval(refresh, seconds * 1000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("nx:visit-saved", refresh);
      clearInterval(timer);
      document.removeEventListener("input", markEdited);
    };
  }, [router, seconds]);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => start(() => router.refresh())}
    >
      <RefreshCw size={15} />
      {busy ? "Updating..." : "Refresh"}
    </button>
  );
}
