import { analytics } from "./analytics.mjs";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
create schema storage;create table storage.objects(name text,bucket_id text,created_at timestamptz default now());alter table storage.objects enable row level security;
grant usage on schema storage,auth to anon,authenticated,service_role;
grant all on storage.objects to anon,authenticated,service_role;
create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);`);
await db.exec(
  readFileSync("supabase/migrations/202612280001_portfolio.sql", "utf8"),
);
await db.exec(
  readFileSync("supabase/migrations/202612280004_case_study_parity.sql", "utf8"),
);
await db.exec(
  readFileSync("supabase/migrations/202612310001_rate_limits.sql", "utf8"),
);
const rows = async (sql) => (await db.query(sql)).rows;
if (process.argv.includes("--types")) {
  const tables = {};
  for (const c of await rows(
    "select * from information_schema.columns where table_schema='public' order by table_name,ordinal_position",
  )) {
    const type =
      {
        boolean: "boolean",
        bigint: "number",
        integer: "number",
        jsonb: "Record<string,unknown>",
        publication: "'draft'|'published'|'archived'",
      }[c.udt_name] ||
      { int4: "number", int8: "number", bool: "boolean" }[c.udt_name] ||
      "string";
    tables[c.table_name] ??= [];
    tables[c.table_name].push(
      c.column_name + ":" + type + (c.is_nullable === "YES" ? " | null" : ""),
    );
  }
  writeFileSync(
    "src/lib/supabase/database.ts",
    "// Generated from migration by tests/db.mjs --types\nexport interface Tables {\n" +
      Object.entries(tables)
        .map(([k, v]) => k + ":{" + v.join(";") + "}")
        .join("\n") +
      "\n}\n",
  );
}
const id = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
await db.exec(
  `insert into auth.users values('${id}');insert into administrator_roles values('${id}');set role anon;`,
);
await assert.rejects(rows("select * from client_inquiries"));
await assert.rejects(
  rows("insert into projects(title,slug,body) values('test','test','text')"),
);
await db.exec("set role authenticated");
await assert.rejects(
  rows("insert into projects(title,slug,body) values('test','test','text')"),
);
await db.exec(`set test.uid='${id}';insert into projects(id,title,slug,body) values('${id}','test','test','text');
insert into project_media(project_id,title,path,state) values('${id}','test','screen','published');
insert into storage.objects values('screen','portfolio');set role anon;`);
async function visible(n) {
  for (const t of ["projects", "project_media", "storage.objects"])
    assert.equal((await rows("select * from " + t)).length, n, t);
}
await visible(0);
await db.exec(
  "set role authenticated;update projects set state='published';set role anon",
);
await visible(1);
await db.exec(
  "set role authenticated;update projects set state='archived';set role anon",
);
await visible(0);
await db.exec(
  "set role authenticated;delete from projects;set role service_role;insert into client_inquiries(name,email,message) values('QA','qa@example.org','test message')",
);
assert.equal((await rows("select count(*) from client_inquiries"))[0].count, 1);
for (const expected of [true, false])
  assert.equal((await rows("select consume('test',1)"))[0].consume, expected);
for (const expected of [true, true, true, true, true, false])
  assert.equal(
    (await rows("select consume('inquiry-hour',5,3600)"))[0].consume,
    expected,
  );
await db.exec(
  `set role authenticated; select save_project('{"title":"Example","slug":"example","state":"published","body":"brief","featured":false}',null,'{}','{Feature}','[["UI","API"]]');set role anon;`,
);
assert.equal((await rows("select * from architecture_connections")).length, 1);
// Check that a private draft stays private until the editor publishes it.
await db.exec("begin; set role authenticated");
const draft = (await rows(
  "select save_project('{\"title\":\"Campus\",\"slug\":\"campus-check\",\"state\":\"draft\",\"body\":\"First\"}',null,'{}','{}','[]') as id"
))[0].id;
await db.exec("set role anon");
assert.equal((await rows("select id from projects where slug='campus-check'")).length, 0);
await db.exec("set role authenticated");
await db.query("select save_project($1::jsonb,$2::uuid,'{}','{}','[]')", [
  JSON.stringify({title:"Campus",slug:"campus-check",state:"published",body:"Updated"}),
  draft,
]);
await db.exec("set role anon");
assert.deepEqual(await rows("select body from projects where slug='campus-check'"), [{body:"Updated"}]);
await db.exec("rollback");
const existing = (await rows("select id from projects where slug='example'"))[0]
  .id;
await db.exec("set role authenticated");
await assert.rejects(
  rows(
    `select save_project('{"title":"Invalid reference","slug":"example","state":"draft","body":"brief","featured":false}','${existing}','{${id}}','{}','[]')`,
  ),
);
assert.equal(
  (await rows("select title from projects where slug='example'"))[0].title,
  "Example",
);
await db.exec(`insert into planet_configurations(project_id,settings) values('${existing}','{"radius":1}');
insert into resumes(title,path,state) values('Test resume','private.pdf','draft');
insert into storage.objects values('private.pdf','portfolio');
set test.uid='';`);
assert.equal((await rows("select * from storage.objects")).length, 0);
assert.equal((await rows("select * from client_inquiries")).length, 0);
assert.equal((await rows("select * from activity_logs")).length, 0);
await db.exec("set role anon");
assert.equal((await rows("select * from planet_configurations")).length, 1);
await db.exec(
  `set role authenticated;set test.uid='${id}';update projects set state='draft';set role anon`,
);
for (const table of [
  "planet_configurations",
  "architecture_nodes",
  "architecture_connections",
  "project_features",
]) {
  assert.equal((await rows("select * from " + table)).length, 0);
}
await analytics(db, id);
await db.exec(`reset role;
create table auth.mfa_factors(user_id uuid, status text, factor_type text);
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal',true))$$;`);
await db.exec(readFileSync("supabase/migrations/202701010001_admin_mfa.sql","utf8"));
await db.exec(`set test.uid='${id}'; set test.aal='aal1'; set role authenticated;`);
const allowed=async()=> (await rows("select public.is_admin() ok"))[0].ok;
assert.equal(await allowed(),true);
await db.exec(`reset role; insert into auth.mfa_factors values ('${id}','verified','totp');set role authenticated;`);
assert.equal(await allowed(),false);
await db.exec("set test.aal='aal2'");
assert.equal(await allowed(),true);
await db.exec("set test.uid=''");
assert.equal(await allowed(),false);
console.log("Admin MFA role checks passed");
await db.close();
console.log(
  "Postgres migration, role checks, CRUD, publication, storage visibility, inquiry and rate limit passed",
);
