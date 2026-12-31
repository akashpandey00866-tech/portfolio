"use client";
import { useState } from "react";
import type { Tables } from "@/lib/supabase/database";
import { planetSchema, planetFor, type Planet } from "@/lib/planet";
import { UniverseCanvas } from "./three/UniverseCanvas";
import { save } from "../../app/admin/actions/content";
export function PlanetEditor({
  projects,
  configs,
}: {
  projects: Tables["projects"][];
  configs: Tables["planet_configurations"][];
}) {
  const [id, select] = useState(projects[0]?.id);
  if (!id) return <p>Create a project before choosing its space object.</p>;
  return (
    <>
      <label>
        Project
        <select value={id} onChange={(e) => select(e.target.value)}>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      <Editor
        key={id}
        id={id}
        initial={
          planetSchema.safeParse(
            configs.find((p) => p.project_id === id)?.settings,
          ).data ?? planetFor(id)
        }
      />
    </>
  );
}
function Editor({ id, initial }: { id: string; initial: Planet }) {
  const [p, set] = useState(initial);
  return (
    <div className="galaxy">
      <div className="space">
        <UniverseCanvas
          bodies={[{ id, title: "Preview", settings: p }]}
          focus={-1}
          select={() => {}}
        />
      </div>
      <form className="fields" action={save}>
        <input type="hidden" name="area" value="universe" />
        <input type="hidden" name="project_id" value={id} />
        <input type="hidden" name="settings" value={JSON.stringify(p)} />
        <label>Project symbol
          <select value={p.symbol} onChange={e => set({...p, symbol: e.target.value as Planet["symbol"]})}>
            <option value="planet">Planet</option>
            <option value="asteroid">Asteroid</option>
            <option value="black-hole">Black hole</option>
          </select>
        </label>
        <p>Publish screenshots in Media. Number titles starting with 01 to choose the galaxy and case study cover.</p>
        <div className="controls">
          {["Cloud", "Frontend", "Database"].map((x) => (
            <button key={x} type="button" onClick={() => set({...planetFor(x),symbol:p.symbol})}>
              {x}
            </button>
          ))}
        </div>
        {Object.entries(p).filter(([k]) => k !== "symbol" && (p.symbol === "black-hole" ? ["radius","distance","speed"].includes(k) : p.symbol === "asteroid" ? ["base","radius","rotation","distance","speed"].includes(k) : true)).map(([k, v]) => (
          <label key={k}>
            {(
              {
                base: "Ocean color",
                land: "Surface color",
                rotation: "Rotation speed",
                metal: "Metallic finish",
                gold: "Ring color",
                distance: "Orbit distance",
                speed: "Orbit speed",
              } as Record<string, string>
            )[k] || k}{" "}
            {typeof v === "number" && v}
            {k === "style" ? (
              <select
                value={String(v)}
                onChange={(e) =>
                  set({ ...p, style: e.target.value as Planet["style"] })
                }
              >
                {["gas", "rock", "ocean"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : typeof v === "boolean" ? (
              <input
                type="checkbox"
                checked={v}
                onChange={(e) => set({ ...p, rings: e.target.checked })}
              />
            ) : (
              <input
                type={typeof v === "string" ? "color" : "range"}
                min={k === "radius" ? 0.5 : k === "distance" ? 0.7 : 0}
                max={k === "radius" ? 1.4 : k === "distance" ? 1.3 : 1}
                step=".01"
                value={v}
                onChange={(e) =>
                  set({
                    ...p,
                    [k]:
                      typeof v === "number"
                        ? Number(e.target.value)
                        : e.target.value,
                  })
                }
              />
            )}
          </label>
        ))}
        <button type="button" onClick={() => set(planetFor(id))}>
          Reset
        </button>
        <button>Save project symbol</button>
      </form>
    </div>
  );
}
