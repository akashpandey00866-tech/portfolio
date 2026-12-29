"use client";
import { useEffect, useRef, useState } from "react";
import { useExperience } from "./providers/experience-provider";
import { useProfessional } from "./mode";
import { track } from "@/lib/analytics";
import type { Moon } from "@/lib/moons";
import css from "./solar.module.css";

// All maps are equirectangular. Cache longitude, latitude and lighting per
// pixel so rotating a sphere only needs a texture offset and a color lookup.
function Globe({name, large=false,paused=false}:{name:string;large?:boolean;paused?:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const {motionEnabled}=useExperience();
  const size=large?240:104;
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
        shade[k]=name==="sun"?1.14:0.14+1.17*Math.max(0,0.6*z-0.63*x-0.49*y);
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
  },[name,large,motionEnabled,size,paused]);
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

export function SolarMap({moons}:{moons:Moon[]}){
  const panel=useRef<HTMLDialogElement>(null);
  const [selected,select]=useState<Moon>();
  const [reading,read]=useState(false);
  function show(moon:Moon){select(moon);read(true);panel.current?.showModal()}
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
    let frame=0, previous=0;
    function tick(now:number){
      const dt=Math.min(0.05,(now-previous)/1000);
      if(dt>=0.032 || drag.current!==null){
        previous=now;
        if(motionEnabled&&!paused&&!reading&&drag.current===null&&!host.matches(":focus-within, :has([data-world]:hover)"))angle.current+=dt*0.095;
        if(lastAngle===angle.current && lastTilt===tilt.current){frame=requestAnimationFrame(tick);return;}
        lastAngle=angle.current;lastTilt=tilt.current;
        host.style.setProperty("--track", (47*Math.sin(tilt.current))+"%");
        nodes.forEach((el,i)=>{
          const a=angle.current+2*Math.PI*i/nodes.length;
          const depth=Math.sin(a)*Math.cos(tilt.current);
          el.style.left=(50+39*Math.cos(a))+"%";
          el.style.top=(48+47*Math.sin(a)*Math.sin(tilt.current))+"%";
          el.style.transform="translate(-50%,-50%) scale("+(1+depth*0.19)+")";
        });
      }
      frame=requestAnimationFrame(tick);
    }
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if(entry.isIntersecting) frame=requestAnimationFrame(tick);
    });
    observer.observe(host);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[motionEnabled,paused,reading]);
  return <div className={css.map}>
    <div className={css.toolbar}>
      {moons.length>0 && <button onClick={()=>show(moons[0])}>Explore moons</button>}
      {motionEnabled&&<button onClick={()=>pause(!paused)}>{paused?"Resume orbit":"Pause orbit"}</button>}
      <button onClick={()=>{angle.current=-0.35;tilt.current=0.87}}>Reset view</button>
    </div>
    <div ref={ref} className={css.sky} data-moving={motionEnabled&&!paused&&!reading}
      onPointerDown={e=>{if((e.target as Element).closest("a,button"))return;drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!==null){angle.current+=(e.clientX-drag.current.x)*0.009;tilt.current=Math.max(0.65,Math.min(0.97,tilt.current+(e.clientY-drag.current.y)*0.005));drag.current={x:e.clientX,y:e.clientY}}}}
      onLostPointerCapture={()=>{drag.current=null}}>
      <div className={css.sun}><Globe name="sun" paused={paused}/></div>
      {destinations.map(([name,label,id,radius])=>
        <div key={id} data-world={name} className={css.world}>
        <a href={"#"+id} onClick={()=>track("planet","Navigation")}>
          <div className={name==="Saturn"?css.saturn:css.planet} style={{width:radius*82+"%"}}>
            <Globe name={name.toLowerCase()} paused={paused}/>
          </div>
          <strong>{label}</strong><small>{name}</small>
        </a>
        {moons.filter(m=>m.planet===name).map((m,i,list)=>
          <button className={css.moon} key={i} title={m.name} aria-label={m.name+" around "+name} onClick={()=>show(m)}
            style={{animationDelay:-18*i/list.length+"s",offsetDistance:100*i/list.length+"%"}} />)}
        </div>)}
    </div>
    <p className={css.hint}>Drag to turn the orbit. Pick a planet to visit a section.</p>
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
  </div>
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
