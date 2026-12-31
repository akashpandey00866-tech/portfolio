"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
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
  return document.cookie.split("; ").includes("nx-owner-visits=off")
    ? "off"
    : "on";
}
export function VisitControl() {
  const state = useSyncExternalStore(subscribe, status, () => "");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("portfolio-visit");
    channel.onmessage = ({ data }) => {
      if (data === "saved") {
        setNotice(
          "Visit saved in Supabase. Include today in your date range to see it.",
        );
        window.dispatchEvent(new Event("nx:visit-saved"));
      } else
        setNotice(
          data === "skipped"
            ? "Visit excluded by browser privacy or tracking rules."
            : data === "disabled"
              ? "Collection is paused or unavailable."
              : "Visit could not be confirmed. Check your connection and try again.",
        );
    };
    return () => channel.close();
  }, []);
  useEffect(() => {
    if (notice !== "Waiting for the portfolio to load...") return;
    const timer = setTimeout(
      () =>
        setNotice(
          "No confirmation yet. Refresh the report or check browser privacy settings.",
        ),
      15000,
    );
    return () => clearTimeout(timer);
  }, [notice]);
  if (!state) return null;
  if (state === "blocked")
    return <p>Global Privacy Control excludes this browser from analytics.</p>;
  const active = state === "on";
  function openPortfolio() {
    if (state === "consent")
      document.cookie = "nx-consent=session; Path=/; SameSite=Lax";
    document.cookie = "nx-owner-visits=on; Path=/; SameSite=Lax";
    window.dispatchEvent(new Event("nx:consent"));
    setNotice("Waiting for the portfolio to load...");
  }
  return (
    <div className="signal-strip">
      <span>
        {active
          ? "Your public page views count. Admin pages are excluded."
          : "Your visits are currently excluded."}
      </span>
      <a href="/" target="_blank" rel="noopener" onClick={openPortfolio}>
        {active
          ? "Open portfolio and count this visit"
          : "Allow session analytics and open portfolio"}
      </a>
      {active && (
        <button
          type="button"
          onClick={() => {
            document.cookie = "nx-owner-visits=off; Path=/; SameSite=Lax";
            setNotice("");
            window.dispatchEvent(new Event("nx:consent"));
          }}
        >
          Exclude my visits this session
        </button>
      )}
      {notice && <span role="status">{notice}</span>}
    </div>
  );
}
