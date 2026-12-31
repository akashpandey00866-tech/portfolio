import { guides } from "@/lib/skills";
import Image from "next/image";
import { Find, Steps, Save } from "./tools";
import { Menu, UploadPicker } from "./interactive";
import { Portrait } from "../portrait";
import { identityDefaults } from "@/lib/local-sections";
import {
  LayoutDashboard,
  ArrowUpRight,
  Plus,
  ExternalLink,
  LogOut,
} from "lucide-react";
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
    id = key ? await saveContent(form) : await updateLocal(form);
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
  const [list, content] = await Promise.all([localProjects(), localContent()]);
  const identity = content.home[0]?.identity ?? identityDefaults;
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
  const guide =
    key === "technologies" && row ? guides[row.title.toLowerCase()] : undefined;
  const items = editing
    ? list.map((x) => ({
        id: x.slug,
        title: x.title,
        state: x.hidden ? "draft" : "published",
      }))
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
    Dashboard: LayoutDashboard,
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
    <main className="console local-editor studio-shell">
      <aside>
        <Link className="studio-brand" href="/admin/local">
          <span aria-hidden="true">{"///"}</span>Portfolio Studio
        </Link>
        <Menu links={nav} active={active} />
        <nav aria-label="Manage portfolio">
          {nav.map(([title, href], i) => {
            const Icon = icons[title] ?? Globe;
            return (
              <div key={title}>
                {i === 1 && <small>Content</small>}
                {i === 11 && <small>Tools</small>}
                <Link
                  href={href}
                  aria-current={title === active ? "page" : undefined}
                >
                  <Icon size={17} />
                  {title}
                </Link>
              </div>
            );
          })}
        </nav>
        <Link href="/admin/local/account">Change password</Link>
        <form action={signOut}>
          <button>
            <LogOut size={16} />
            Sign out
          </button>
        </form>
      </aside>
      <div className="studio-main">
        <header>
          <Find
            items={[
              ...nav.map(([label, href]) => ({ label, href })),
              ...list.map((p) => ({
                label: p.title,
                href: "/admin/local?project=" + p.slug,
              })),
              ...keys.flatMap((k) =>
                content[k].map((t) => ({
                  label: sections[k][0] + " / " + t.title,
                  href: "/admin/local?section=" + k + "&id=" + t.id,
                })),
              ),
            ]}
          />
          <Link href="/" target="_blank">
            View portfolio <ExternalLink size={15} />
          </Link>
        </header>
        <div className="desk">
          <div className="desk-heading">
            <h1>{active}</h1>
            <span>Local workspace</span>
          </div>
          {!key && !editing ? (
            <section>
              <div className="welcome">
                <Portrait photo={identity.portrait} />
                <div>
                  <small>{identity.brand}</small>
                  <h2>
                    Welcome back,
                    <br />
                    {content.home[0].title.split(" ")[0]}.
                  </h2>
                  <p>Edit your pages and preview changes on this computer.</p>
                  <div className="controls">
                    <Link href="/admin/local?section=home">
                      Edit homepage <ArrowUpRight size={16} />
                    </Link>
                    <Link href="/admin/local?project=new">
                      <Plus size={16} /> Add project
                    </Link>
                  </div>
                </div>
              </div>
              <div className="studio-metrics">
                {[
                  [
                    "Projects",
                    list.filter((p) => !p.hidden).length,
                    "/admin/local?project=",
                  ],
                  [
                    "Skills",
                    content.technologies.filter((r) => r.state !== "draft")
                      .length,
                    "/admin/local?section=technologies",
                  ],
                  [
                    "Social links",
                    content.socials.filter((r) => r.state !== "draft").length,
                    "/admin/local?section=socials",
                  ],
                ].map(([label, count, href]) => {
                  const Icon = icons[String(label)];
                  return (
                    <Link key={label} href={String(href)}>
                      <Icon />
                      <span>{label}</span>
                      <strong>{count}</strong>
                      <ArrowUpRight size={16} />
                    </Link>
                  );
                })}
              </div>
              <div className="workspace">
                <div className="shelf">
                  <h2>Projects</h2>
                  {list.map((item) => (
                    <Link
                      key={item.slug}
                      href={"/admin/local?project=" + item.slug}
                    >
                      <Image
                        alt=""
                        src={item.cover}
                        unoptimized
                        width={78}
                        height={54}
                      />
                      <span>
                        {item.title}
                        <small>{item.hidden ? "Hidden" : item.category}</small>
                      </span>
                      <ArrowUpRight size={18} />
                    </Link>
                  ))}
                </div>
                <div className="shelf">
                  <h2>Quick actions</h2>
                  <UploadPicker
                    projects={list.map(({ title, slug }) => ({ title, slug }))}
                  />
                  {(
                    [
                      [
                        "Add a skill",
                        "/admin/local?section=technologies&id=new",
                        CodeXml,
                      ],
                      [
                        "Update resume",
                        "/admin/local?section=resumes",
                        FileText,
                      ],
                      ["Read messages", "/admin/local/inbox", Inbox],
                    ] as const
                  ).map(([label, href, Icon]) => (
                    <Link key={String(label)} href={String(href)}>
                      <Icon size={18} />
                      {String(label)}
                      <ArrowUpRight size={15} />
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <section className="min-w-0">
              <div className="controls mb-4">
                {(!key || !single(key)) && (
                  <Link href={base + "new"}>
                    + Add{" "}
                    {key === "technologies"
                      ? "skill"
                      : key
                        ? "entry"
                        : "project"}
                  </Link>
                )}
                <Link
                  target="_blank"
                  href={key ? sections[key][1] : "/projects"}
                >
                  View page
                </Link>
              </div>
              <div
                className={
                  items.length === 1 && id !== "new" && project !== "new"
                    ? "single-item"
                    : "grid gap-4 md:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)]"
                }
              >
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
                      {x.state === "draft" && <small> Hidden</small>}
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
                        Check required fields, link format and file size. Skill
                        names must be unique.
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
                    {key === "home" && (
                      <>
                        <label>
                          Portfolio heading
                          <input
                            name="brand"
                            required
                            maxLength={28}
                            defaultValue={identity.brand}
                          />
                        </label>
                        <label>
                          Job title
                          <input
                            name="role"
                            required
                            maxLength={60}
                            defaultValue={identity.role}
                          />
                        </label>
                        <label>
                          Location
                          <input
                            name="location"
                            required
                            maxLength={80}
                            defaultValue={identity.location}
                          />
                        </label>
                        <label>
                          Short headline
                          <textarea
                            name="pitch"
                            required
                            maxLength={160}
                            defaultValue={identity.pitch}
                          />
                        </label>
                        <div className="photo-row">
                          <Image
                            src={
                              identity.portrait
                                ? "/local-cover/" + identity.portrait
                                : "/akash-portrait.png"
                            }
                            alt="Current portrait"
                            width={72}
                            height={84}
                            unoptimized
                          />
                          <label>
                            Profile photo (PNG, JPG or WebP up to 5 MB)
                            <input
                              type="file"
                              accept="image/png,image/webp,image/jpeg"
                              name="portrait"
                            />
                          </label>
                        </div>
                        {identity.portrait && (
                          <label className="check">
                            <input type="checkbox" name="resetPhoto" />
                            Restore original photo
                          </label>
                        )}
                      </>
                    )}
                    {row?.id.startsWith("tech-") && (
                      <p>
                        This name connects the skill to projects. You can change
                        its description and link.
                      </p>
                    )}
                    {key !== "socials" && (
                      <label>
                        {key === "home" ? "Introduction" : "Description"}
                        <textarea
                          name="body"
                          rows={7}
                          maxLength={4000}
                          defaultValue={row?.body || guide?.[0]}
                          required={key !== "contact"}
                        />
                      </label>
                    )}
                    {key === "technologies" && (
                      <>
                        <label>
                          Key concepts
                          <textarea
                            name="concepts"
                            rows={2}
                            maxLength={1000}
                            defaultValue={row?.concepts ?? guide?.[1]}
                          />
                        </label>
                        <label>
                          Example
                          <textarea
                            name="example"
                            rows={3}
                            maxLength={1000}
                            defaultValue={row?.example ?? guide?.[2]}
                          />
                        </label>
                      </>
                    )}
                    {key === "resumes" && (
                      <>
                        <label>
                          Resume PDF (up to 5 MB)
                          <input
                            type="file"
                            name="pdf"
                            accept="application/pdf"
                          />
                        </label>
                        {row?.path && (
                          <>
                            <a href={"/assets/" + row.path}>
                              Download current PDF
                            </a>
                            <label className="check">
                              <input type="checkbox" name="removePdf" />
                              Remove PDF from portfolio
                            </label>
                          </>
                        )}
                      </>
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
                    {!single(key) && (
                      <label className="check">
                        <input
                          type="checkbox"
                          name="hidden"
                          defaultChecked={row?.state === "draft"}
                        />
                        Hide from the portfolio
                      </label>
                    )}
                    <Save text="Save changes" />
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
                        Check the project fields, HTTPS link and images. Use
                        PNG, JPEG or WebP up to 16 megapixels each and 5 MB
                        total per save.
                      </p>
                    )}
                    {p.slug !== "new" && (
                      <Link href={"/projects/" + p.slug}>
                        View case study ↗
                      </Link>
                    )}
                    <label className="check">
                      <input
                        type="checkbox"
                        name="featured"
                        defaultChecked={p.featured}
                      />
                      Feature on homepage
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        name="hidden"
                        defaultChecked={p.hidden}
                      />
                      Hide from the portfolio
                    </label>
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
                      Short card description
                      <input
                        name="tagline"
                        maxLength={180}
                        defaultValue={p.tagline.slice(0, 180)}
                      />
                    </label>
                    <label>
                      GitHub or source link
                      <input
                        type="url"
                        name="source"
                        pattern="https://.+"
                        placeholder="https://github.com/..."
                        defaultValue={
                          p.links.find((l) => l.kind === "code")?.href ?? ""
                        }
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
                    <Steps initial={p.approach} />
                    <label>
                      Outcome
                      <textarea
                        name="outcome"
                        defaultValue={p.outcome}
                        rows={4}
                        maxLength={3000}
                      />
                    </label>
                    <Save text="Save project" />
                  </form>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
