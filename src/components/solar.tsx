"use client";
import { useEffect, useRef, useState } from "react";
import { useExperience } from "./providers/experience-provider";
import { useProfessional } from "./mode";
import { track } from "@/lib/analytics";
import { ContactLink } from "./sections/contact-flight";
import satellites from "@/data/satellites.json";
import { moons as originals } from "@/lib/moons";
import type { Moon } from "@/lib/moons";
import css from "./solar.module.css";

// All maps are equirectangular. Cache longitude, latitude and lighting per
// pixel so rotating a sphere only needs a texture offset and a color lookup.
function Globe({name, solar=false, large=false,paused=false}:{name:string;solar?:boolean;large?:boolean;paused?:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const {motionEnabled}=useExperience();
  const size=large?240:solar?160:104;
  useEffect(()=>{
    const canvas=ref.current!;
    const ctx=canvas.getContext("2d");
    if(!ctx) return;
    let disposed=false, visible=false, timer=0, spin=0;
    const image=new Image();
    const texture=document.createElement("canvas");
    const source=texture.getContext("2d");
    if(!source)return;
    let draw=()=>{};
    const update=()=>{
      clearInterval(timer);
      if(!visible || document.hidden)return;
      draw();
      if(motionEnabled&&!paused)timer=window.setInterval(()=>{spin+=large?1.5:1;draw()},large?70:115);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    image.onload=()=>{
      if(disposed)return;
      const width=texture.width=image.width,height=texture.height=image.height;
      source.drawImage(image,0,0);
      const pixels=source.getImageData(0,0,width,height).data;
      const frame=ctx.createImageData(size,size);
      const offsets=new Int32Array(size*size), shade=new Float32Array(size*size);
      for(let k=0;k<size*size;k++){
        const x=((k%size)+0.5)*2/size-1, y=(Math.floor(k/size)+0.5)*2/size-1;
        const z=Math.sqrt(1-x*x-y*y);
        if(!Number.isFinite(z))continue;
        const u=0.5+Math.atan2(x,z)/(2*Math.PI)+(name==="earth"?0.21:0);
        const v=0.5+Math.asin(y)/Math.PI;
        offsets[k]=Math.floor(v*height)*width+Math.floor(u*width)%width;
        shade[k]=name==="sun"?1.14:solar?0.52+0.79*z:0.14+1.17*Math.max(0,0.6*z-0.63*x-0.49*y);
        frame.data[k*4+3]=255;
      }
      draw=()=>{
        const shift=Math.floor(spin)%width;
        for(let k=0;k<shade.length;k++){
          if(!shade[k])continue;
          const off=offsets[k], at=4*(off+shift-(off%width+shift>=width?width:0));
          for(let c=0;c<3;c++)frame.data[4*k+c]=pixels[at+c]*shade[k];
        }
        ctx.putImageData(frame,0,0);
      };
      observer.observe(canvas);
      document.addEventListener("visibilitychange",update);
    };
    image.src="/planets/"+name+".webp";
    let last=0;
    const drag=(e:PointerEvent)=>{
      if(!canvas.hasPointerCapture(e.pointerId))return;
      if(!image.width)return;
      spin=(spin+(last-e.clientX)*2+image.width*10)%image.width;
      last=e.clientX;draw();
    };
    const start=(e:PointerEvent)=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)};
    if(large){
      canvas.addEventListener("pointerdown",start);
      canvas.addEventListener("pointermove",drag);
    }
    return ()=>{
      disposed=true;clearInterval(timer);observer.disconnect();
      document.removeEventListener("visibilitychange",update);
      canvas.removeEventListener("pointerdown",start);
      canvas.removeEventListener("pointermove",drag);
    };
  },[name,solar,large,motionEnabled,size,paused]);
  return <canvas className={css.globe} ref={ref} width={size} height={size} aria-hidden="true"/>;
}

export const destinations=[
  ["Earth","About","about",1],
  ["Saturn","Projects","missions",1.1],
  ["Mars","Skills","expertise",0.86],
  ["Jupiter","Experience","journey",1.2],
  ["Venus","Services","services",0.93],
  ["Neptune","Ideas","innovation",0.94],
  ["Mercury","Resume","resume",0.76],
  ["Uranus","Contact","contact",0.92],
] as const;


