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
    document.cookie = "nx-owner-visits=off; Path=/; Max-Age=0; SameSite=Lax";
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
function notifyOwner(result: string) {
  if (
    !document.cookie.split("; ").includes("nx-owner-visits=on") ||
    !("BroadcastChannel" in window)
  )
    return;
  const channel = new BroadcastChannel("portfolio-visit");
  channel.postMessage(result);
  channel.close();
}
function stored(key: string): unknown[] {
  try {
    const store = key === "nx-session" ? sessionStorage : localStorage;
    const data = JSON.parse(store.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function validId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}
function validSource(value: unknown): value is Batch["source"] {
  return (
    typeof value === "string" &&
    ["Direct", "Internal", "Search", "Social", "Referral"].includes(value)
  );
}
function begin(page: string, permission: string) {
  if (!crypto.randomUUID) return notifyOwner("failed");
  const [prev, stamp, ref] = stored("nx-session");
  const reuse =
    validId(prev) &&
    typeof stamp === "number" &&
    Date.now() - stamp < 1800000 &&
    validSource(ref);
  const batch: Batch = {
    sid: reuse ? prev : crypto.randomUUID(),
    visitor: null,
    events: [],
    source: reuse ? ref : source(),
    device:
      innerWidth < 640 ? "Mobile" : innerWidth < 1024 ? "Tablet" : "Desktop",
  };
  let lastSent = Date.now();
  const remember = () => {
    try {
      sessionStorage.setItem(
        "nx-session",
        JSON.stringify([batch.sid, Date.now(), batch.source]),
      );
    } catch {
      /* Keep the current in-memory session. */
    }
  };
  remember();
  if (permission === "returning") {
    const [id, expires] = stored("nx-visitor");
    batch.visitor =
      validId(id) && typeof expires === "number" && expires > Date.now()
        ? id
        : crypto.randomUUID();
    if (batch.visitor !== id)
      try {
        localStorage.setItem(
          "nx-visitor",
          JSON.stringify([batch.visitor, Date.now() + 2592000000]),
        );
      } catch {
        batch.visitor = null;
      }
  }
  let stopped = false,
    seconds = 0,
    last = performance.now();
  function flush() {
    if (choice() !== permission || !batch.events.length) return;
    if (Date.now() - lastSent >= 1800000) batch.sid = crypto.randomUUID();
    lastSent = Date.now();
    const view = batch.events.slice(0, 25).some((e) => e.kind === "page_view");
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
    })
      .then((response) => {
        if (view)
          notifyOwner(response.headers.get("X-Analytics-Result") || "failed");
      })
      .catch(() => {
        if (view) notifyOwner("failed");
      });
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
    permission = useSyncExternalStore(
      subscribe,
      () =>
        document.cookie.split("; ").includes("nx-owner-visits=off")
          ? "off"
          : choice(),
      () => "",
    );
  const [enabled, enable] = useState(false);
  useEffect(() => {
    if (
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return;
    fetch("/api/events", { referrerPolicy: "no-referrer" })
      .then((r) => r.json())
      .then((d) => {
        enable(d.enabled === true);
        if (!d.enabled) notifyOwner("disabled");
      })
      .catch(() => notifyOwner("failed"));
  }, []);
  useEffect(() => {
    if (!enabled || !permission || permission === "off") return;
    try {
      const stop = begin(
        page.startsWith("/skills/") ? "/skills" : page,
        permission,
      );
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
      notifyOwner("failed");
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
