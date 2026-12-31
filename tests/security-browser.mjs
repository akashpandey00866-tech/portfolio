import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const ctx = await browser.newContext({ baseURL: "http://127.0.0.1:3310" });
  const page = await ctx.newPage();
  const failures = [];
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      /Content Security Policy|content-security-policy/i.test(m.text())
    )
      failures.push(m.text().slice(0, 120));
  });
  page.on("pageerror", (err) => failures.push(err.message.slice(0, 120)));
  const nonces = new Set();
  for (const path of [
    "/",
    "/",
    "/projects",
    "/contact",
    "/privacy",
    "/admin/login",
    "/admin/verify",
    "/admin/analytics",
  ]) {
    const res = await page.goto(path, {
      waitUntil: "domcontentloaded",
      timeout: 35000,
    });
    const csp = res.headers()["content-security-policy"] || "";
    const script = csp
      .split(";")
      .find((x) => x.trim().startsWith("script-src "));
    assert.ok(script && !script.includes("unsafe-inline"), path);
    const nonce = script.match(/'nonce-([^']+)'/)?.[1];
    assert(nonce && !nonces.has(nonce));
    nonces.add(nonce);
    assert.equal(res.status(), 200, path);
    await page.waitForTimeout(400);
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.classList.contains("js"),
      ),
      true,
      path,
    );
    if (path === "/admin/verify" || path === "/admin/analytics")
      assert.equal(new URL(page.url()).pathname, "/admin/login");
    if (path === "/admin/login") {
      await page.locator(".studio-theme").click({ timeout: 6000 });
      await page
        .locator('.room[data-theme="green"]')
        .waitFor({ timeout: 4000 });
    }
    console.log(path, "OK");
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
