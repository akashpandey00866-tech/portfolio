"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationFeedback() {
  const path = usePathname();
  const search = useSearchParams().toString();
  const [message, setMessage] = useState("");
  const clear = useRef(() => {});
  useEffect(() => {
    clear.current();
  }, [path, search]);
  useEffect(() => {
    let target: HTMLElement | null = null;
    let timer = 0;
    const reset = () => {
      clearTimeout(timer);
      target?.removeAttribute("data-opening");
      target = null;
      setMessage("");
    };
    clear.current = reset;
    function show(element: HTMLElement, label: string) {
      reset();
      target = element;
      target.dataset.opening = "true";
      setMessage(label);
      timer = window.setTimeout(reset, 30000);
    }
    function click(event: MouseEvent) {
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest("a");
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.origin !== location.origin ||
        link.pathname + link.search === location.pathname + location.search
      )
        return;
      show(link, "Opening " + (link.textContent?.trim() || "page"));
    }
    function submit(event: SubmitEvent) {
      if (!event.submitter || !(event.target instanceof HTMLFormElement))
        return;
      const form = event.target;
      if (form.closest("[aria-busy]") || form.target) return;
      show(
        event.submitter,
        (event.submitter.textContent?.trim() || "Working") + "...",
      );
    }
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    window.addEventListener("pageshow", reset);
    return () => {
      clearTimeout(timer);
      target?.removeAttribute("data-opening");
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
      window.removeEventListener("pageshow", reset);
    };
  }, []);
  return message ? (
    <div role="status" className="room-progress">
      {message}
    </div>
  ) : null;
}
