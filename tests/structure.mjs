import { failure } from "../backend/http/responses.ts";
import { InputError } from "../src/lib/input-error.ts";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { projectNameReducer } from "../src/lib/admin/project-name.ts";
import { route } from "../backend/http/router.ts";
import { apiAddress, localApi } from "../src/config/local.ts";

let state = { title: "", slug: "", custom: false };
const change = (type, value) => {
  state = projectNameReducer(state, { type, value });
};
change("title", "School Portal");
assert.equal(state.slug, "school-portal");
change("slug", "My custom link");
change("blur");
change("title", "New title");
assert.equal(state.slug, "my-custom-link");
change("slug", "");
change("blur");
assert.equal(state.slug, "new-title");

async function request(method, url, headers = {}, body = "") {
  return route(
    Object.assign(Readable.from([Buffer.from(body)]), {
      method,
      url,
      headers: { host: apiAddress, "x-nexora": "frontend", ...headers },
    }),
  );
}
assert.equal((await request("GET", "/health")).status, 200);
assert.equal((await request("GET", "/unknown")).status, 404);
assert.equal((await request("GET", "/inbox")).status, 401);
assert.equal((await request("POST", "/content")).status, 401);
assert.equal(
  (
    await request(
      "POST",
      "/inquiry",
      { "content-type": "application/x-www-form-urlencoded" },
      "name=QA",
    )
  ).status,
  400,
);
assert.equal(
  (
    await request("POST", "/inquiry", {
      "content-length": String(localApi.maxBodyBytes + 1),
    })
  ).status,
  413,
);
console.log("Editor state and local request handling passed");

assert.equal(failure(new InputError()).status, 400);

import { submissionOrigin } from "../src/lib/request-origin.ts";
import { legacyPage, reportLabel } from "../src/lib/report-path.ts";
import { batchSchema } from "../src/lib/analytics.ts";
const headers = new Headers({
  host: "127.0.0.1:3310",
  origin: "http://127.0.0.1:3310",
});
assert.equal(
  submissionOrigin(headers, "http://localhost:3300"),
  headers.get("origin"),
);
assert.equal(submissionOrigin(headers, "https://example.com"), null);
headers.set("origin", "https://different.example");
assert.equal(submissionOrigin(headers, "http://localhost:3300"), null);
for (const page of [
  "/contact",
  "/skills",
  "/projects",
  "/about",
  "/experience",
  "/services",
  "/resume",
  "/ideas",
  "/projects/school-portal",
]) {
  assert.equal(reportLabel(legacyPage(page)), page);
  assert.ok(
    batchSchema.safeParse({
      sid: crypto.randomUUID(),
      visitor: null,
      device: "Desktop",
      source: "Direct",
      events: [
        {
          id: crypto.randomUUID(),
          kind: "page_view",
          page,
          value: 0,
          detail: "",
        },
      ],
    }).success,
  );
}

// Account limits must remain independent of the client network.
const { rateBuckets } = await import("../src/lib/rate-buckets.ts");
const buckets = (ip, email) => rateBuckets("test", "login", 900, 10, ip, email);
const first = buckets(null, "One@example.org");
assert.equal(first[1].maximum, 10);
assert.equal(
  first[1].bucket_id,
  buckets("192.0.2.1", "one@example.org")[1].bucket_id,
);
assert.notEqual(
  first[1].bucket_id,
  buckets(null, "two@example.org")[1].bucket_id,
);
assert.equal(
  first[0].bucket_id,
  buckets("invalid", "one@example.org")[0].bucket_id,
);
assert.equal(buckets("192.0.2.1", "one@example.org")[0].maximum, 10);
assert.equal(rateBuckets("test", "analytics", 600, 300, null).length, 1);
