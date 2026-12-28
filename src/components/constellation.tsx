"use client";
import {track} from "@/lib/analytics"
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/data/portfolio";
import { useProfessional } from "./mode";
const stars = [
  "Sirius", "Vega", "Polaris", "Rigel", "Altair", "Deneb", "Antares", "Capella",
  "Arcturus", "Procyon", "Spica", "Aldebaran", "Betelgeuse", "Castor", "Pollux", "Regulus",
  "Canopus", "Bellatrix", "Mira", "Alnitak", "Alnilam", "Mintaka", "Achernar", "Alcor",
  "Mizar", "Dubhe", "Merak", "Algol", "Fomalhaut", "Hadar", "Acrux", "Alkaid",
  "Hamal", "Diphda", "Shaula", "Nunki", "Atria", "Adhara", "Mirach", "Sadr",
];
const star = (i: number) => stars[i % stars.length];
export function Constellation({
  tools,
  projects,
  tech,
  choose,
}: {
  tools: string[];
  projects: Project[];
  tech: string;
  choose: (t: string) => void;
}) {
  const [page, setPage] = useState(0);
  const professional = useProfessional();
  const visible = tools.slice(page * 8, page * 8 + 8);
  const coords = (i: number) => ({
    x: 50 + 36 * Math.cos((i * Math.PI) / 4),
    y: 50 + 39 * Math.sin((i * Math.PI) / 4),
  });
  const matches = projects.filter((p) => p.stack.includes(tech));
  return (
    <section id="expertise" className="chapter">
      <h2>Technology constellation</h2>
      {!!tools.length && <p className="mb-5">Choose a star to see projects built with its technology.</p>}
      {!tools.length && <p>No published technologies yet.</p>}
      {!professional && !!visible.length && (
        <div className="star-chart">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {visible.map((tool, i) => (
              <line
                key={tool}
                x1={50}
                y1={50}
                x2={coords(i).x}
                y2={coords(i).y}
                stroke={tool === tech ? "#F5D78E" : "#0D9488"}
                strokeWidth=".18"
              />
            ))}
          </svg>
          <span>{tech ? matches.length : projects.length} projects</span>
          {visible.map((tool, i) => (
            <button
              key={tool}
              aria-pressed={tech === tool}
              onClick={()=>{track("technology","Selected");choose(tech === tool ? "" : tool)}}
              style={{ left: coords(i).x + "%", top: coords(i).y + "%" }}
            >
              <strong>{star(page * 8 + i)}</strong>{tool}
            </button>
          ))}
        </div>
      )}
      {tools.length > 8 && !professional && (
        <button
          onClick={() => setPage((page + 1) % Math.ceil(tools.length / 8))}
        >
          Next constellation →
        </button>
      )}
      <div className="controls">
        {tools.map((t, i) => (
          <button
            key={t}
            aria-pressed={t === tech}
            onClick={()=>{track("technology","Selected");choose(tech === t ? "" : t)}}
          >
            {star(i)} · {t} · {projects.filter((p) => p.stack.includes(t)).length}
          </button>
        ))}
      </div>
      {tech && (
        <div className="controls">
          <strong>{star(tools.indexOf(tech))} · {tech}</strong>
          {!matches.length && <p>No published projects yet.</p>}
          {matches.map((p) => (
            <Link key={p.slug} href={"/projects/" + p.slug}>
              {tech} → {p.title}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
