"use client";
import { useSyncExternalStore } from "react";
import { Palette } from "lucide-react";
const event = "studio-theme";
function subscribe(fn: () => void) {
  window.addEventListener(event, fn);
  window.addEventListener("focus", fn);
  return () => {
    window.removeEventListener(event, fn);
    window.removeEventListener("focus", fn);
  };
}
function green() {
  return document.cookie.split("; ").includes("studio-color=green");
}
export function ThemeRoom({ children }: { children: React.ReactNode }) {
  const active = useSyncExternalStore(subscribe, green, () => false);
  return (
    <div className="room" data-theme={active ? "green" : "red"}>
      {children}
    </div>
  );
}
export function ThemeSwitch() {
  const active = useSyncExternalStore(subscribe, green, () => false);
  return (
    <button
      type="button"
      className="studio-theme"
      aria-label="Green theme"
      aria-pressed={active}
      title={active ? "Switch to red" : "Switch to green"}
      onClick={() => {
        document.cookie =
          "studio-color=" +
          (active ? "red" : "green") +
          "; Path=/admin; SameSite=Lax; Max-Age=31536000";
        window.dispatchEvent(new Event(event));
      }}
    >
      <Palette size={16} />
      {active ? "Red" : "Green"}
    </button>
  );
}
