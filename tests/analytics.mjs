import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
export async function analytics(db, admin) {
  await db.exec("reset role");
  await db.exec(
    readFileSync("supabase/migrations/202612280002_analytics.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202612280003_hardening.sql", "utf8"),
  );
  await db.exec(readFileSync("supabase/migrations/202612310002_public_pages.sql","utf8"));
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
  // Verify orphan_storage_paths: denies anon/non-admin, ignores recent & referenced objects.
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from orphan_storage_paths()"));
  await db.exec("set role authenticated;set test.uid=''");
  await assert.rejects(db.query("select * from orphan_storage_paths()"));
  await db.exec(
    "set role service_role;" +
      "insert into storage.objects(name,bucket_id,created_at) values('recent-orphan.webp','portfolio',now()),('old-orphan.webp','portfolio',now()-interval '2 hours');",
  );
  await db.exec("set role authenticated;set test.uid='" + admin + "'");
  const orphans = (await db.query("select path from orphan_storage_paths()")).rows;
  assert.deepEqual(
    orphans.map((r) => r.path),
    ["old-orphan.webp"],
  );
  // Verify decoupled analytics_ingest does NOT run inline cleanup on expired rows.
  await db.exec(
    "set role service_role;" +
      "insert into analytics_events(id,sid,visitor,kind,page,detail,value,source,browser,device,country,recorded) " +
      "values('" + randomUUID() + "','" + sid + "',null,'page_view','/','',0,'Direct','Chrome','Desktop','Unknown',now()-interval '40 days');",
  );
  const freshBatch = [
    {
      ...batch[0],
      page: '/contact',
      id: randomUUID(),
    },
  ];
  await db.query("select analytics_ingest($1)", [JSON.stringify(freshBatch)]);
  assert.equal(
    (await db.query("select count(*)::int c from analytics_events")).rows[0].c,
    2,
  );
  await db.exec("set role authenticated;set test.uid='" + admin + "'");
  assert.equal((await db.query("select analytics_cleanup() n")).rows[0].n, 1);
  console.log(
    "Analytics grants, switch, deduplication, decoupled cleanup, orphan detection, metrics and filters passed",
  );
}
