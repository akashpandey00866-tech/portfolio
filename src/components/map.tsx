"use client";
import type { Moon } from "@/lib/moons";
import { SolarMap } from "./solar";
import Image from "next/image";
import { track } from "@/lib/analytics";
import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import { UniverseCanvas } from "./three/UniverseCanvas";
import { planetFor } from "@/lib/planet";
import { getAudioPreference, playTone, setAudioPreference } from "@/lib/sound";
import { useProfessional } from "./mode";
import { useExperience } from "./providers/experience-provider";
import type { Project } from "@/data/portfolio";
const core = [
  {
    id: "Nexora",
    title: "Nexora",
    settings: {
      ...planetFor("NX"),
      style: "ocean" as const,
      base: "#064E3B",
      land: "#00D9A3",
      rings: true,
      radius: 1,
      atmosphere: 0.85,
    },
  },
];
export function MapStage({moons}:{moons:(Moon|null)[]}) {
  const [map, setMap] = useState(true),

    [intro, play] = useState(false),
    [blackHole, setBlackHole] = useState(false),
    [resetKey, setResetKey] = useState(0);
  const audioSaved = useSyncExternalStore(
    (fn) => {
      window.addEventListener("nx:audio", fn);
      return () => window.removeEventListener("nx:audio", fn);
    },
    getAudioPreference,
    () => false,
  );
  const professional = useProfessional();
  const { motionEnabled } = useExperience();
  useEffect(() => {
    if (!intro) return;
    try {
      localStorage.setItem("nexora-intro-seen", "1");
    } catch {}
    const t = setTimeout(() => {
      track("intro", "Completed");
      play(false);
    }, 3400);
    return () => clearTimeout(t);
  }, [intro]);
  useEffect(()=>{
    if(!map)return;

    const close=(event:KeyboardEvent)=>{if(event.key==="Escape" && !document.querySelector("dialog[open]") && (event.target as Element)?.closest?.("#universe"))setMap(false)};
    window.addEventListener("keydown",close);
    return ()=>window.removeEventListener("keydown",close);
  },[map]);
  if (professional) return null;
  return (
    <div className={map ? "stage exploring" : "stage"} id="universe">
      {intro && motionEnabled && (
        <div className="arrival" aria-hidden="true">
          NEXORA
        </div>
      )}
      {map ? <SolarMap moons={moons}/> : <div className="space hero-planet" title="Drag to rotate">
        <UniverseCanvas
          hero
          bodies={core}
          blackHole={blackHole}
          resetKey={resetKey}
          select={() => {
            track("planet", "Navigation");
            playTone("select");
            setBlackHole(false);
            setMap(true);
          }}
          focus={-1}
          intro={intro}
        />
      </div>}
      <div className="controls">
        <button
          onClick={() => {
            playTone("toggle");
            setBlackHole(false);

            setResetKey((k) => k + 1);
            setMap(!map);
            play(false);
          }}
        >
          {map ? "3D planet" : "Explore orbit"}
        </button>
        {!map && (
          <button
            aria-pressed={blackHole}
            onClick={() => {
              playTone("toggle");
              play(false);
              setBlackHole(!blackHole);
              setResetKey((k) => k + 1);
            }}
          >
            {blackHole ? "Show planet" : "Black hole"}
          </button>
        )}
        {!map && motionEnabled && (
          <button
            onClick={() => {
              track("intro", intro ? "Skipped" : "Started");
              if (!intro) playTone("intro");
              setBlackHole(false);
              play(!intro);
            }}
          >
            {intro ? "Skip intro" : "Play intro"}
          </button>
        )}
        <button
          aria-pressed={audioSaved}
          onClick={() => {
            setAudioPreference(!audioSaved);
            window.dispatchEvent(new Event("nx:audio"));
            if (!audioSaved) playTone("toggle");
          }}
        >
          {audioSaved ? "Sound on" : "Sound off"}
        </button>
        {blackHole && (
          <button
            onClick={() => {

              setResetKey((k) => k + 1);
            }}
          >
            Reset camera
          </button>
        )}
      </div>

    </div>
  );
}
export function Galaxy({ projects }: { projects: Project[] }) {
  const [focus, set] = useState(-1),
    [page, turn] = useState(0),
    [resetKey, setResetKey] = useState(0);
  const bodies = useMemo(
    () =>
      projects
        .slice(page * 8, page * 8 + 8)
        .map((p) => ({
          title: p.title,
          id: p.slug,
          settings: p.planet ?? { ...planetFor(p.slug, p.category), symbol: p.slug === "orbit-analytics" ? "black-hole" as const : p.slug === "lumen-commerce" ? "asteroid" as const : "planet" as const },
        })),
    [projects, page],
  );
  const p = focus >= 0 ? projects[page * 8 + focus] : null;
  return (
    <div className="galaxy">
      <div className="space">
        <UniverseCanvas
          bodies={bodies}
          focus={focus}
          resetKey={resetKey}
          select={(i) => {
            track("planet", "Project");
            playTone("select");
            set(i);
          }}
        />
      </div>
      <div>
        <div className="controls">
          <p className="w-full text-sm text-slate-300">Pick a planet or project name to see the design and read how it was built.</p>
          {bodies.map((b, i) => (
            <button
              key={b.id}
              onClick={() => {
                track("planet", "Project");
                playTone("select");
                set(i);
              }}
              aria-pressed={focus === i}
            >
              {b.title} · {b.settings.symbol.replace("-", " ")}
            </button>
          ))}
          <button
            onClick={() => {
              set(-1);
              setResetKey((k) => k + 1);
            }}
          >
            Reset camera
          </button>
          {projects.length > 8 && (
            <button
              onClick={() => {
                turn((page + 1) % Math.ceil(projects.length / 8));
                set(-1);
              }}
            >
              More projects
            </button>
          )}
        </div>
        {p && (
          <article aria-live="polite">
            <a href={"/projects/" + p.slug} aria-label={"Open " + p.title + " case study"}>
              <Image src={p.cover} width={800} height={450} unoptimized alt={p.title + " preview"} className="mb-3 max-h-60 w-full rounded-xl bg-black/40 object-contain" />
              <h3>{p.title} ↗</h3>
            </a>
            <p>
              {p.category} · {p.stack.join(" / ")}
            </p>
            <p>{p.summary}</p>
            {(p.problem || p.challenge) && <p className="mt-3 line-clamp-3"><strong>Challenge</strong> · {p.problem || p.challenge}</p>}
            {(p.solution || p.outcome) && <p className="mt-2 line-clamp-3"><strong>{p.solution ? "Solution" : "Outcome"}</strong> · {p.solution || p.outcome}</p>}
            <a href={"/projects/" + p.slug}>View case study →</a>
          </article>
        )}
      </div>
    </div>
  );
}
