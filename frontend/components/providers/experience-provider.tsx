"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "nexora-motion";
const QUERY = "(prefers-reduced-motion: reduce)";

interface ExperienceContextValue {
  /** Whether ambient motion (CSS animations and the WebGL universe) is enabled. */
  motionEnabled: boolean;
  /** False until hydration has completed and client preferences can be trusted. */
  ready: boolean;
  setMotionEnabled: (enabled: boolean) => void;
  toggleMotion: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

/* -------------------------------------------------------------------------- */
/*  Hydration flag (server snapshot: false, client snapshot: true)            */
/* -------------------------------------------------------------------------- */

const subscribeNoop = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

/* -------------------------------------------------------------------------- */
/*  Motion preference store (localStorage + system media query)               */
/* -------------------------------------------------------------------------- */

type StoredMotion = "on" | "off" | null;

/** Keeps the preference working for the session even if storage is blocked. */
let sessionPreference: StoredMotion = null;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

function readStoredPreference(): StoredMotion {
  if (sessionPreference) return sessionPreference;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch {
    // Storage can be unavailable in private / hardened browser contexts.
  }
  return null;
}

function readMotionSnapshot() {
  const stored = readStoredPreference();
  if (stored) return stored === "on";
  return !window.matchMedia(QUERY).matches;
}

const getServerMotionSnapshot = () => true;

function subscribeMotion(listener: () => void) {
  const media = window.matchMedia(QUERY);

  const onSystemChange = () => {
    // readMotionSnapshot() ignores system changes when a preference is stored.
    emitChange();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    // Another tab changed the preference — drop this tab's session override.
    sessionPreference = null;
    emitChange();
  };

  listeners.add(listener);
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}

function writeMotionPreference(enabled: boolean) {
  sessionPreference = enabled ? "on" : "off";
  try {
    window.localStorage.setItem(STORAGE_KEY, sessionPreference);
  } catch {
    // The preference still applies for this session if storage is blocked.
  }
  emitChange();
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    subscribeNoop,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );
  const motionEnabled = useSyncExternalStore(
    subscribeMotion,
    readMotionSnapshot,
    getServerMotionSnapshot,
  );

  // Reflect the resolved preference on <html> for CSS-driven motion rules.
  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("motion-off", !motionEnabled);
  }, [motionEnabled, ready]);

  const setMotionEnabled = useCallback((enabled: boolean) => {
    writeMotionPreference(enabled);
  }, []);

  const toggleMotion = useCallback(() => {
    writeMotionPreference(!readMotionSnapshot());
  }, []);

  const value = useMemo(
    () => ({ motionEnabled, ready, setMotionEnabled, toggleMotion }),
    [motionEnabled, ready, setMotionEnabled, toggleMotion],
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) {
    throw new Error("useExperience must be used inside <ExperienceProvider>.");
  }
  return context;
}
