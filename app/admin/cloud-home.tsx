import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { admin } from "@/lib/supabase/server";
import { identityDefaults } from "@/lib/local-sections";
import { siteConfig } from "@/data/portfolio";
import { studioId, studioSchema, readStudio } from "@/lib/studio-home";
import { Save } from "./local/tools";

async function publish(form: FormData) {
  "use server";
  const { db } = await admin();
  const urls = form.getAll("url");
  const links = form
    .getAll("label")
    .map((label, i) => ({ label, url: urls[i] }))
    .filter((r) => r.label || r.url);
  const result = studioSchema.safeParse({ ...Object.fromEntries(form), links });
  if (!result.success) redirect("/admin/home?notice=invalid");
  const { error } = await db
    .from("site_settings")
    .upsert({
      id: studioId,
      title: "Portfolio homepage",
      body: JSON.stringify(result.data),
      state: "published",
    });
  if (error) redirect("/admin/home?notice=error");
  updateTag("public-portfolio");
  revalidatePath("/", "layout");
  redirect("/admin/home?notice=saved");
}
export function CloudHome({ body }: { body?: string }) {
  const current = readStudio(body) ?? {
    ...identityDefaults,
    name: siteConfig.name,
    intro: siteConfig.role,
    contact: "Contact me",
    message: "",
    links: siteConfig.socials.map((s) => ({ label: s.label, url: s.href })),
  };
  return (
    <form action={publish} className="fields cloud-home">
      <h2>Homepage</h2>
      {(
        [
          ["name", "Your name", 100],
          ["brand", "Portfolio heading", 28],
          ["role", "Job title", 60],
          ["location", "Location", 80],
          ["pitch", "Short headline", 160],
        ] as const
      ).map(([name, label, max]) => (
        <label key={name}>
          {label}
          <input
            name={name}
            required
            maxLength={max}
            defaultValue={current[name]}
          />
        </label>
      ))}
      <label>
        Introduction
        <textarea
          name="intro"
          required
          rows={4}
          maxLength={1600}
          defaultValue={current.intro}
        />
      </label>
      <h2>Contact page</h2>
      <label>
        Heading
        <input
          name="contact"
          maxLength={90}
          required
          defaultValue={current.contact}
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          maxLength={800}
          defaultValue={current.message}
        />
      </label>
      <h2>Social links</h2>
      <p>Enter a name and HTTPS address. Clear both fields to remove a link.</p>
      {Array.from({ length: 6 }, (_, i) => (
        <div className="link-fields" key={i}>
          <label>
            Name {i + 1}
            <input
              name="label"
              maxLength={60}
              defaultValue={current.links[i]?.label}
            />
          </label>
          <label>
            Link {i + 1}
            <input
              name="url"
              type="url"
              maxLength={700}
              pattern="https://.+"
              defaultValue={current.links[i]?.url}
            />
          </label>
        </div>
      ))}
      <Save text="Publish changes" />
    </form>
  );
}
