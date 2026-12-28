import {
  Overview,
  resources,
  type Resource,
} from "@/components/admin/overview";
import Link from "next/link";
import { notFound } from "next/navigation";
import { admin } from "@/lib/supabase/server";
import { section, sections } from "@/lib/sections";
import { Sidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/header";
import { PlanetEditor } from "@/components/planet-editor";
import { save, password, logout } from "../actions";
import type { Tables } from "@/lib/supabase/database";
import { z } from "zod";

function Field({
  name,
  value = "",
  long = false,
  label = name,
  required = false,
}: {
  name: string;
  value?: string | null;
  long?: boolean;
  label?: string;
  required?: boolean;
}) {
  const props = { name, defaultValue: value || "", required };
  return (
    <label>
      {label}
      {long ? <textarea rows={4} {...props} /> : <input {...props} />}
    </label>
  );
}
function State({ value }: { value?: string }) {
  return (
    <label>
      Visibility
      <select name="state" defaultValue={value || "draft"}>
        {["draft", "published", "archived"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}
function Controls({ area, id }: { area: string; id?: string }) {
  return (
    <>
      <input type="hidden" name="area" value={area} />
      <input type="hidden" name="id" value={id || ""} />
      <button>Save changes</button>
      {id && (
        <details>
          <summary>Delete record</summary>
          <label>
            <input type="checkbox" name="confirm" /> Confirm permanent removal
          </label>
          <button name="intent" value="delete" formNoValidate>
            Delete
          </button>
        </details>
      )}
    </>
  );
}
type Query = { notice?: string; q?: string; status?: string };
export default async function Dashboard({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Query>;
}) {
  const { db, user } = await admin();
  const { path = [] } = await params;
  const query = await searchParams;
  const [area, key, edit] = path;
  async function list<T extends keyof Tables>(table: T): Promise<Tables[T][]> {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw Error("Could not load " + table);
    return data as Tables[T][];
  }
  async function panel() {
    if (!area) {
      const counts = await Promise.all(
        (Object.keys(resources) as Resource[]).map(async (table) => {
          const { count, error } = await db
            .from(table)
            .select("*", { count: "exact", head: true });
          return { table, count: error ? null : count };
        }),
      );
      return <Overview counts={counts} />;
    }
    if (!section(area) || (key && area !== "projects")) notFound();
    if (area === "account")
      return (
        <form className="fields" action={password}>
          <p>{user.email}</p>
          <label>
            New password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          <button>Change password and sign out</button>
        </form>
      );
    if (area === "activity")
      return (await list("activity_logs")).map((r) => (
        <article key={r.id}>
          {r.created_at} · {r.operation} · {r.resource} · {r.record_id} ·{" "}
          {r.actor}
        </article>
      ));
    if (area === "inquiries") {
      const entries = (await list("client_inquiries")).filter(
        (r) =>
          (!query.status || r.status === query.status) &&
          [r.name, r.email, r.message]
            .join(" ")
            .toLowerCase()
            .includes(query.q?.toLowerCase() || ""),
      );
      return (
        <>
          <form className="fields">
            <Field name="q" label="Search inbox" value={query.q} />
            <select
              aria-label="Status"
              name="status"
              defaultValue={query.status}
            >
              <option value="">All statuses</option>
              {["new", "active", "closed", "spam"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button>Search</button>
          </form>
          <a download href="/admin/export">
            Export inbox CSV
          </a>
          {entries.map((r) => (
            <article key={r.id}>
              <h2>{r.name}</h2>
              <p>
                {r.email} · {r.created_at}
              </p>
              <p className="whitespace-pre-wrap">{r.message}</p>
              <form action={save} className="fields">
                <select
                  name="status"
                  aria-label="Inquiry status"
                  defaultValue={r.status}
                >
                  {["new", "active", "closed", "spam"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                <Field name="notes" long value={r.notes} />
                <Controls area={area} id={r.id} />
              </form>
            </article>
          ))}
        </>
      );
    }
    if (area === "universe")
      return (
        <PlanetEditor
          projects={await list("projects")}
          configs={await list("planet_configurations")}
        />
      );
    if (area === "projects") {
      const projects = await list("projects");
      if (!key)
        return (
          <>
            <Link href="/admin/projects/new">+ New project</Link>
            {!projects.length && (
              <p>
                Start with a project title and a short description. You can save
                a private draft.
              </p>
            )}
            {projects.map((p) => (
              <article key={p.id}>
                <Link href={"/admin/projects/" + p.id + "/edit"}>
                  {p.title} · {p.state} → Edit
                </Link>
              </article>
            ))}
          </>
        );
      if (
        !(key === "new" && path.length === 2) &&
        !(
          z.uuid().safeParse(key).success &&
          edit === "edit" &&
          path.length === 3
        )
      )
        notFound();
      const p = projects.find((p) => p.id === key);
      if (!p && key !== "new") notFound();
      const selected = (await list("project_technologies")).filter(
        (t) => t.project_id === key,
      );
      const nodes = await list("architecture_nodes");
      const node = (id: string) => nodes.find((n) => n.id === id)?.title;
      return (
        <form action={save} className="fields">
          <Field required name="title" value={p?.title} />
          <Field required name="slug" value={p?.slug} />
          <State value={p?.state} />
          <label>
            <input
              type="checkbox"
              name="featured"
              defaultChecked={!!p?.featured}
            />{" "}
            Featured
          </label>
          <label>
            Category
            <select name="category_id" defaultValue={p?.category_id || ""}>
              <option value="">Other</option>
              {(await list("project_categories")).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Technologies</legend>
            {(await list("technologies")).map((t) => (
              <label key={t.id}>
                <input
                  name="skills"
                  type="checkbox"
                  value={t.id}
                  defaultChecked={selected.some(
                    (s) => s.technology_id === t.id,
                  )}
                />{" "}
                {t.title}
              </label>
            ))}
          </fieldset>
          {(
            ["body", "challenge", "outcome", "demo", "source", "seo"] as const
          ).map((n) => (
            <Field
              key={n}
              name={n}
              label={n === "demo" ? "Authorized HTTPS demo URL" : n}
              long={["body", "challenge", "outcome"].includes(n)}
              required={n === "body"}
              value={p?.[n]}
            />
          ))}
          <Field
            long
            name="features"
            label="Features · one per line"
            value={(await list("project_features"))
              .filter((f) => f.project_id === key)
              .map((f) => f.title)
              .join("\n")}
          />
          <Field
            long
            name="diagram"
            label="Architecture · one connection per line, e.g. Browser -> API"
            value={(await list("architecture_connections"))
              .filter((c) => c.project_id === key)
              .map((c) => node(c.source) + " -> " + node(c.target))
              .join("\n")}
          />
          <Controls area={area} id={p?.id} />
          {p && (
            <button name="intent" value="duplicate">
              Duplicate as draft
            </button>
          )}
        </form>
      );
    }
    const media = area === "media" || area === "resume";
    const rows = await list(sections[area] as "profiles" | "project_media");
    const projects = area === "media" ? await list("projects") : [];
    function form(r?: (typeof rows)[number]) {
      return (
        <form className="fields" action={save}>
          {area === "seo" ? (
            <input type="hidden" name="title" value="SEO" />
          ) : (
            <Field required name="title" value={r?.title} />
          )}
          <State value={r?.state} />
          {media ? (
            <>
              {"project_id" in (r || {}) && r && "project_id" in r && (
                <p>{projects.find((p) => p.id === r.project_id)?.title}</p>
              )}
              {!r && area === "media" && (
                <label>
                  Project
                  <select required name="project_id">
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {!r && (
                <label>
                  Upload · up to 5 MB
                  <input
                    type="file"
                    required
                    name="file"
                    accept={
                      area === "media"
                        ? "image/jpeg,image/png,image/webp"
                        : "application/pdf"
                    }
                  />
                </label>
              )}
            </>
          ) : (
            <>
              <Field
                name="body"
                label={area === "seo" ? "Homepage description" : "Description"}
                long
                value={r && "body" in r ? r.body : ""}
              />
              <Field
                name="url"
                label="Optional HTTPS link"
                value={r && "url" in r ? r.url : ""}
              />
            </>
          )}
          <Controls area={area} id={r?.id} />
        </form>
      );
    }
    return (
      <>
        <details open={!rows.length}>
          <summary>Create record</summary>
          {form()}
        </details>
        {rows
          .filter((r) =>
            area === "seo"
              ? r.title === "SEO"
              : area !== "settings" || r.title !== "SEO",
          )
          .map((r) => (
            <details key={r.id}>
              <summary>
                {r.title} · {r.state}
              </summary>
              {form(r)}
            </details>
          ))}
      </>
    );
  }
  return (
    <div className="console">
      <Sidebar active={area} />
      <div className="min-w-0">
        <AdminHeader />
        <main className="p-5 lg:p-10">
          <h1>
            {area === "universe"
              ? "Planet editor"
              : area === "inquiries"
                ? "Inbox"
                : area || "Overview"}
          </h1>
          <form action={logout}>
            <button>Sign out</button>
          </form>
          {query.notice && (
            <p role="status">
              {query.notice === "saved"
                ? "Saved"
                : "Operation failed. Check the fields, related records and configuration."}
            </p>
          )}
          {await panel()}
        </main>
      </div>
    </div>
  );
}