const intros = [
  "I?m Akash Pandey, a B.Tech student at AKTU in Ghaziabad.",
  "Explore my software projects and case studies.",
  "I use React, Node.js, Express and Cloud Firestore.",
  "I built a portal for teachers and students to manage school results.",
  "I build web interfaces and connect them to APIs.",
  "I?m exploring interactive 3D interfaces in this portfolio.",
  "I?m in my second year of B.Tech at AKTU.",
  "Get in touch with me about a project.",
];

function worldPosition(index:number,angle:number,tilt:number){
  const a=angle+2*Math.PI*index/destinations.length;
  const x=Math.cos(a), y=Math.sin(a);
  return {
    left:(50+39*x).toFixed(4)+"%",
    top:(48+47*Math.sin(tilt)*y).toFixed(4)+"%",
    transform:"translate(-50%,-50%) scale("+(1+y*0.055).toFixed(4)+")",
  };
}


type Planet=keyof typeof satellites;

function MoonCloud({count}:{count:number}){
  if(!count)return null;
  return <svg className={css.cloud} aria-hidden="true" viewBox="-100 -100 200 200">
    {[0,1,2].map(group=><g key={group}>
      {Array.from({length:Math.ceil((count-group)/3)},(_,j)=>{
        const i=j*3+group;
        const a=i*2.39996;
        const r=count<5?71+i*9:59+36*((i*.3571)%1);
        return <circle key={i} cx={(r*Math.cos(a)).toFixed(2)} cy={(r*Math.sin(a)).toFixed(2)} r={i<4?4.4:count>50?1.1:2.1} opacity={i<4?1:.66}/>;
      })}
    </g>)}
  </svg>
}

