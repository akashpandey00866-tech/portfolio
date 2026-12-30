"use client";
import { useState, useRef } from "react";
import { SkillList } from "./professional-page";
import { useProfessional } from "./mode";
import { useExperience } from "./providers/experience-provider";
import { SkillSystem } from "./solar";
import { planets, type Skill } from "@/lib/skills";
import css from "./milky-way.module.css";

export function Constellation({ skills }: { skills: Skill[] }) {
  const [query, search] = useState("");
  const [turn, rotate] = useState(0);
  const [zoom, scale] = useState(1);
  const [paused, pause] = useState(false);
  const [hover, highlight] = useState("");
  const professional = useProfessional();
  const { motionEnabled } = useExperience();
  const start = useRef(0);
  if(professional)return <SkillList skills={skills}/>;
  const matches = skills.filter((s) =>
    [s.name, s.parent, s.kind, s.body]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const active = skills.find((s) => s.slug === hover);
  return (
    <section
      id="expertise"
      className={"chapter " + (professional ? "" : css.galaxy)}
    >
      <h1>{professional ? "Skills" : "Milky Way of skills"}</h1>
      <p>
        {!professional &&
          "Drag to rotate. Select a planet or its moons to explore their skills."}
      </p>
      {!professional && (
        <div
          className={css.frame}
          data-run={motionEnabled && !paused}
          style={
            {
              "--zoom": zoom,
            } as React.CSSProperties
          }
          onPointerDown={(e) => {
            if ((e.target as Element).closest("a,button")) return;
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const dx = e.clientX - start.current;
              start.current = e.clientX;
              rotate((t) => t + dx * 0.45);
            }
          }}
        >
          <div className={css.info} aria-live="polite">
            {active
              ? active.body + " / " + active.name
              : matches.length + " skills"}
          </div>
          <SkillSystem
            skills={skills}
            matches={matches}
            turn={turn}
            paused={paused}
            pause={pause}
            highlight={highlight}
            hover={hover}
          />
          <div className={css.buttons}>
            <button aria-label="Turn left" onClick={() => rotate(turn - 20)}>
              &#8630;
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => scale((z) => Math.max(0.65, z - 0.15))}
            >
              -
            </button>
            <button
              onClick={() => {
                rotate(0);
                scale(1);
              }}
            >
              Reset
            </button>
            <button
              aria-label="Zoom in"
              onClick={() => scale((z) => Math.min(1.6, z + 0.15))}
            >
              +
            </button>
            <button aria-label="Turn right" onClick={() => rotate(turn + 20)}>
              &#8631;
            </button>
          </div>
        </div>
      )}
      <div className={css.panel}>
        <label htmlFor="skill-search">Find a skill or space object</label>
        <input
          id="skill-search"
          placeholder="Try TypeScript or Mars"
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div className={css.list}>
          {!matches.length && <p>No skill found.</p>}
          {[planets.slice(0, 5), [...planets.slice(5), "Asteroids"]].map(
            (column, index) => (
              <div className={css.column} key={index}>
                {column.map((name) => {
                  const items = matches.filter((s) =>
                    s.kind === "asteroid"
                      ? name === "Asteroids"
                      : (s.parent || s.body) === name,
                  );
                  if (!items.length) return null;
                  const n = planets.indexOf(name);
                  return (
                    <div className={css.family} key={name} data-group={name}>
                      {items.map((s) => (
                        <a
                          key={s.slug}
                          href={"/skills/" + s.slug}
                          data-kind={s.kind}
                          data-lit={hover === s.slug}
                          onPointerEnter={() => highlight(s.slug)}
                          onPointerLeave={() => highlight("")}
                          onFocus={() => highlight(s.slug)}
                          onBlur={() => highlight("")}
                        >
                          <small>
                            {s.kind === "planet"
                              ? String(n + 1).padStart(2, "0") + " "
                              : s.kind === "moon"
                                ? "\u21b3 "
                                : "\u25c7 "}
                            {s.body}
                          </small>
                          <strong>{s.name}</strong>
                        </a>
                      ))}
                    </div>
                  );
                })}
              </div>
            ),
          )}
        </div>
      </div>
      {!professional && (
        <small className={css.credit}>
          <a href="https://www.eso.org/public/images/eso1339g/">
            Milky Way illustration
          </a>{" "}
          &middot; NASA/JPL-Caltech/ESO/R. Hurt &middot;{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.{" "}
          <a href="https://github.com/ofrohn/d3-celestial">
            D3-Celestial star data
          </a>
          . Planet sizes reflect moon counts. Only moons with assigned skills
          are shown.
        </small>
      )}
    </section>
  );
}
