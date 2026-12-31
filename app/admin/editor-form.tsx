"use client";
import { useState, useTransition, useRef, type ReactNode } from "react";
import { save, saveEditor } from "./actions";
import { projectSlug } from "@/lib/project-slug";

export function EditorForm({ children }: { children: ReactNode }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const message = useRef<HTMLParagraphElement>(null);
  return (
    <form
      className="fields"
      action={save}
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const data = new FormData(
          form,
          (event.nativeEvent as SubmitEvent).submitter,
        );
        setError("");
        start(async () => {
          const result = await saveEditor(data).catch((err: unknown) => {
            if (
              err &&
              typeof err === "object" &&
              "digest" in err &&
              String(err.digest).startsWith("NEXT_REDIRECT")
            )
              throw err;
            return {
              error:
                "Could not confirm the save. Check your connection and the project list before trying again.",
              url: "",
            };
          });
          if (result.error) {
            setError(result.error);
            form.dispatchEvent(new Event("input", { bubbles: true }));
            requestAnimationFrame(() => message.current?.focus());
            return;
          }
          if ("BroadcastChannel" in window) {
            const channel = new BroadcastChannel("portfolio-content");
            channel.postMessage("saved");
            channel.close();
          }
          window.location.assign(result.url);
        });
      }}
    >
      <p tabIndex={-1} role="alert" ref={message} hidden={!error}>
        {error}
      </p>
      {children}
      {pending && <p role="status">Saving changes...</p>}
    </form>
  );
}

export function ProjectName({
  title = "",
  slug = "",
}: {
  title?: string;
  slug?: string;
}) {
  const [name, setName] = useState(title);
  const [address, setAddress] = useState(slug);
  const [custom, setCustom] = useState(Boolean(slug));
  const path = projectSlug(address) || projectSlug(name);
  return (
    <>
      <label>
        Project title
        <input
          name="title"
          required
          maxLength={150}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!custom) setAddress(projectSlug(e.target.value));
          }}
        />
      </label>
      <label>
        Project URL
        <input
          name="slug"
          placeholder="school-portal"
          value={address}
          onChange={(e) => {
            setCustom(!!e.target.value);
            setAddress(e.target.value);
          }}
          onBlur={() => setAddress(path)}
        />
      </label>
      <small>/projects/{path || "your-project"}</small>
    </>
  );
}
