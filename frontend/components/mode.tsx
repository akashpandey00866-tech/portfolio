"use client";
import {track} from "@/lib/analytics"
import {
  useState,
  useContext,
  createContext,
  useSyncExternalStore,
} from "react";
const context = createContext(false);
export const useProfessional = () => useContext(context);
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
};
function snapshot() {
  try {
    return localStorage.getItem("nexora-mode") === "professional";
  } catch {
    return false;
  }
}
export function Mode({ children }: { children: React.ReactNode }) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => false);
  const [override, set] = useState<boolean>();
  const professional = override ?? saved;
  return (
    <context.Provider value={professional}>
      <div className={professional ? "professional" : "universe"}>
        <button
          className="mode"
          aria-pressed={professional}
          onClick={() => {
            track("mode",professional?"Universe":"Professional");set(!professional);
            try {
              localStorage.setItem(
                "nexora-mode",
                professional ? "universe" : "professional",
              );
            } catch {}
          }}
        >
          {professional ? "Universe mode" : "Professional mode"}
        </button>
        {children}
      </div>
    </context.Provider>
  );
}
