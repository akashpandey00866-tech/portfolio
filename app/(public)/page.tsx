import Image from "next/image";
import { siteConfig } from "@/data/portfolio";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { ContactForm } from "@/components/sections/contact-form";
import { catalog } from "@/lib/catalog";
import { link } from "@/lib/validation";
import { MapStage } from "@/components/map";
export async function generateMetadata() {
  const { content } = await catalog();
  return {
    description:
      content.site_settings?.find((s) => s.title === "SEO")?.body ||
      "Akash Pandey · B.Tech at AKTU · Software projects and case studies",
  };
}
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ inquiry?: string }>;
}) {
  const { content, projects } = await catalog();
  function chapter(id: string, title: string, key: string) {
    const items = content[key]?.filter((x) => x.title !== "SEO");
    return (
      <section className="chapter flow-root" id={id}>
        {key === "profiles" && <Image src="/images/emerald-planet.jpg" alt="Emerald planet with golden rings" width={857} height={1200} className="mb-5 aspect-[5/3] w-full rounded-2xl object-cover sm:float-right sm:ml-8 sm:w-2/5" />}
        <h2>{title}</h2>
        {items?.length ? (
          items.map((x) => (
            <article key={x.id}>
              <h3>{x.title}</h3>
              <p>{x.body}</p>
              {x.url && link.safeParse(x.url).success && (
                <a href={x.url} rel="noreferrer">
                  {x.title} ↗
                </a>
              )}
              {key === "resumes" && x.path && (
                <a data-measure="resume" href={"/assets/" + x.path}>Download PDF</a>
              )}
            </article>
          ))
        ) : key === "profiles" ? (
          <article>
            <h3>{siteConfig.name}</h3>
            <p>{siteConfig.role} · {siteConfig.location}</p>
            <p>My work includes a school management and result portal built with React, Node.js, Express and Cloud Firestore.</p>
            <div className="controls">
              <a className="destination" href="https://github.com/akashpandey00866-tech/schoolportal">School portal source ↗</a>
              {siteConfig.socials.map(s => <a className="destination" key={s.kind} href={s.href}>{s.label} ↗</a>)}
            </div>
          </article>
        ) : (
          <p>No published {title.toLowerCase()} yet.</p>
        )}
      </section>
    );
  }
  return (
    <>
      <div className="relative">
        <MapStage />
        <Hero />
      </div>
      {chapter("about", "Profile", "profiles")}
      <Projects
        projects={projects}
        skills={content.technologies?.map((t) => t.title) ?? []}
      />
      {chapter("journey", "Experience", "experiences")}
      {chapter("services", "Services", "services")}
      {chapter("innovation", "Innovation", "site_settings")}
      {chapter("resume", "Resume", "resumes")}
      <ContactForm status={(await searchParams).inquiry} />
    </>
  );
}
