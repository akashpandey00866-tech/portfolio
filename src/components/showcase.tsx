"use client";
import {track} from "@/lib/analytics"
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import type { Project } from "@/data/portfolio";
import { UniverseCanvas } from "./three/UniverseCanvas";
import { useProfessional } from "./mode";
import type { DeviceKind } from "./three/DeviceModels";
export function Showcase({ project: p }: { project: Project }) {
  const demo = p.links.find((l) => l.kind === "live")?.href;
  const dialog = useRef<HTMLDialogElement>(null);
  const [width, size] = useState(1366),
    [preview, open] = useState(false),
    [loading, wait] = useState(true),
    [device, toggle] = useState(false),
    [deviceKind, setDeviceKind] = useState<DeviceKind>("all"),
    [resetKey, setResetKey] = useState(0);
  const professional = useProfessional();
  const box = useRef<HTMLDivElement>(null);
  const [expired, timeout] = useState(false);
  useEffect(() => {
    if (!preview || !loading) return;
    const timer = setTimeout(() => timeout(true), 9000);
    return () => clearTimeout(timer);
  }, [preview, loading]);
  const [available, set] = useState(320);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => set(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(1, available / width);
  return (
    <div className="showcase mb-12" ref={box}>
      <div className="controls">
        <button onClick={() => dialog.current?.showModal()}>
          Client presentation
        </button>
        {!professional && (
          <button onClick={() => toggle(!device)}>3D device</button>
        )}
        {demo ? (
          <button onClick={() => {if(!preview)track("demo","Opened");open(!preview)}}>Live preview</button>
        ) : (
          <span>No authorized live preview</span>
        )}
      </div>
      {device && !professional && (
        <>
          <div className="controls">
            {(["all", "desktop", "laptop", "tablet", "phone"] as DeviceKind[]).map((kind) => (
              <button
                key={kind}
                aria-pressed={deviceKind === kind}
                onClick={() => {
                  if (kind !== "all") track(
                    "preview",
                    kind === "desktop"
                      ? "Desktop"
                      : kind === "tablet"
                        ? "Tablet"
                        : kind === "phone"
                          ? "Mobile"
                          : "Desktop",
                  );
                  setDeviceKind(kind);
                }}
              >
                {kind === "all" ? "All devices" : kind[0].toUpperCase() + kind.slice(1)}
              </button>
            ))}
            <button onClick={() => setResetKey((k) => k + 1)}>Reset view</button>
          </div>
          <p className="my-2 text-sm text-slate-300">Drag to rotate · Pinch or scroll to zoom</p>
          <div className="space">
            <UniverseCanvas
              device={p.cover}
              deviceKind={deviceKind}
              resetKey={resetKey}
              bodies={[]}
              focus={-1}
              select={() => {}}
            />
          </div>
        </>
      )}
      {demo && preview && (
        <>
          <div className="controls">
            {[1366, 768, 390].map((w, i) => (
              <button
                key={w}
                aria-pressed={w === width}
                onClick={() => {track("preview",i===0?"Desktop":i===1?"Tablet":"Mobile");size(w)}}
              >
                {["Desktop", "Tablet", "Mobile"][i]}
              </button>
            ))}
          </div>
          <p>
            {loading
              ? expired
                ? "Preview unavailable. "
                : "Loading preview… "
              : ""}
            If embedding is blocked,{" "}
            <a data-measure="demo" href={demo} target="_blank" rel="noreferrer">
              open the authorized site
            </a>
            .
          </p>
          <div style={{ height: 800 * scale, overflow: "hidden" }}>
            <iframe
              title={p.title + " live preview"}
              src={demo}
              sandbox="allow-scripts allow-forms"
              referrerPolicy="no-referrer"
              onLoad={() => wait(false)}
              style={{
                width,
                height: 800,
                transform: "scale(" + scale + ")",
                transformOrigin: "top left",
              }}
            />
          </div>
        </>
      )}
      {p.diagram?.map(([a, b], i) => (
        <details key={i}>
          <summary className="edge">
            <span>{a}</span>
            <span aria-label="connects to">⟶</span>
            <span>{b}</span>
          </summary>
          {a} connects to {b}.
        </details>
      ))}
      {p.cover.startsWith("/local-cover/")&&<h2 className="mt-6 mb-3">Frontend screenshots</h2>}
      {p.media?.slice(p.cover.startsWith("/local-cover/")?0:1).map((src,index) => (
        <a data-measure="screenshot" key={src} href={src} target="_blank" rel="noreferrer"><Image
          src={src}
          unoptimized
          width={900}
          height={600}
          className="mb-4 h-auto w-full rounded-xl" alt={p.title + " screenshot " + (index+1)}
        /></a>
      ))}
      <dialog
        ref={dialog}
        className="m-auto max-h-[90vh] w-[92vw] max-w-5xl overflow-auto rounded-xl bg-card p-8 text-foreground"
      >
        <button onClick={() => dialog.current?.close()}>Close</button>
        <h2>{p.title}</h2>
        <p>{p.summary}</p>
        <Image src={p.cover} alt="" width={960} height={540} unoptimized />
        <p>{p.challenge}</p>
        <p>{p.outcome}</p>
      </dialog>
    </div>
  );
}
