import { notFound } from "next/navigation";
import { admin } from "@/lib/supabase/server";
import { Sidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/header";
import { Reports, type Tab } from "@/components/admin/reports";
import { range } from "@/lib/analytics";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { redirect } from "next/navigation";
import { logout } from "../../actions";
async function privacy(f: FormData) {
  "use server";
  const { db } = await admin();
  const retention = z.coerce
    .number()
    .int()
    .min(1)
    .max(30)
    .parse(f.get("retention"));
  const { error } = await db
    .from("analytics_settings")
    .update({ enabled: f.has("enabled"), retention })
    .eq("id", true)
    .select()
    .single();
  if (error) redirect("/admin/analytics?failed=1");
  const result = await db.rpc("analytics_cleanup");
  revalidatePath("/admin/analytics", "layout");
  redirect("/admin/analytics?" + (result.error ? "failed=1" : "saved=1"));
}
export default async function AnalyticsDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ report?: string[] }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { db } = await admin();
  const path = (await params).report || [],
    tab = (path[0] || "overview") as Tab;
  if (
    path.length > 1 ||
    ![
      "overview",
      "realtime",
      "pages",
      "projects",
      "journeys",
      "traffic",
      "geography",
      "devices",
      "universe",
      "conversions",
      "reports",
      "performance",
    ].includes(tab)
  )
    notFound();
  const q = await searchParams;
  const days = [1, 7, 14, 30].includes(Number(q.days)) ? Number(q.days) : 7;
  const today = new Date().toISOString().slice(0, 10);
  const end =
    z.iso.date().safeParse(q.end).success && q.end < today ? q.end : today;
  const period = range(
    days,
    end === today ? new Date() : new Date(Date.parse(end) + 86400000),
  );
  const [settings, current, previous] = await Promise.all([
    db.from("analytics_settings").select("*").single(),
    db.rpc("analytics_summary", period),
    db.rpc("analytics_summary", range(days, new Date(period.since))),
  ]);
  return (
    <div className="console">
      <Sidebar active="analytics" />
      <div className="min-w-0">
        <AdminHeader />
        <main className="p-5 lg:p-10">
          <h1>Analytics</h1>
          <form action={logout}>
            <button>Sign out</button>
          </form>
          {settings.error || current.error || previous.error ? (
            <p role="alert">
              Reports unavailable. Check the analytics migration and
              permissions.
            </p>
          ) : (
            <>
              <details>
                <summary>
                  Privacy settings ·{" "}
                  {settings.data.enabled
                    ? "Opt-in enabled"
                    : "Collection paused"}
                </summary>
                <form action={privacy} className="fields">
                  <label>
                    <input
                      type="checkbox"
                      name="enabled"
                      defaultChecked={settings.data.enabled}
                    />
                    Allow consented measurement
                  </label>
                  <label>
                    Raw event retention in days
                    <input
                      type="number"
                      name="retention"
                      min={1}
                      max={30}
                      defaultValue={settings.data.retention}
                      required
                    />
                  </label>
                  <p>
                    Saving permanently removes events older than this limit.
                  </p>
                  <button>Save and run cleanup</button>
                </form>
              </details>
              {q.saved && (
                <p role="status">Settings saved and cleanup complete.</p>
              )}
              {q.failed && (
                <p role="alert">
                  Settings or cleanup failed. Check the database.
                </p>
              )}
              <Reports
                tab={tab}
                current={current.data}
                previous={previous.data}
                days={days}
                end={end}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
