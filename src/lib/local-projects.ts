import "server-only";
import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { projects, type Project } from "@/data/portfolio";
import { planetFor, planetSchema } from "./planet";
import { localEnabled } from "./local-account";
import { prepareUpload } from "./upload";

const schema=z.object({
  slug:z.string().refine(value=>projects.some(p=>p.slug===value)),
  title:z.string().trim().min(1).max(120),
  summary:z.string().trim().min(1).max(2000),
  challenge:z.string().trim().max(3000),
  outcome:z.string().trim().max(3000),
  symbol:planetSchema.shape.symbol,
  image:z.string().uuid().optional(),
});
export async function localProjects():Promise<Project[]>{
  if(!await localEnabled()) return projects;
  const files = new Set(await readdir(".nexora-local"));
  return Promise.all(projects.map(async p=>{
    if (!files.has(p.slug + ".json")) return p;
    const saved=await readFile(".nexora-local/"+p.slug+".json","utf8").catch(()=>null);
    if(!saved) return p;
    const {image,symbol,...data}=schema.parse(JSON.parse(saved));
    const cover=image ? "/local-cover/"+image : p.cover;
    return {...p,...data,cover,overview:[data.summary],tagline:data.summary,
      planet:{...planetFor(p.slug,p.category),symbol}};
  }));
}
export async function updateLocal(form:FormData){
  const data=schema.parse({slug:form.get("slug"),title:form.get("title"),summary:form.get("summary"),challenge:form.get("challenge"),outcome:form.get("outcome"),symbol:form.get("symbol")});
  const file=".nexora-local/"+data.slug+".json";
  const prior=await readFile(file,"utf8").catch(()=>null);
  if(prior) data.image=schema.parse(JSON.parse(prior)).image;
  const upload=form.get("cover");
  if(upload instanceof File && upload.size){
    const bytes=await prepareUpload(upload,"media");
    data.image=randomUUID();
    await writeFile(".nexora-local/"+data.image+".webp",bytes,{flag:"wx"});
  }
  const temp=file+"."+randomUUID()+".tmp";
  await writeFile(temp,JSON.stringify(data),{flag:"wx"});
  await rename(temp,file);
}
