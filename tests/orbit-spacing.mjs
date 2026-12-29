import {chromium} from "playwright-core";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",args:["--disable-webgl"]});
try {
 const p=await browser.newPage();
 await p.goto(process.env.SITE_URL||"http://127.0.0.1:3310");
 await p.getByText("Pause orbit",{exact:true}).click();
 for(const width of [320,360,390,600,768,1001,1024,1280,1536,1920]){
  await p.setViewportSize({width,height:800});
  const result=await p.evaluate(()=>{
   const worlds=[...document.querySelectorAll(".exploring [data-world]")];
   const sky=worlds[0].parentElement;
   const sun=sky.firstElementChild.getBoundingClientRect();
   const initial=worlds.map(w=>w.style.cssText);
   const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   try {
    for(const tilt of [.84,.91]){
     for(let deg=0;deg<360;deg+=3){
      worlds.forEach((w,i)=>{
       const a=(deg+45*i)*Math.PI/180;
       w.style.left=50+39*Math.cos(a)+"%";
       w.style.top=48+47*Math.sin(tilt)*Math.sin(a)+"%";
       w.style.transform="translate(-50%,-50%) scale("+(1+.055*Math.sin(a))+")";
      });
      const boxes=worlds.map(w=>{
       const g=w.querySelector("canvas").getBoundingClientRect();
       const label=w.querySelector("strong").getBoundingClientRect();
       const ring=w.dataset.world==="Saturn"?g.width*.32:0;
       return [label,{left:g.left-ring,right:g.right+ring,top:g.top,bottom:g.bottom}];
      });
      for(const [i,parts] of boxes.entries())for(const box of parts){
       if(box.left<0||box.right>innerWidth||intersects(box,sun))return {deg,i,tilt};
       for(let j=i+1;j<boxes.length;j++)if(boxes[j].some(b=>intersects(box,b)))return {deg,i,j,tilt};
      }
     }
    }
    return null;
   }finally{worlds.forEach((w,i)=>w.style.cssText=initial[i])}
  });
  console.log(width,result||"OK");
  if(result)process.exitCode=1;
  assert.equal(await p.locator(".exploring [data-world]").count(),8);
 }
}finally{await browser.close()}

