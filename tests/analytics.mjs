import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
export async function analytics(db, admin) {
  await db.exec("reset role");
  await db.exec(
    readFileSync("supabase/migrations/202612280002_analytics.sql", "utf8"),
  );
  const sid = randomUUID();
  const batch = ["page_view", "project_view", "demo", "active", "LCP"].map(
    (kind, i) => ({
      id: randomUUID(),
      sid,
      visitor: null,
      kind,
      page: "/projects/example",
      detail: "",
      value: [0, 0, 0, 12, 2100][i],
      source: "Direct",
      country: "Unknown",
      device: "Mobile",
      browser: "Chrome",
    }),
  );
  const send = () =>
    db.query("select analytics_ingest($1)", [JSON.stringify(batch)]);
  const report = async () =>
    (
      await db.query(
        "select analytics_summary(now()-interval '1 day',now()) summary",
      )
    ).rows[0].summary;
  await db.exec("set role anon");
  await assert.rejects(send);
  await assert.rejects(report);
  await db.exec("set role authenticated;set test.uid=''");
  await assert.rejects(report);
  await assert.rejects(db.query("select * from analytics_events"));
  await db.exec("set role service_role");
  await send();
  assert.equal(
    (await db.query("select * from analytics_events")).rows.length,
    0,
  );
  await db.exec("update analytics_settings set enabled=true");
  await send();
  await send();
  await db.exec("set role authenticated;set test.uid='" + admin + "'");
  const r = await report();
  assert.equal(r.sessions, 1);
  assert.equal(r.launched, 1);
  assert.equal(r.engagement, 12);
  assert.equal(r.groups.find((x) => x.category === "Projects").amount, 1);
  assert.equal(r.groups.find((x) => x.category === "Performance").amount, 2100);
  assert.equal(
    (
      await db.query(
        "select analytics_summary(now()-interval '2 days',now()-interval '1 day') s",
      )
    ).rows[0].s.sessions,
    0,
  );
  await db.exec(
    "set role service_role;update analytics_events set recorded=now()-interval '31 days';set role authenticated",
  );
  assert.equal((await db.query("select analytics_cleanup() n")).rows[0].n, 5);
  console.log(
    "Analytics grants, switch, deduplication, metrics, filters and cleanup passed",
  );
}
