import "server-only";
import { cookies, headers } from "next/headers";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { configured } from "./supabase/server";

const sessionFile = ".nexora-local/session.json";
const cookieName = "nx-local";
const digest = (value:string) => createHash("sha256").update(value).digest("hex");
export async function localEnabled(){
  if (configured || process.env.NEXORA_LOOPBACK !== "1" || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_SERVICE_ROLE_KEY) return false;
  const h = await headers();
  return h.get("host") === "127.0.0.1:3310";
}
async function user(){
  return JSON.parse(await readFile(".nexora-local/user.json","utf8")) as {hash:string; salt:string; email:string};
}
export async function signedIn(){
  if (!await localEnabled()) return false;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  try {
    const record=JSON.parse(await readFile(sessionFile,"utf8"));
    return record.until>Date.now() && record.digest===digest(token+(await user()).hash);
  } catch { return false; }
}
let attempts:number[]=[];
export async function signInLocal(form:FormData){
  if (!await localEnabled()) return false;
  const h=await headers();
  if(h.get("origin") !== "http://127.0.0.1:3310") return false;
  attempts=attempts.filter(t => Date.now()-t<60000);
  if(attempts.length>=8) return false;
  attempts.push(Date.now());
  const account=await user();
  const password=String(form.get("password")??"");
  if(!password || password.length>128) return false;
  const hash=await promisify(scrypt)(password,account.salt,64) as Buffer;
  if(!timingSafeEqual(hash,Buffer.from(account.hash,"hex")) || String(form.get("email")).trim().toLowerCase()!==account.email) return false;
  attempts=[];
  const token=randomBytes(32).toString("hex");
  await writeFile(sessionFile,JSON.stringify({until:Date.now()+3600000,digest:digest(token+account.hash)}),{mode:0o600});
  (await cookies()).set(cookieName,token,{httpOnly:true,sameSite:"strict",path:"/admin",maxAge:3600});
  return true;
}
export async function endLocal(){
  if(await signedIn()) await unlink(sessionFile).catch(()=>{});
  (await cookies()).set(cookieName,"",{path:"/admin",maxAge:0});
}
