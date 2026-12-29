import Link from "next/link";
import Image from "next/image";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {signedIn,endLocal} from "@/lib/local-account";
import {localProjects,updateLocal} from "@/lib/local-projects";

async function save(form:FormData){
  "use server";
  if(!await signedIn()) redirect("/admin/login");
  const slug=encodeURIComponent(String(form.get("slug")));
  try {await updateLocal(form)} catch {redirect("/admin/local?project="+slug+"&error=1")}
  revalidatePath("/");
  revalidatePath("/projects/"+slug);
  redirect("/admin/local?project="+slug+"&saved=1");
}
async function signOut(){
  "use server";
  await endLocal();
  redirect("/admin/login");
}
export default async function LocalEditor({searchParams}:{searchParams:Promise<{project?:string;saved?:string;error?:string}>}){
  if(!await signedIn()) redirect("/admin/login");
  const query=await searchParams;
  const list=await localProjects();
  const p=list.find(item=>item.slug===query.project)??list[0];
  const symbol=p.planet?.symbol??(p.slug==="orbit-analytics"?"black-hole":p.slug==="lumen-commerce"?"asteroid":"planet");
  return <main className="console mx-auto w-full max-w-6xl px-5 py-10">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow">Nexora Universe · Local admin</p><h1>Project editor</h1></div>
      <div className="controls"><Link href="/admin/moons">Planet moons</Link><Link href="/">Portfolio ↗</Link><form action={signOut}><button>Sign out</button></form></div>
    </div>
    <p className="my-4 text-slate-300">Changes appear in this computer’s sample portfolio. Supabase data is separate.</p>
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
      <div role="navigation" className="flex flex-col gap-1" aria-label="Projects">
        {list.map(item=><Link key={item.slug} href={"/admin/local?project="+item.slug} aria-current={item===p?"page":undefined} className="rounded-lg border border-white/10 p-3 break-words aria-[current=page]:bg-emerald-900">{item.title}</Link>)}
      </div>
      <form key={p.slug} className="fields min-w-0 rounded-2xl border border-white/10 bg-emerald-950/20 p-5" action={save}>
        {query.saved && <p role="status">Changes saved.</p>}
        {query.error && <p role="alert">Could not save. Check the fields and upload a PNG, JPEG or WebP up to 5 MB.</p>}
        <Link href={"/projects/"+p.slug}>View case study ↗</Link>
        <Image unoptimized src={p.cover} width={720} height={360} alt="Current project cover" className="max-h-56 rounded-lg object-contain"/>
        <input type="hidden" name="slug" value={p.slug}/>
        <label>Project title<input required name="title" defaultValue={p.title} maxLength={120}/></label>
        <label>Galaxy symbol<select name="symbol" defaultValue={symbol}><option value="planet">Planet</option><option value="asteroid">Asteroid</option><option value="black-hole">Black hole</option></select></label>
        <label>UI screenshot · up to 5 MB<input type="file" name="cover" accept="image/jpeg,image/webp,image/png"/></label>
        <label>Summary<textarea name="summary" defaultValue={p.summary} required rows={3} maxLength={2000}/></label>
        <label>Challenge<textarea name="challenge" defaultValue={p.challenge} rows={4} maxLength={3000}/></label>
        <label>Outcome<textarea name="outcome" defaultValue={p.outcome} rows={4} maxLength={3000}/></label>
        <button>Save project</button>
      </form>
    </div>
  </main>
}
