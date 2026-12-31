import { Authenticator } from "../authenticator";
import {StudioNav} from "@/components/admin/studio-nav";
import {Refresh} from "@/components/admin/refresh";
import { PasswordForm } from "../password-form";
import {EditorForm,ProjectName} from "../editor-form";
import {CloudHome} from "../cloud-home";
import {studioId} from "@/lib/studio-home";
import {moonSettingsId} from "@/lib/moons";
import {Save} from "@/components/admin/save-controls";
import {signedIn as localSession} from "@/lib/local-account";
import {redirect as redirectLocal} from "next/navigation";
import {
  Overview,
  resources,
  type Resource,
} from "@/components/admin/overview";
import Link from "next/link";
import { notFound } from "next/navigation";
import { admin } from "@/lib/supabase/server";
import { section, sections } from "@/lib/sections";
import { AdminHeader } from "@/components/admin/header";
import { PlanetEditor } from "@/components/planet-editor";
import {save,cleanupOrphans} from "../actions/content";
import {password,logout} from "../actions/auth";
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
          <option key={s} value={s}>{s==="published"?"Published - visible to everyone":s==="draft"?"Draft - only admins can see it":"Archived - hidden"}</option>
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
      <Save text="Save changes" publish={area==="projects"}/>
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
type Query = {
  notice?: string;
  slug?:string;
  q?: string;
  status?: string;
  page?: string;
  sort?: string;
};
const PAGE_SIZE = 20;
function Pager({
  page,
  total,
  area,
  q,
  status,
  sort,
}: {
  page: number;
  total: number;
  area: string;
  q?: string;
  status?: string;
  sort?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    if (p > 1) sp.set("page", String(p));
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (sort) sp.set("sort", sort);
    const qs = sp.toString();
    return "/admin/" + area + (qs ? "?" + qs : "");
  };
  return (
    <nav aria-label="Pagination" className="controls">
      {page > 1 ? <Link href={href(page - 1)}>← Previous</Link> : <span>← Previous</span>}
      <span>
        Page {page} of {pages} ({total} total)
      </span>
      {page < pages ? <Link href={href(page + 1)}>Next →</Link> : <span>Next →</span>}
    </nav>
  );
}
export default async function Dashboard({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Query>;
}) {
  if (await localSession()) redirectLocal("/admin/local");
  const { db, user } = await admin();
  const { path = [] } = await params;
  const query = await searchParams;
  const [area, key, edit] = path;
  const pageNum = Math.max(1, Math.min(1000, Number.parseInt(query.page || "1", 10) || 1));
  const from = (pageNum - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  async function list<T extends keyof Tables>(table: T): Promise<Tables[T][]> {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .range(0, 199);
    if (error) throw Error("Could not load " + table);
    return data as Tables[T][];
  }
  async function paged<T extends keyof Tables>(
    table: T,
    ascending = false,
  ): Promise<{ rows: Tables[T][]; total: number }> {
    const { data, count, error } = await db
      .from(table)
      .select("*", { count: "exact" })
      .order("created_at", { ascending })
      .range(from, to);
    if (error) throw Error("Could not load " + table);
    return { rows: data as Tables[T][], total: count ?? data.length };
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
    if(area==="home"&&!key){
      const {data,error}=await db.from("site_settings").select("body").eq("id",studioId).maybeSingle();
      if(error)throw Error("Could not load your homepage");
      return <CloudHome body={data?.body}/>;
    }
    if (!section(area) || (key && area !== "projects")) notFound();
    if (area === "account")
      return (
        <><PasswordForm email={user.email ?? ""} password={password} />
        <Authenticator enabled={!!user.factors?.some(f=>f.status==="verified"&&f.factor_type==="totp")} /></>
      );
    if (area === "activity") {
      const ascending = query.sort === "oldest";
      const { rows: logs, total } = await paged("activity_logs", ascending);
      return (
        <>
          <form className="controls">
            <select aria-label="Sort order" name="sort" defaultValue={query.sort || "newest"}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <button>Apply</button>
          </form>
          {!logs.length && <p>No activity recorded yet.</p>}
          {logs.map((r) => (
            <article key={r.id}>
              {r.created_at} · {r.operation} · {r.resource} · {r.record_id} ·{" "}
              {r.actor}
            </article>
          ))}
          <Pager page={pageNum} total={total} area={area} sort={query.sort} />
        </>
      );
    }
    if (area === "inquiries") {
      const ascending = query.sort === "oldest";
      let req = db
        .from("client_inquiries")
        .select("*", { count: "exact" })
        .order("created_at", { ascending });
      if (query.status && ["new", "active", "closed", "spam"].includes(query.status))
        req = req.eq("status", query.status);
      if (query.q?.trim()) {
        const term = query.q.trim().replace(/[%_,()]/g, "");
        if (term)
          req = req.or(`name.ilike.%${term}%,email.ilike.%${term}%,message.ilike.%${term}%`);
      }
      const { data, count, error } = await req.range(from, to);
      if (error) throw Error("Could not load client_inquiries");
      const entries = data as Tables["client_inquiries"][];
      const total = count ?? entries.length;
      return (
        <>
          <div className="inbox-live"><span>{total} {total===1?"message":"messages"} &middot; Auto-refresh every 30s</span><Refresh/></div>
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
            <select aria-label="Sort order" name="sort" defaultValue={query.sort || "newest"}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <button>Search</button>
          </form>
          <a download href="/admin/export">
            Export inbox CSV
          </a>
          {!entries.length && <p>No messages here yet. Check your filters or use the public contact form.</p>}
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
          <Pager
            page={pageNum}
            total={total}
            area={area}
            q={query.q}
            status={query.status}
            sort={query.sort}
          />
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
      if (!key) {
        const ascending = query.sort === "oldest";
        let req = db
          .from("projects")
          .select("*", { count: "exact" })
          .order("created_at", { ascending });
        if (query.status && ["draft", "published", "archived"].includes(query.status))
          req = req.eq("state", query.status);
        if (query.q?.trim()) {
          const term = query.q.trim().replace(/[%_,()]/g, "");
          if (term) req = req.or(`title.ilike.%${term}%,slug.ilike.%${term}%`);
        }
        const { data, count, error } = await req.range(from, to);
        if (error) throw Error("Could not load projects");
        const items = data as Tables["projects"][];
        const total = count ?? items.length;
        return (
          <>
            <Link href="/admin/projects/new">+ New project</Link>
            <form className="controls">
              <input
                name="q"
                aria-label="Search projects"
                placeholder="Search title or slug"
                defaultValue={query.q}
              />
              <select aria-label="Visibility" name="status" defaultValue={query.status}>
                <option value="">All states</option>
                {["draft", "published", "archived"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select aria-label="Sort order" name="sort" defaultValue={query.sort || "newest"}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <button>Filter</button>
            </form>
            {!items.length && (
              <p>
                No projects match. Start with a project title and a short
                description to save a private draft.
              </p>
            )}
            {items.map((p) => (
              <article key={p.id}>
                <Link href={"/admin/projects/" + p.id + "/edit"}>
                  {p.title} · {p.state} → Edit
                </Link>
              </article>
            ))}
            <Pager
              page={pageNum}
              total={total}
              area={area}
              q={query.q}
              status={query.status}
              sort={query.sort}
            />
          </>
        );
      }
      const projects = await list("projects");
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
        <EditorForm>
          <ProjectName title={p?.title} slug={p?.slug}/>
          <p>Drafts are private. Publish to show this project on the Projects page. Featured projects appear first on the homepage.</p>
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
            ["body", "challenge", "outcome", "demo", "source", "seo", "role", "timeline", "team", "problem", "solution", "approach_summary", "process", "challenge_solution", "db_architecture", "future_improvements", "video_url"] as const
          ).map((n) => (
            <Field
              key={n}
              name={n}
              label={
                n === "demo"
                  ? "Authorized HTTPS demo URL"
                  : n === "video_url"
                    ? "Authorized HTTPS video URL"
                    : n.replaceAll("_", " ")
              }
              long={[
                "body",
                "challenge",
                "outcome",
                "problem",
                "solution",
                "approach_summary",
                "process",
                "challenge_solution",
                "db_architecture",
                "future_improvements",
              ].includes(n)}
              required={n === "body"}
              value={p?.[n]}
            />
          ))}
          <Field
            long
            name="metrics"
            label="Verified metrics · one per line, e.g. 99.9% | Uptime"
            value={
              Array.isArray(p?.metrics)
                ? p.metrics
                    .map((m) =>
                      m && typeof m === "object"
                        ? `${(m as { value?: string }).value || ""} | ${(m as { label?: string }).label || ""}`
                        : "",
                    )
                    .filter(Boolean)
                    .join("\n")
                : ""
            }
          />
          <Field
            name="related_slugs"
            label="Related project slugs · comma-separated"
            value={Array.isArray(p?.related_slugs) ? p.related_slugs.join(", ") : ""}
          />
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
        </EditorForm>
      );
    }
    const media = area === "media" || area === "resume";
    const rows = await list(sections[area] as "profiles" | "project_media");
    const projects = area === "media" ? await list("projects") : [];
    function form(r?: (typeof rows)[number]) {
      return (
        <EditorForm>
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
        </EditorForm>
      );
    }
    return (
      <>
        {area === "media" && (
          <form action={cleanupOrphans} className="controls">
            <button>Clean up unreferenced storage (&gt;1h)</button>
          </form>
        )}
        <details open={!rows.length}>
          <summary>Create record</summary>
          {form()}
        </details>
        {rows
          .filter(r=>r.id!==studioId&&r.id!==moonSettingsId)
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
    <div className="console studio-shell cloud-studio">
      <StudioNav active={area ?? ""}/>
      <div className="min-w-0">
        <AdminHeader />
        <main className="p-5 lg:p-10">
          <h1>
            {area === "universe"
              ? "Planet editor"
              : area === "inquiries"
                ? "Inbox"
                : area==="home"?"Home & links":area || "Overview"}
          </h1>
          <form action={logout}>
            <button>Sign out</button>
          </form>
          {query.notice && (
            <p role="status">
              {area === "account" ? (query.notice === "limited" ? "Too many attempts. Try again in 15 minutes." :
                query.notice === "format" ? "Use a different password with 12 to 128 characters and enter it twice." :
                "Password unchanged. Check your current password and try a stronger new one.") : query.notice==="published"?<>Published. {area==="projects"&&query.slug&&/^[a-z0-9-]+$/.test(query.slug)?<Link href={"/projects/"+query.slug} target="_blank">View public project</Link>:<Link href="/" target="_blank">View portfolio</Link>}</>:query.notice==="draft"?"Draft saved. Only admins can see it. Choose Published to show it on the public page.":query.notice==="archived"?"Archived. This entry is hidden from visitors.":query.notice==="deleted"?"Deleted.":query.notice === "saved"
                ? "Saved"
                : query.notice==="invalid"?"Check each link has both a name and a valid HTTPS address.": "Operation failed. Check the fields, related records and configuration."}
            </p>
          )}
          {await panel()}
        </main>
      </div>
    </div>
  );
}
