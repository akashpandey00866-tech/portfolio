import Link from "next/link";
import {readMoons} from "@/lib/moon-store";
import {moonSettingsId} from "@/lib/moons";
import {ProfileOrbit} from "@/components/solar";
import { siteConfig } from "@/data/portfolio";
import { Projects } from "@/components/sections/projects";
import { ContactForm } from "@/components/sections/contact-form";
import { catalog } from "@/lib/catalog";
import { link } from "@/lib/validation";

import {notFound} from "next/navigation";
import {Constellation} from "@/components/constellation";
import {skillMap} from "@/lib/skills";
import {sectionTitles} from "@/lib/public-sections";
type Props={params:Promise<{section:string}>;searchParams:Promise<{inquiry?:string}>};
export async function generateMetadata({params}:Props){
 const {section}=await params;
 return {title:sectionTitles[section] || "Portfolio"};
}
export default async function Section({params,searchParams}:Props){
 const {section}=await params;
 if(!Object.hasOwn(sectionTitles,section))notFound();
 const {content,projects}=await catalog();
  const profileLinks = [
    ...siteConfig.socials,
    {label:"School portal",href:"https://github.com/akashpandey00866-tech/schoolportal"},
    ...(content.profiles ?? []).flatMap(x=>x.url && link.safeParse(x.url).success ? [{label:x.title,href:x.url}] : []),
  ].filter((item,i,links)=>links.findIndex(x=>x.href===item.href)===i);
  const personalNotes: Record<string,string> = {
    experiences: "I built a school portal with React, Node.js and Express. Teachers manage records and students check their results.",
    services: "I build web interfaces, APIs and database-backed apps with React, Express and Cloud Firestore.",
    site_settings: "In this portfolio I'm exploring how planets and stars can help people find my projects and skills.",
    resumes: "Akash Pandey - Second-year B.Tech student at AKTU - Ghaziabad. My work includes a school results portal and this interactive portfolio.",
  };
  function chapter(id: string, title: string, key: string) {
    const items = content[key]?.filter((x) => x.title !== "SEO" && x.id !== moonSettingsId);
    return (
      <section className="chapter flow-root" id={id}>
        {key === "profiles" && <ProfileOrbit links={profileLinks} />}
        <h1>{title}</h1>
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
            <p>I built a school portal where teachers manage records and students check results. I used React, Node.js, Express and Cloud Firestore.</p>
            <div className="controls">
              <a className="destination" href="https://github.com/akashpandey00866-tech/schoolportal">School portal code ↗</a>
              {siteConfig.socials.map(s => <a className="destination" key={s.kind} href={s.href}>{s.label} ↗</a>)}
            </div>
          </article>
        ) : (
          <p>{personalNotes[key]}</p>
        )}
      </section>
    );
  }

 async function render(){
 switch(section){
 case "about":return chapter("about","About me","profiles");
 case "experience":return chapter("journey","Experience","experiences");
 case "services":return chapter("services","Services","services");
 case "ideas":return chapter("innovation","Ideas","site_settings");
 case "resume":return chapter("resume","Resume","resumes");
 case "contact":return <ContactForm status={(await searchParams).inquiry}/>;
 case "projects":return <Projects projects={projects}/>;
 case "skills":return <Constellation skills={skillMap(content.technologies??[],projects,await readMoons(content.site_settings))}/>;
 default:notFound();
 }}
 return <div className="portfolio-page"><Link className="orbit-back" href="/">&#8592; Back to orbit</Link>{await render()}</div>
}