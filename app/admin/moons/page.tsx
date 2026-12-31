import Link from "next/link";
import {redirect} from "next/navigation";
import {revalidatePath, updateTag} from "next/cache";
import {adminMoons,saveMoons} from "@/lib/moon-store";

async function update(form:FormData){
  "use server";
  const saved=await saveMoons(form);
  if(saved){
    updateTag("public-portfolio");
    revalidatePath("/");
  }
  redirect("/admin/moons?status="+(saved?"saved":"error"));
}
export default async function MoonEditor({searchParams}:{searchParams:Promise<{status?:string}>}){
  const list=await adminMoons();
  const {status}=await searchParams;
  return <main className="console mx-auto w-full max-w-5xl px-5 py-10">
    <div className="controls"><Link href="/admin">← Dashboard</Link><Link href="/">View orbit ↗</Link></div>
    <h1>Planet moons</h1>
    <p>Choose which moons appear on the homepage. Select a moon there to read its fact.</p>
    {status && <p role="status">{status==="saved"?"Moon settings saved.":"Check the names and facts, then try again."}</p>}
    <form className="fields" style={{maxWidth:"100%"}} action={update}>
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((moon,i)=><fieldset key={i} className="rounded-xl border border-emerald-300/20 bg-emerald-950/20 p-4">
          <legend className="px-2 text-emerald-300">{moon.planet} · {moon.name}</legend>
          <label className="flex items-center gap-3"><input style={{width:"auto"}} type="checkbox" name={"visible"+i} defaultChecked={moon.visible}/>Show on homepage</label>
          <label>Moon name<input required name={"name"+i} maxLength={32} defaultValue={moon.name}/></label>
          <label>Short fact<textarea required rows={3} name={"fact"+i} maxLength={240} defaultValue={moon.fact}/></label>
        </fieldset>)}
      </div>
      <div className="controls sticky bottom-2 rounded-xl bg-black/95 p-3"><button>Save moons</button>
      <details><summary>Restore defaults</summary><button name="reset" value="yes" formNoValidate>Replace all changes with defaults</button></details></div>
    </form>
  </main>
}
