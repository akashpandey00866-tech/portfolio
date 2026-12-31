"use client";
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { choice, subscribe } from "../analytics";

export const Reports = dynamic(
  () => import("./reports").then((m) => m.Reports),
  {
    ssr: false,
    loading: ({ error }) =>
      error ? (
        <p role="alert">
          Charts could not load. Reload this page to try again.
        </p>
      ) : (
        <p role="status">Loading charts...</p>
      ),
  },
);
function status() {
  if (
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    return "blocked";
  if (!["session", "returning"].includes(choice())) return "consent";
  return document.cookie.split("; ").includes("nx-owner-visits=on")
    ? "on"
    : "off";
}
export function VisitControl() {
  const state = useSyncExternalStore(subscribe, status, () => "");
  if (!state) return null;
  if (state === "blocked")
    return <p>Global Privacy Control excludes this browser from analytics.</p>;
  const active = state === "on";
  return (
    <div className="signal-strip">
      {state === "consent" && (
        <span>
          Only visits with consent appear here. You can allow analytics for this
          browser session.
        </span>
      )}
      <button
        aria-pressed={active}
        onClick={() => {
          if (state === "consent")
            document.cookie = "nx-consent=session; Path=/; SameSite=Lax";
          document.cookie =
            "nx-owner-visits=" +
            (active ? "off; Max-Age=0" : "on") +
            "; Path=/; SameSite=Lax" +
            (location.protocol === "https:" ? "; Secure" : "");
          window.dispatchEvent(new Event("nx:consent"));
        }}
      >
        {active
          ? "Stop counting my public visits"
          : state === "consent"
            ? "Allow analytics and count my visits this session"
            : "Count my public visits this session"}
      </button>
      {active && (
        <a href="/" target="_blank" rel="noopener">
          Open portfolio to record a visit
        </a>
      )}
    </div>
  );
}
