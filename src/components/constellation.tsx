"use client";
import css from "./milky-way.module.css";
import {useExperience} from "./providers/experience-provider";
import {track} from "@/lib/analytics"
import Link from "next/link";
import { useState, useRef, type CSSProperties } from "react";
import type { Project } from "@/data/portfolio";
import { useProfessional } from "./mode";
const stars = [
  "Sirius", "Vega", "Polaris", "Rigel", "Altair", "Deneb", "Antares", "Capella",
  "Arcturus", "Procyon", "Spica", "Aldebaran", "Betelgeuse", "Castor", "Pollux", "Regulus",
  "Canopus", "Bellatrix", "Mira", "Alnitak", "Alnilam", "Mintaka", "Achernar", "Alcor",
  "Mizar", "Dubhe", "Merak", "Algol", "Fomalhaut", "Hadar", "Acrux", "Alkaid",
  "Hamal", "Diphda", "Shaula", "Nunki", "Atria", "Adhara", "Mirach", "Sadr",
];
const star = (i: number) => stars[i % stars.length];
export function Constellation({
  tools,
  projects,
  tech,
  choose,
}: {
  tools: string[];
  projects: Project[];
  tech: string;
  choose: (t: string) => void;
}) {
  const [query,search]=useState("");
  const [turn,rotate]=useState(0);
  const [hover,highlight]=useState("");
  const start=useRef(0);
  const professional=useProfessional();
  const {motionEnabled}=useExperience();
  const matches=projects.filter(p=>p.stack.includes(tech));
  const skills=tools.map((tool,i)=>({tool,i,name:star(i)})).filter(({tool,name})=>
    (tool+" "+name).toLowerCase().includes(query.trim().toLowerCase()));
  function select(tool:string){
    track("technology","Selected");
    choose(tech===tool?"":tool);
  }
  const active=hover||tech;
  return <section id="expertise" className="chapter">
    <h2>{professional?"Skills":"Milky Way of skills"}</h2>
    <p>{!professional && "Drag the galaxy to rotate it. "}Choose a star or skill to see the projects that use it.</p>
    {!tools.length?<p>No skills added yet.</p>:<div className={css.layout} style={professional?{gridTemplateColumns:"1fr"}:undefined}>
      {!professional&&<div className={css.frame}
        onPointerDown={e=>{
          if((e.target as Element).closest("button"))return;
          start.current=e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e=>{
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
          const delta=e.clientX-start.current;
          start.current=e.clientX;
          rotate(t=>t+delta*0.45);
        }}>
        <div className={css.info}>{active?star(tools.indexOf(active))+" · "+active:skills.length+" skills"}</div>
        <div className={css.disc}>
          <div className={css.orbit} style={{"--spin":turn+"deg",transition:motionEnabled?"transform 80ms linear":"none"} as CSSProperties}>
            {skills.map(({tool,i,name})=>{
              const r=12+31*Math.sqrt((i+0.25)/tools.length);
              const a=i*2.399963;
              return <button className={css.node} key={tool}
                style={{left:(50+r*Math.cos(a))+"%",top:(50+r*Math.sin(a))+"%","--light":["#ffbc65","#6ac5ff","#72ffe1"][i%3]} as CSSProperties}
                aria-label={name+" · "+tool} aria-pressed={tech===tool}
                onPointerEnter={()=>highlight(tool)} onPointerLeave={()=>highlight("")}
                onFocus={()=>highlight(tool)} onBlur={()=>highlight("")}
                onClick={()=>select(tool)}>
                <span>{tool}</span>
              </button>;
            })}
          </div>
        </div>
        <div className={css.buttons}>
          <button aria-label="Turn left" onClick={()=>rotate(turn-20)}>↶</button>
          <button onClick={()=>rotate(0)}>Reset</button>
          <button aria-label="Turn right" onClick={()=>rotate(turn+20)}>↷</button>
        </div>
      </div>}
      <div className={css.panel}>
        <label htmlFor="skill-search">Find a skill or star</label>
        <input id="skill-search" type="search" placeholder="Try React or Sirius" value={query} onChange={e=>search(e.target.value)}/>
        {tech&&<div aria-live="polite" className={css.focus}>
          <button className={css.clear} onClick={()=>choose("")}>{tech} ×</button>
          {!matches.length&&<p>No matching projects yet.</p>}
          {matches.map(p=><Link key={p.slug} href={"/projects/"+p.slug}>{p.title} ↗</Link>)}
        </div>}
        <div className={css.list}>
          {!skills.length&&<p>No match. Try a different name.</p>}
          {skills.map(({tool,name})=><button key={tool} aria-pressed={tech===tool}
            onPointerEnter={()=>highlight(tool)} onPointerLeave={()=>highlight("")}
            onFocus={()=>highlight(tool)} onBlur={()=>highlight("")} onClick={()=>select(tool)}>
            ✦ {tool}<small>{name}</small>
          </button>)}
        </div>
      </div>
    </div>}
    {!professional&&<small className={css.credit}><a href="https://www.eso.org/public/images/eso1339g/">Milky Way illustration</a> · NASA/JPL-Caltech/ESO/R. Hurt · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Stars mark skills, not sky positions.</small>}
  </section>
}
