import { Portrait } from "../../../app/admin/portrait";
import Link from "next/link";
export const resources = {
  projects: ["Projects", "projects"],
  client_inquiries: ["Client inquiries", "inquiries"],
  project_media: ["Project images", "media"],
  technologies: ["Skills", "skills"],
} as const;
export type Resource = keyof typeof resources;
export function Overview({
  counts,
}: {
  counts: { table: Resource; count: number | null }[];
}) {
  return (
    <>
      <div className="welcome">
        <Portrait />
        <div>
          <small>Portfolio Studio</small>
          <h2>
            Manage your
            <br />
            portfolio.
          </h2>
          <p>Update your homepage or start a project draft.</p>
          <div className="controls">
            <Link href="/admin/home">Edit homepage</Link>
            <Link href="/admin/projects/new">Add project</Link>
          </div>
        </div>
      </div>
      <div className="admin-grid">
        {counts.map(({ table, count }) => (
          <Link key={table} href={"/admin/" + resources[table][1]}>
            <article>
              <span>{resources[table][0]}</span>
              <strong>{count ?? "—"}</strong>
              <small>Manage →</small>
            </article>
          </Link>
        ))}
      </div>
      <section className="report-panel">
        <h2>Publish a project</h2>
        <p>
          Save a draft, add its screenshots, then change its visibility to
          Published. Drafts are visible only in this workspace.
        </p>
        <div className="controls">
          <Link href="/admin/projects">Manage projects</Link>
          <Link href="/admin/media">Upload screenshots</Link>
          <Link href="/admin/universe">Edit planet</Link>
        </div>
      </section>
      <section className="report-panel">
        <h2>Visitor privacy</h2>
        <p>
          Analytics start paused. Choose how long to retain data and whether to
          offer visitors a choice.
        </p>
        <Link href="/admin/analytics">Review analytics settings →</Link>
      </section>
    </>
  );
}
