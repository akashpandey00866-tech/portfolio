"use client";
import {track} from "@/lib/analytics"
import { useState, useEffect, useMemo } from "react";
import { UniverseCanvas } from "./three/UniverseCanvas";
import { planetFor } from "@/lib/planet";
import { useProfessional } from "./mode";
import { useExperience } from "./providers/experience-provider";
import type { Project } from "@/data/portfolio";
const destinations = [
  ["Genesis", "About", "about"],
  ["Titan", "Projects", "missions"],
  ["Nexus", "Skills", "expertise"],
  ["Chronos", "Experience", "journey"],
  ["Orion", "Services", "services"],
  ["Quantum", "Innovation", "innovation"],
  ["Atlas", "Resume", "resume"],
  ["Horizon", "Contact", "contact"],
];
const planets = destinations.map(([id, title]) => ({
  id,
  title,
  settings: planetFor(id),
}));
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
export function MapStage() {
  const [map, setMap] = useState(false),
    [focus, setFocus] = useState(-1),
    [intro, play] = useState(false);
  const professional = useProfessional();
  const { motionEnabled } = useExperience();
  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => {track("intro","Completed");play(false)}, 3400);
    return () => clearTimeout(t);
  }, [intro]);
  if (professional) return null;
  return (
    <div className="stage" id="universe">
      {intro && motionEnabled && (
        <div className="arrival" aria-hidden="true">
          NEXORA
        </div>
      )}
      <div className="space">
        <UniverseCanvas
          hero
          bodies={map ? planets : core}
          select={(i) => {track("planet","Navigation");if(map)setFocus(i);else setMap(true)}}
          focus={focus}
          intro={intro}
        />
      </div>
      <div className="controls">
        <button
          onClick={() => {
            setFocus(-1);
            setMap(!map);
            play(false);
          }}
        >
          {map ? "Return to core" : "Explore orbit"}
        </button>
        {!map && motionEnabled && (
          <button onClick={() => {track("intro",intro?"Skipped":"Started");play(!intro)}}>
            {intro ? "Skip intro" : "Play intro"}
          </button>
        )}
        {map && <button onClick={() => setFocus(-1)}>Reset camera</button>}
      </div>
      {map && (
        <div className="destinations">
          {destinations.map(([name, label, id], i) => (
            <a
              key={id}
              onClick={()=>track("planet","Navigation")} onFocus={() => setFocus(i)}
              onMouseEnter={() => setFocus(i)}
              href={"#" + id}
            >
              {name} · {label}
            </a>
          ))}
        </div>
      )}
      {map && focus >= 0 && (
        <a className="destination" href={"#" + destinations[focus][2]}>
          Open {destinations[focus][1]} →
        </a>
      )}
    </div>
  );
}
export function Galaxy({ projects }: { projects: Project[] }) {
  const [focus, set] = useState(-1),
    [page, turn] = useState(0);
  const bodies = useMemo(
    () =>
      projects
        .slice(page * 8, page * 8 + 8)
        .map((p) => ({
          title: p.title,
          id: p.slug,
          settings: p.planet ?? planetFor(p.slug),
        })),
    [projects, page],
  );
  const p = focus >= 0 ? projects[page * 8 + focus] : null;
  return (
    <div className="galaxy">
      <div className="space">
        <UniverseCanvas bodies={bodies} focus={focus} select={i=>{track("planet","Project");set(i)}} />
      </div>
      <div>
        <div className="controls">
          {bodies.map((b, i) => (
            <button
              key={b.id}
              onClick={() => {track("planet","Project");set(i)}}
              aria-pressed={focus === i}
            >
              {b.title}
            </button>
          ))}
          <button onClick={() => set(-1)}>Reset camera</button>
          {projects.length > 8 && (
            <button
              onClick={() => {
                turn((page + 1) % Math.ceil(projects.length / 8));
                set(-1);
              }}
            >
              Next cluster
            </button>
          )}
        </div>
        {p && (
          <article>
            <h3>{p.title}</h3>
            <p>
              {p.category} · {p.stack.join(" / ")}
            </p>
            <p>{p.summary}</p>
            <a href={"/projects/" + p.slug}>View case study →</a>
          </article>
        )}
      </div>
    </div>
  );
}
