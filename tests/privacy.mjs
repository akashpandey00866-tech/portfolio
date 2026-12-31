import assert from "node:assert/strict";
import { batchSchema } from "../src/lib/analytics.ts";
export async function privacy(browser, origin) {
  const context = await browser.newContext({ baseURL: origin });
  const p = await context.newPage(),
    batches = [];
  await p.route("**/api/events", async (route) => {
    const request = route.request();
    if (request.method() === "GET")
      return route.fulfill({ json: { enabled: true } });
    batches.push(request.postDataJSON());
    await route.fulfill({ status: 204 });
  });
  const response = await p.goto("/privacy?secret=ignored");
  assert.equal(response.headers()["x-content-type-options"], "nosniff");
  assert.match(await p.title(), /Privacy/);
  await p.getByText("Decline", { exact: true }).click();
  await p.waitForTimeout(450);
  assert.equal(batches.length, 0);
  await p.evaluate(() => {
    sessionStorage.setItem("nx-session", "bad-json");
  });
  await p.getByText("Session only", { exact: true }).click();
  await p
    .waitForRequest(
      (r) => r.method() === "POST" && r.url().endsWith("/api/events"),
      { timeout: 1500 },
    )
    .catch(() => {});
  assert.equal(batches[0].visitor, null);
  assert.equal(batches[0].events[0].page, "/privacy");
  assert.ok(batchSchema.safeParse(batches[0]).success);
  assert.ok(!batchSchema.safeParse({ ...batches[0], email: "x" }).success);
  assert.ok(
    !batchSchema.safeParse({
      ...batches[0],
      events: [{ ...batches[0].events[0], page: "/privacy?secret" }],
    }).success,
  );
  await p.evaluate(() => {
    sessionStorage.setItem("nx-session", "bad-json");
  });
  await p.reload();
  await p.waitForTimeout(700);
  assert.ok(
    batches.length >= 2,
    "Corrupt session must not block a consented page view",
  );
  await p.getByText("Allow returning visits", { exact: true }).click();
  await p.waitForTimeout(500);
  assert.ok(batches.at(-1).visitor);
  await p.getByText("Withdraw consent").click();
  const n = batches.length;
  await p.reload();
  await p.waitForTimeout(550);
  assert.equal(batches.length, n);
  assert.equal(
    await p.evaluate(
      () =>
        localStorage.getItem("nx-visitor") ||
        sessionStorage.getItem("nx-session"),
    ),
    null,
  );
  assert.ok(!JSON.stringify(batches).includes("ignored"));
  await p.screenshot({ path: "test-output/privacy.png" });
  await context.close();
  console.log(
    "Consent, withdrawal, strict schema and minimized payload passed with intercepted analytics transport",
  );
}