export function SolarMap({moons}:{moons:(Moon|null)[]}){
  const [planet,setPlanet]=useState<Planet>("Earth");
  const [query,filter]=useState("");
  const reader=useRef<HTMLDialogElement>(null);
  const [reading,read]=useState(false);
  const catalog=(p:Planet)=>satellites[p].flatMap(name=>{
    const i=originals.findIndex(m=>m.planet===p&&m.name===name);
    if(i<0)return [{name,fact:""}];
    const moon=moons[i];
    return moon?[{name:moon.name,fact:moon.fact}]:[];
  });
  const list=catalog(planet);
  const results=list.filter(m=>m.name.toLowerCase().includes(query.toLowerCase().trim()));

  const [active,preview]=useState<number|null>(null);
  const ref=useRef<HTMLDivElement>(null);
  const {motionEnabled}=useExperience();
  const angle=useRef(-0.35);
  const tilt=useRef(0.87);
  const drag=useRef<{x:number;y:number}|null>(null);
  const [paused,pause]=useState(false);
  useEffect(()=>{
    const host=ref.current!;
    const nodes=Array.from(host.querySelectorAll<HTMLElement>("[data-world]"));
    let lastAngle=NaN, lastTilt=NaN;
    const resize=new ResizeObserver(()=>{lastAngle=NaN});
    resize.observe(host);
    let frame=0, previous=0;
    function tick(now:number){
      const dt=Math.min(0.05,(now-previous)/1000);
      if(dt>=0.032 || drag.current!==null){
        previous=now;
        if(motionEnabled&&!paused&&!reading&&drag.current===null&&!host.matches(":focus-within, :has([data-world]:hover)"))angle.current+=dt*0.095;
        if(lastAngle===angle.current && lastTilt===tilt.current){frame=requestAnimationFrame(tick);return;}
        lastAngle=angle.current;lastTilt=tilt.current;
        const width=host.clientWidth,height=host.clientHeight;
        host.style.setProperty("--track", (47*Math.sin(tilt.current))+"%");
        nodes.forEach((el,i)=>{
          const pos=worldPosition(i,angle.current,tilt.current);
          Object.assign(el.style,pos);
          const a=angle.current+2*Math.PI*i/nodes.length;
          const direction=Math.atan2(Math.sin(a)*height*0.47*Math.sin(tilt.current), Math.cos(a)*width*0.39);
          el.style.setProperty("--light-angle",direction+Math.PI/2+"rad");
        });
      }
      frame=requestAnimationFrame(tick);
    }
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if(entry.isIntersecting) frame=requestAnimationFrame(tick);
    });
    observer.observe(host);
    return ()=>{resize.disconnect();observer.disconnect();cancelAnimationFrame(frame)};
  },[motionEnabled,paused,reading]);
  return <div className={css.map}>
    <div className={css.toolbar}>
      <button onClick={()=>{read(true);reader.current?.showModal()}}>Planet moons</button>
      {motionEnabled&&<button onClick={()=>pause(!paused)}>{paused?"Resume orbit":"Pause orbit"}</button>}
      <button onClick={()=>{angle.current=-0.35;tilt.current=0.87}}>Reset view</button>
    </div>
    <div ref={ref} className={css.sky} data-moving={motionEnabled&&!paused&&!reading}
      onPointerDown={e=>{if((e.target as Element).closest("a,button"))return;drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!==null){angle.current+=(e.clientX-drag.current.x)*0.009;tilt.current=Math.max(0.84,Math.min(0.91,tilt.current+(e.clientY-drag.current.y)*0.005));drag.current={x:e.clientX,y:e.clientY}}}}
      onLostPointerCapture={()=>{drag.current=null}}>
      <div className={css.sun}><Globe solar name="sun" paused={paused}/></div>
      {destinations.map(([name,label,id,radius],i)=>{
        const Destination=id==="contact"?ContactLink:"a";
        return <div key={id} data-world={name} className={css.world} style={worldPosition(i,-0.35,0.87)}>
        <Destination href={"#"+id} aria-label={label+" - "+name+" - "+intros[i]}
          onPointerEnter={()=>preview(i)} onPointerLeave={()=>preview(null)}
          onFocus={()=>preview(i)} onBlur={()=>preview(null)} onClick={()=>track("planet","Navigation")}>
          <div className={name==="Saturn"?css.saturn:css.planet} style={{width:radius*75+"%"}}>
            <MoonCloud count={catalog(name).length}/>
            <Globe solar name={name.toLowerCase()} paused={paused}/>
          </div>
          <strong>{label}</strong>
        </Destination>
        </div>})}
    </div>
    <dialog className={css.reader} ref={reader} onClose={()=>read(false)} aria-label="Planet moons">
      <form method="dialog"><button>Close</button></form>
      <h2>Planet moons</h2>
      <label>Planet
        <select value={planet} onChange={e=>{setPlanet(e.target.value as Planet);filter("")}}>
          {planets.map(p=><option key={p} value={p}>{p} ({catalog(p).length})</option>)}
        </select>
      </label>
      <div className={css.closeup} data-moving={motionEnabled&&reading&&!paused}>
        <MoonCloud count={list.length}/><Globe name={planet.toLowerCase()} paused={!reading||paused}/>
      </div>
      <p>{planet} &middot; {list.length} moons shown</p>
      {list.length>0&&<input aria-label="Search moons" placeholder="Search moons" value={query} onChange={e=>filter(e.target.value)}/>}
      <ul className={css.names}>{results.map((m,i)=><li key={i}>{m.name}{m.fact&&<small>{m.fact}</small>}</li>)}</ul>
      {list.length>0&&!results.length&&<p>No matches</p>}
      <p className={css.hint}>One dot per moon. Orbits and sizes are illustrative. <a href="https://ssd.jpl.nasa.gov/sats/discovery.html">NASA JPL catalogue</a></p>
    </dialog>
    <p className={css.preview}>{active===null?"Drag to rotate. Choose a planet to learn more about me.":<><b>{destinations[active][0]} - </b>{intros[active]}</>}</p>

  </div>
}


const planets:Planet[]=["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"];
const sizes=[4,5,5.4,4.4,8.5,7.4,6,5.8];

function Asteroids(){
  return <svg aria-hidden="true" className={css.belt} viewBox="-100 -100 200 200">
    {Array.from({length:270},(_,i)=>{
      const angle=i*2.399963;
      const radius=45+Math.sin(i*73)*2.7+Math.cos(i*15)*1.8;
      return <ellipse key={i} cx={radius*Math.cos(angle)} cy={radius*Math.sin(angle)}
        rx={0.22+i%5*0.095} ry={0.2+i%3*0.1} fill={i%3?"#b39986":"#f7e5bc"}/>;
    })}
  </svg>
}

