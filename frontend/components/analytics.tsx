"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { track, type Batch } from "@/lib/analytics";

export function choice() {
  try {
    return (
      document.cookie.match(
        /(?:^|; )nx-consent=(session|returning|off)(?:;|$)/,
      )?.[1] || ""
    );
  } catch {
    return "";
  }
}
export function subscribe(fn: () => void) {
  window.addEventListener("nx:consent", fn);
  window.addEventListener("focus", fn);
  return () => {
    window.removeEventListener("nx:consent", fn);
    window.removeEventListener("focus", fn);
  };
}
function choose(value: string) {
  try {
    document.cookie =
      "nx-consent=" +
      value +
      "; Path=/; SameSite=Lax; Max-Age=2592000" +
      (location.protocol === "https:" ? "; Secure" : "");
    if (value === "off") document.cookie = "nx-owner-visits=off; Path=/; Max-Age=0; SameSite=Lax";
    sessionStorage.removeItem("nx-session");
    localStorage.removeItem("nx-visitor");
  } finally {
    window.dispatchEvent(new Event("nx:consent"));
  }
}
export function Choices() {
  const c = useSyncExternalStore(subscribe, choice, () => "");
  return (
    <div className="controls">
      <button aria-pressed={c === "session"} onClick={() => choose("session")}>
        Session only
      </button>
      <button
        aria-pressed={c === "returning"}
        onClick={() => choose("returning")}
      >
        Allow returning visits
      </button>
      <button aria-pressed={c === "off"} onClick={() => choose("off")}>
        {c && c !== "off" ? "Withdraw consent" : "Decline"}
      </button>
    </div>
  );
}
function source(): Batch["source"] {
  if (!document.referrer) return "Direct";
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) return "Internal";
  if (/google|duckduckgo|bing/.test(host)) return "Search";
  if (/linkedin|instagram|facebook|twitter|^x\.com/.test(host)) return "Social";
  return "Referral";
}
function begin(page: string, permission: string) {
  if (!crypto.randomUUID) return;
  const [prev, stamp, ref] = JSON.parse(
    sessionStorage.getItem("nx-session") || "[]",
  );
  const reuse = prev && Date.now() - stamp < 1800000;
  const batch: Batch = {
    sid: reuse ? prev : crypto.randomUUID(),
    visitor: null,
    events: [],
    source: reuse ? ref : source(),
    device:
      innerWidth < 640 ? "Mobile" : innerWidth < 1024 ? "Tablet" : "Desktop",
  };
  let lastSent = Date.now();
  const remember = () =>
    sessionStorage.setItem(
      "nx-session",
      JSON.stringify([batch.sid, Date.now(), batch.source]),
    );
  remember();
  if (permission === "returning") {
    const [id, expires] = JSON.parse(
      localStorage.getItem("nx-visitor") || "[]",
    );
    batch.visitor = expires > Date.now() ? id : crypto.randomUUID();
    if (batch.visitor !== id)
      localStorage.setItem(
        "nx-visitor",
        JSON.stringify([batch.visitor, Date.now() + 2592000000]),
      );
  }
  let stopped = false,
    seconds = 0,
    last = performance.now();
  function flush() {
    if (choice() !== permission || !batch.events.length) return;
    if (Date.now() - lastSent >= 1800000) batch.sid = crypto.randomUUID();
    lastSent = Date.now();
    const payload = JSON.stringify({
      ...batch,
      events: batch.events.splice(0, 25),
    });
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      referrerPolicy: "origin",
      keepalive: true,
    }).catch(() => {});
    try {
      remember();
    } catch {}
  }
  function record(e: Event) {
    if (stopped || permission !== choice()) return;
    const { kind, detail, value } = (e as CustomEvent).detail;
    batch.events.push({ id: crypto.randomUUID(), page, kind, detail, value });
    if (batch.events.length >= 15 || kind === "inquiry" || document.hidden)
      flush();
  }
  function heartbeat() {
    const now = performance.now();
    if (!document.hidden && document.hasFocus())
      seconds += Math.min((now - last) / 1000, 5);
    last = now;
    if (seconds >= 10 || document.hidden) {
      if (seconds >= 1) track("active", "", Math.round(seconds));
      seconds = 0;
      flush();
    }
  }
  const click = (e: MouseEvent) => {
    const item =
      e.target instanceof Element ? e.target.closest("[data-measure]") : null;
    const kind = item?.getAttribute("data-measure");
    if (
      kind === "demo" ||
      kind === "source" ||
      kind === "resume" ||
      kind === "screenshot"
    )
      track(kind);
  };
  const video = (e: Event) => {
    if (e.target instanceof HTMLVideoElement) track("video", "Played");
  };
  window.addEventListener("nx:event", record);
  document.addEventListener("click", click, true);
  document.addEventListener("play", video, true);
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", heartbeat);
  const timer = setInterval(heartbeat, 3000);
  track("page_view");
  if (page.startsWith("/projects/")) track("project_view");
  if (new URLSearchParams(location.search).get("inquiry") === "received")
    track("inquiry");
  flush();
  return () => {
    stopped = true;
    clearInterval(timer);
    window.removeEventListener("nx:event", record);
    document.removeEventListener("click", click, true);
    document.removeEventListener("play", video, true);
    window.removeEventListener("pagehide", flush);
    document.removeEventListener("visibilitychange", heartbeat);
    if (seconds >= 1)
      batch.events.push({
        id: crypto.randomUUID(),
        kind: "active",
        page,
        value: Math.round(seconds),
        detail: "",
      });
    flush();
  };
}
let measured = false;
export function Analytics() {
  const page = usePathname(),
    permission = useSyncExternalStore(subscribe, choice, () => "");
  const [enabled, enable] = useState(false);
  useEffect(() => {
    if (
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return;
    fetch("/api/events", { referrerPolicy: "no-referrer" })
      .then((r) => r.json())
      .then((d) => enable(d.enabled === true))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!enabled || !permission || permission === "off") return;
    try {
      const stop = begin(page.startsWith("/skills/") ? "/skills" : page, permission);
      if (!measured) {
        measured = true;
        const initial = page;
        void import("web-vitals")
          .then(({ onCLS, onINP, onLCP }) => {
            const send = ({
              name,
              value,
            }: {
              name: "CLS" | "LCP" | "INP";
              value: number;
            }) => {
              if (
                location.pathname === initial &&
                ["session", "returning"].includes(choice())
              )
                track(name, "", Number(value.toFixed(3)));
            };
            onCLS(send);
            onINP(send);
            onLCP(send);
          })
          .catch(() => {});
      }
      return stop;
    } catch {
      return;
    }
  }, [enabled, page, permission]);
  if (!enabled || permission || page === "/privacy") return null;
  return (
    <aside className="consent" aria-label="Optional analytics">
      <strong>Help improve this portfolio?</strong>
      <p>
        Count page visits and interactions. Returning visits use a random ID for
        30 days. <Link href="/privacy">Privacy settings</Link>
      </p>
      <Choices />
    </aside>
  );
}
