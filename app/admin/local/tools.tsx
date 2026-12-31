"use client";
import { Review } from "./interactive";
import { useState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Search, Check, Plus, X } from "lucide-react";
import Link from "next/link";
import type { ProjectApproachStep } from "@/data/portfolio";
export function Save({
  text,
  publish = false,
}: {
  text: string;
  publish?: boolean;
}) {
  const { pending } = useFormStatus();
  const bar = useRef<HTMLDivElement>(null);
  const [visibility, setVisibility] = useState("");
  useEffect(() => {
    const select = bar.current
      ?.closest("form")
      ?.querySelector<HTMLSelectElement>('select[name="state"]');
    if (!select) return;
    const changed = () => setVisibility(select.value);
    changed();
    select.addEventListener("change", changed);
    return () => select.removeEventListener("change", changed);
  }, []);
  const label =
    visibility === "draft"
      ? "Save draft"
      : visibility === "published"
        ? "Publish changes"
        : visibility === "archived"
          ? "Save as archived"
          : text;
  return (
    <div ref={bar} className="savebar">
      <button disabled={pending}>
        <Check size={17} />
        {pending ? "Saving..." : label}
      </button>
      {publish && visibility === "draft" && (
        <button disabled={pending} name="intent" value="publish">
          Publish now
        </button>
      )}
      <Review />
    </div>
  );
}
export function Find({ items }: { items: { label: string; href: string }[] }) {
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const [q, set] = useState("");
  const matches = items
    .filter((x) => x.label.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 7);
  return (
    <div
      className="studio-find"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set("");
      }}
    >
      <Search size={17} />
      <input
        ref={search}
        type="search"
        aria-label="Search dashboard"
        placeholder="Search dashboard"
        value={q}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set("");
        }}
      />
      {!q && <kbd>Ctrl K</kbd>}
      {q.trim() && (
        <div>
          {matches.length ? (
            matches.map((x) => (
              <Link key={x.href} href={x.href} onClick={() => set("")}>
                {x.label}
              </Link>
            ))
          ) : (
            <p>No results. Try another name.</p>
          )}
        </div>
      )}
    </div>
  );
}
export function Steps({ initial }: { initial: ProjectApproachStep[] }) {
  const [rows, set] = useState(
    initial.map((x, i) => ({ ...x, id: String(i) })),
  );
  return (
    <fieldset className="story-steps">
      <legend>How I built it</legend>
      <input type="hidden" name="steps" value="1" />
      {rows.map((r, i) => (
        <div key={r.id}>
          <div className="step-title">
            Step {i + 1}
            <button
              type="button"
              aria-label={"Remove step " + (i + 1)}
              onClick={() => set(rows.filter((x) => x.id !== r.id))}
            >
              <X size={16} />
            </button>
          </div>
          <label>
            Heading
            <input
              required
              name="stepTitle"
              maxLength={140}
              defaultValue={r.title}
            />
          </label>
          <label>
            What you did
            <textarea
              required
              name="stepDetail"
              rows={3}
              maxLength={2000}
              defaultValue={r.detail}
            />
          </label>
        </div>
      ))}
      {rows.length < 16 && (
        <button
          type="button"
          onClick={() =>
            set([...rows, { id: crypto.randomUUID(), title: "", detail: "" }])
          }
        >
          <Plus size={16} />
          Add step
        </button>
      )}
    </fieldset>
  );
}