export function SkillSystem({moons,turn,paused,pause}:{moons:Moon[];turn:number;paused:boolean;pause:(value:boolean)=>void}){
  const panel=useRef<HTMLDialogElement>(null);
  const [selected,select]=useState<Moon>();
  const [reading,read]=useState(false);
  function show(moon:Moon){select(moon);read(true);panel.current?.showModal()}

  const {motionEnabled}=useExperience();
  const moving=motionEnabled&&!paused&&!reading;
  return <>
    <div className={css.system} style={{transform:"rotate("+turn+"deg)", ["--undo" as string]:-turn+"deg"}} data-moving={moving} role="group" aria-label="Solar system">
      <div className={css.starSun} title="Sun"><Globe name="sun" paused={!moving}/></div>
      <Asteroids/>
      <div className={css.comet}/>
      {planets.map((name,index)=>{
        const radius=[10,13,16,18.5,28,32,35,38][index];
        const duration=index<4?38:88;
        const phase=(index%4)*25+(index<4?6:18);
        return <div key={name} className={css.path} style={{inset:(50-radius)+"%"}}>
          <div data-planet={name} className={css.body} style={{
            width:sizes[index]*50/radius+"%",animationDuration:duration+"s",
            animationDelay:-phase*duration/100+"s",offsetDistance:phase+"%"
          }}>
            <div className={name==="Saturn"?css.saturn:css.planet} title={name} role="img" aria-label={name}>
              <Globe name={name.toLowerCase()} paused={!moving}/>
            </div>
            <span>{name}</span>
        {moons.filter(m=>m.planet===name).map((m,i,list)=>
          <button className={css.moon} key={i} title={m.name} aria-label={m.name+" around "+name} onClick={()=>show(m)}
            style={{animationDelay:-18*i/list.length+"s",offsetDistance:100*i/list.length+"%"}} />)}

          </div>
        </div>
      })}
    </div>
    <div className={css.systemButtons}>
      {moons.length>0 && <button onClick={()=>show(moons[0])}>Explore moons</button>}
      {motionEnabled&&<button onClick={()=>pause(!paused)}>{paused?"Resume planets":"Pause planets"}</button>}
    </div>
    <dialog ref={panel} className={css.reader} onClose={()=>read(false)}>
      <form method="dialog"><button>Close ×</button></form>
      <h2>Explore moons</h2>
      {selected && <div aria-live="polite" className={css.fact}>
        <div className={css.lunar}><Globe name="moon" paused={!reading}/></div>
        <div><small>{selected.planet}</small><h3>{selected.name}</h3><p>{selected.fact}</p></div>
      </div>}
      <div className={css.choices}>{moons.map((m,i)=><button key={i} aria-pressed={selected===m} onClick={()=>select(m)}>{m.name}</button>)}</div>
      <p className={css.hint}>Selected moons, shown at an enlarged size. Mercury and Venus have no natural moons. The Moon texture is illustrative.</p>
    </dialog>
  </>
}

const missions=["Aryabhata","Rohini","Bhaskara","APPLE","INSAT","Cartosat","Oceansat","AstroSat"];
export function ProfileOrbit({links}:{links:{label:string;href:string}[]}){
  const professional=useProfessional();
  const {motionEnabled}=useExperience();
  if(professional)return null;
  return <div className={css.profile} aria-label="Profile links" role="group" data-moving={motionEnabled}>
    <div title="Drag to spin Earth" className={css.earth}><Globe name="earth" large/></div>
    {links.map(({label,href},i)=>
      <a key={href} href={href} target="_blank" rel="noopener noreferrer" style={{animationDelay:-48*i/links.length+"s",offsetDistance:100*i/links.length+"%"}}>
        <svg aria-hidden="true" width="40" height="23" viewBox="0 0 40 23" fill="#174d70" stroke="#92d6ff">
          <path d="M1 7h12v10H1zM27 7h12v10H27zM7 7v10M33 7v10M1 12h38"/>
          <path d="M14 5h12v14H14zM16 3q4 5 8 0" fill="#dfa54d" stroke="#ffe7a6"/>
        </svg>
        <strong>{label} ↗</strong><small>{missions[i%missions.length]}</small>
      </a>)}
  </div>
}
