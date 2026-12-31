import {ProfessionalPage} from "@/components/professional-page";
import Link from "next/link";
import {catalog} from "@/lib/catalog";
import {readMoons} from "@/lib/moon-store";
import {skillMap,guides} from "@/lib/skills";
import {notFound} from "next/navigation";
import {link} from "@/lib/validation";
import {SkillPortrait} from "@/components/solar";
type Props={params:Promise<{slug:string}>};
async function lookup(slug:string){
 const {content,projects}=await catalog();
 const entries=content.technologies??[];
 const skill=skillMap(entries,(await catalog()).skillProjects??projects,await readMoons(content.site_settings)).find(s=>s.slug===slug);
 if(!skill)notFound();
 const key=skill.name.toLowerCase();
 return {skill,entry:entries.find(t=>t.title.trim().toLowerCase()===key),guide:guides[key],matches:projects.filter(p=>p.stack.some(t=>t.trim().toLowerCase()===key))};
}
export async function generateMetadata({params}:Props){
 const {skill}=await lookup((await params).slug);
 return {title:skill.name+" | Skills"};
}
export default async function SkillPage({params}:Props){
 const {skill,entry,guide,matches}=await lookup((await params).slug);
 const concepts=entry?.concepts??guide?.[1],example=entry?.example??guide?.[2];
 return <ProfessionalPage section="skills" detail={skill.name}><div className="portfolio-page">
 <Link className="orbit-back" href="/skills">&#8592; All skills</Link>
 <article className="chapter skill-detail">
 <SkillPortrait skill={skill}/>
 <small>{skill.kind} / {skill.body} {skill.parent&&"around "+skill.parent}</small>
 <h1>{skill.name}</h1>
 {entry?.body&&<p className="whitespace-pre-line">{entry.body}</p>}
 {!entry?.body&&guide&&<p>{guide[0]}</p>}
 {concepts&&<><h2>Key concepts</h2><p>{concepts}</p></>}
 {example&&<><h2>Example</h2><p>{example}</p></>}
 {!guide&&!entry?.body&&<p>{skill.name} is part of my technology stack.</p>}
 {entry?.url&&link.safeParse(entry.url).success&&<a href={entry.url}>Learn more about {skill.name} &#8599;</a>}
 {matches.length>0&&<><h2>Projects using {skill.name}</h2>{matches.map(p=><a className="skill-project" key={p.slug} href={"/projects/"+p.slug}>{p.title} &#8594;<p>{p.summary}</p></a>)}</>}
 </article></div></ProfessionalPage>
}