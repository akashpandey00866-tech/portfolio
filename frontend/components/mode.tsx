"use client";
import {identityDefaults,type Identity} from "@/lib/local-sections";
import {track} from "@/lib/analytics"
import {
  useState,
  useContext,
  createContext,
  useSyncExternalStore,
} from "react";
const profile=createContext({...identityDefaults,name:"Akash Pandey"});
export const useProfile=()=>useContext(profile);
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
export function Mode({ children,identity=identityDefaults,name="Akash Pandey" }: { children: React.ReactNode;identity?:Identity;name?:string }) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => false);
  const [override, set] = useState<boolean>();
  const professional = override ?? saved;
  return (
    <profile.Provider value={{...identity,name}}><context.Provider value={professional}>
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
    </context.Provider></profile.Provider>
  );
}
