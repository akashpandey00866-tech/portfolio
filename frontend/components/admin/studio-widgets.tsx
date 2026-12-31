"use client";
import { useRef, useState, useEffect } from "react";
import { PanelLeft, X, Eye, ImagePlus, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function Menu({ links, active }: { links: string[][]; active: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="studio-menu">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={() => dialog.current?.showModal()}
      >
        <PanelLeft size={19} />
        Menu
      </button>
      <dialog ref={dialog} aria-label="Portfolio navigation">
        <div className="dialog-heading">
          <strong>Manage portfolio</strong>
          <button
            aria-label="Close menu"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {links.map(([label, href]) => (
          <Link
            key={label}
            href={href}
            aria-current={active === label ? "page" : undefined}
            onClick={() => dialog.current?.close()}
          >
            {label}
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </dialog>
    </div>
  );
}
export function UploadPicker({
  projects,
}: {
  projects: { title: string; slug: string }[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="pick-upload"
        type="button"
        onClick={() => dialog.current?.showModal()}
      >
        <ImagePlus size={18} />
        Upload screenshots
        <ArrowUpRight size={15} />
      </button>
      <dialog ref={dialog} aria-label="Choose a project">
        <div className="dialog-heading">
          <strong>Choose a project</strong>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        {projects.map((p) => (
          <Link
            key={p.slug}
            onClick={() => dialog.current?.close()}
            href={"/admin/local?project=" + p.slug + "#frontend"}
          >
            {p.title}
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </dialog>
    </>
  );
}
export function Review() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState<[string, string][]>([]);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const form = dialog.current?.closest("form");
    const changed = () => setDirty(true);
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const saved = (event:Event) => { if(!event.defaultPrevented)setDirty(false) };
    form?.addEventListener("input", changed);
    form?.addEventListener("submit", saved);
    window.addEventListener("beforeunload", leave);
    return () => {
      form?.removeEventListener("input", changed);
      form?.removeEventListener("submit", saved);
      window.removeEventListener("beforeunload", leave);
    };
  }, [dirty]);
  function preview() {
    const form = dialog.current?.closest("form");
    if (!form) return;
    const values: [string, string][] = [];
    for (const field of form.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >("input:not([type=hidden]),textarea,select")) {
      const label =
        field.labels?.[0]?.firstChild?.textContent?.trim() || field.name;
      const value =
        field instanceof HTMLInputElement && field.type === "file"
          ? Array.from(field.files ?? [])
              .map((f) => f.name)
              .join(", ")
          : field.type === "checkbox"
            ? (field as HTMLInputElement).checked
              ? "Yes"
              : "No"
            : field.value.trim();
      if (value) values.push([label, value]);
    }
    setFields(values);
    dialog.current?.showModal();
  }
  return (
    <>
      <button type="button" className="review-button" onClick={preview}>
        <Eye size={17} />
        Review
      </button>
      <span className="edit-state" aria-live="polite">
        {dirty ? "Unsaved changes" : ""}
      </span>
      <dialog ref={dialog} aria-label="Review changes">
        <div className="dialog-heading">
          <strong>Review before saving</strong>
          <button
            type="button"
            aria-label="Close review"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <dl>
          {fields.map(([k, v], i) => (
            <div key={i}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => dialog.current?.close()}>
          Back to editing
        </button>
      </dialog>
    </>
  );
}
