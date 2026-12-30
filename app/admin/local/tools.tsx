"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Search, Check, Plus, X } from "lucide-react";
import Link from "next/link";
import type { ProjectApproachStep } from "@/data/portfolio";
export function Save({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return (
    <div className="savebar">
      <button disabled={pending}>
        <Check size={17} />
        {pending ? "Saving..." : text}
      </button>
    </div>
  );
}
export function Find({ items }: { items: { label: string; href: string }[] }) {
  const [q, set] = useState("");
  const matches = items
    .filter((x) => x.label.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 7);
  return (
    <div className="studio-find">
      <Search size={17} />
      <input
        type="search"
        aria-label="Search dashboard"
        placeholder="Search dashboard"
        value={q}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set("");
        }}
      />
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
