import {
  FolderKanban,
  House,
  UserRound,
  Orbit,
  CodeXml,
  BriefcaseBusiness,
  Layers,
  Lightbulb,
  FileText,
  Mail,
  Inbox,
  Globe,
  AudioLines,
  Link2,
} from "lucide-react";
import Link from "next/link";
import { FrontendUpload } from "./frontend-upload";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signedIn, endLocal } from "@/lib/local-account";
import { localProjects, updateLocal } from "@/lib/local-projects";

import { newProject } from "@/lib/local-projects";
import {
  keys,
  sections,
  single,
  localContent,
  saveContent,
  type Section,
} from "@/lib/local-content";

function section(value: unknown): Section | undefined {
  return keys.find((k) => k === value);
}
async function save(form: FormData) {
  "use server";
  if (!(await signedIn())) redirect("/admin/login");
  const key = section(form.get("section"));
  let id = String(form.get(key ? "id" : "slug"));
  const path = key
    ? "/admin/local?section=" + key + "&id="
    : "/admin/local?project=";
  try {
    id = key
      ? await saveContent(form)
      : await updateLocal(form);
  } catch {
    redirect(path + encodeURIComponent(id) + "&error=1");
  }
  revalidatePath("/", "layout");
  redirect(path + encodeURIComponent(id) + "&saved=1");
}
async function signOut() {
  "use server";
  await endLocal();
  redirect("/admin/login");
}
type Query = {
  section?: string;
  id?: string;
  project?: string;
  saved?: string;
  error?: string;
};
export default async function LocalEditor({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  if (!(await signedIn())) redirect("/admin/login");
  const { section: requested, id, project, saved, error } = await searchParams;
  const list = await localProjects();
  const content = await localContent();
  const key = section(requested);
  const editing = project !== undefined;
  const p =
    project === "new"
      ? newProject("new")
      : (list.find((item) => item.slug === project) ?? list[0]);
  const symbol =
    p.planet?.symbol ??
    (p.slug === "orbit-analytics"
      ? "black-hole"
      : p.slug === "lumen-commerce"
        ? "asteroid"
        : "planet");
  const rows = key ? content[key] : [];
  const row =
    id === "new" && key && !single(key)
      ? undefined
      : (rows.find((r) => r.id === id) ?? rows[0]);
  const items = editing
    ? list.map((x) => ({ id: x.slug, title: x.title }))
    : rows;
  const base = key
    ? "/admin/local?section=" + key + "&id="
    : "/admin/local?project=";
  const nav = [
    ["Dashboard", "/admin/local"],
    ["Projects", "/admin/local?project="],
    ...keys.map((k) => [sections[k][0], "/admin/local?section=" + k]),
    ["Sound", "/admin/local/sound"],
    ["Inbox", "/admin/local/inbox"],
    ["Planet moons", "/admin/moons"],
  ];
  const icons: Record<string, typeof House> = {
    Projects: FolderKanban,
    Home: House,
    "About me": UserRound,
    "Social links": Link2,
    Skills: CodeXml,
    Experience: BriefcaseBusiness,
    Services: Layers,
    Ideas: Lightbulb,
    Resume: FileText,
    Contact: Mail,
    Inbox,
    Sound: AudioLines,
    "Planet moons": Orbit,
  };
  const active = key ? sections[key][0] : editing ? "Projects" : "Dashboard";
  return (
    <main className="console local-editor mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Nexora Universe / Local admin</p>
          <h1>{active}</h1>
        </div>
        <div className="controls">
          <Link href="/">View portfolio</Link>
          <form action={signOut}>
            <button>Sign out</button>
          </form>
        </div>
      </header>
      <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <div
          role="navigation"
          aria-label="Manage portfolio"
          className="flex flex-wrap content-start gap-1 lg:flex-col"
        >
          {nav.map(([title, href]) => (
            <Link
              key={title}
              href={href}
              aria-current={title === active ? "page" : undefined}
              className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10 aria-[current=page]:bg-emerald-300/15 aria-[current=page]:text-emerald-200"
            >
              {title}
            </Link>
          ))}
        </div>
        {!key && !editing ? (
          <section>
            <div className="brief">
              <div aria-hidden="true" className="scanner" />
              <h2>Portfolio control room</h2>
              <p className="my-3">
                Saved changes appear immediately on this computer. Cloud content
                is managed separately.
              </p>
              <div className="controls mb-6">
                <Link href="/admin/local?project=new">+ Add project</Link>
                <Link
                  href={"/admin/local?project=" + list[0].slug + "#frontend"}
                >
                  Upload frontend
                </Link>
                <Link href="/admin/local?section=technologies&id=new">
                  + Add skill
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {nav.slice(1).map(([title, href]) => {
                const Icon = icons[title] ?? Globe;
                const k = keys.find((x) => sections[x][0] === title);
                const count = k
                  ? content[k].length
                  : title === "Projects"
                    ? list.length
                    : null;
                return (
                  <Link
                    key={title}
                    href={href}
                    className="module rounded-2xl border border-emerald-200/15 bg-emerald-950/20 p-5 hover:border-emerald-300/60"
                  >
                    <Icon aria-hidden="true" />
                    <span className="flex justify-between text-lg text-emerald-200">
                      {title}
                      <span aria-hidden="true">&#8599;</span>
                    </span>
                    <span className="mt-3 block text-sm text-slate-300">
                      {count === null
                        ? title === "Sound"
                          ? "Landing page audio"
                          : title === "Inbox"
                            ? "Read contact messages"
                            : "Names, facts and visibility"
                        : count + " " + (count === 1 ? "entry" : "entries")}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="min-w-0">
            <div className="controls mb-4">
              {(!key || !single(key)) && (
                <Link href={base + "new"}>
                  + Add{" "}
                  {key === "technologies" ? "skill" : key ? "entry" : "project"}
                </Link>
              )}
              <Link href={key ? sections[key][1] : "/projects"}>View page</Link>
            </div>
            <div className="grid gap-4 md:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)]">
              <div
                role="navigation"
                aria-label={active}
                className="flex max-h-52 flex-col gap-1 overflow-auto md:max-h-[70vh]"
              >
                {items.map((x) => (
                  <Link
                    key={x.id}
                    href={base + x.id}
                    aria-current={
                      x.id === (key ? row?.id : p.slug) ? "page" : undefined
                    }
                    className="rounded-lg border border-white/10 p-3 break-words aria-[current=page]:bg-emerald-900"
                  >
                    {x.title}
                  </Link>
                ))}
              </div>
              {key ? (
                <form
                  action={save}
                  key={key + (row?.id ?? "new")}
                  className="fields min-w-0 rounded-2xl border border-white/10 bg-emerald-950/20 p-5"
                >
                  <input type="hidden" name="section" value={key} />
                  <input type="hidden" name="id" value={row?.id ?? "new"} />
                  {saved && <p role="status">Changes saved.</p>}
                  {error && (
                    <p role="alert">
                      Could not save. Use a unique skill name and a valid HTTPS
                      link.
                    </p>
                  )}
                  <label>
                    {key === "home"
                      ? "Your name"
                      : key === "technologies"
                        ? "Skill name"
                        : "Title"}
                    <input
                      required
                      name="title"
                      maxLength={100}
                      defaultValue={row?.title}
                      readOnly={row?.id.startsWith("tech-")}
                    />
                  </label>
                  {row?.id.startsWith("tech-") && (
                    <p>
                      To rename this skill, update the skills listed in its
                      projects.
                    </p>
                  )}
                  {key !== "socials" && (
                    <label>
                      {key === "home" ? "Introduction" : "Description"}
                      <textarea
                        name="body"
                        rows={7}
                        maxLength={4000}
                        defaultValue={row?.body}
                        required={key !== "contact"}
                      />
                    </label>
                  )}
                  {!single(key) && (
                    <label>
                      HTTPS link {key !== "socials" && "(optional)"}
                      <input
                        type="url"
                        pattern="https://.+"
                        name="url"
                        required={key === "socials"}
                        defaultValue={row?.url ?? ""}
                      />
                    </label>
                  )}
                  <button>Save changes</button>
                </form>
              ) : (
                <form
                  key={p.slug}
                  className="fields min-w-0 rounded-2xl border border-white/10 bg-emerald-950/20 p-5"
                  action={save}
                >
                  {saved && <p role="status">Changes saved.</p>}
                  {error && (
                    <p role="alert">
                      Check the project fields, HTTPS link and images. Use PNG,
                      JPEG or WebP up to 16 megapixels each and 5 MB total per
                      save.
                    </p>
                  )}
                  {p.slug !== "new" && (
                    <Link href={"/projects/" + p.slug}>View case study ↗</Link>
                  )}
                  <FrontendUpload
                    projectName={p.slug === "new" ? "" : p.title}
                    key={[p.slug, p.cover, ...(p.media ?? [])].join(":")}
                    cover={p.cover}
                    pages={p.media?.slice(1) ?? []}
                    demo={p.links.find((l) => l.kind === "live")?.href ?? ""}
                  />
                  <input type="hidden" name="slug" value={p.slug} />
                  <label>
                    Project title
                    <input
                      required
                      name="title"
                      defaultValue={p.title}
                      maxLength={120}
                    />
                  </label>
                  <label>
                    Category
                    <input
                      name="category"
                      required
                      maxLength={60}
                      defaultValue={p.category}
                    />
                  </label>
                  <label>
                    Skills, separated by commas
                    <input name="stack" defaultValue={p.stack.join(", ")} />
                  </label>
                  <label>
                    Galaxy symbol
                    <select name="symbol" defaultValue={symbol}>
                      <option value="planet">Planet</option>
                      <option value="asteroid">Asteroid</option>
                      <option value="black-hole">Black hole</option>
                    </select>
                  </label>

                  <label>
                    Summary
                    <textarea
                      name="summary"
                      defaultValue={p.summary}
                      required
                      rows={3}
                      maxLength={2000}
                    />
                  </label>
                  <label>
                    Challenge
                    <textarea
                      name="challenge"
                      defaultValue={p.challenge}
                      rows={4}
                      maxLength={3000}
                    />
                  </label>
                  <label>
                    Outcome
                    <textarea
                      name="outcome"
                      defaultValue={p.outcome}
                      rows={4}
                      maxLength={3000}
                    />
                  </label>
                  <button>Save project</button>
                </form>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
