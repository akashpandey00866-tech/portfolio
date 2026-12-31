"use client";
import { Review } from "./studio-widgets";
import { useContext, createContext, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check } from "lucide-react";
export const EditorPending = createContext(false);
export function Save({
  text,
  publish = false,
}: {
  text: string;
  publish?: boolean;
}) {
  const status = useFormStatus();
  const pending = useContext(EditorPending) || status.pending;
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
