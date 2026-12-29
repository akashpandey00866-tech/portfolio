import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({
    baseURL: process.env.SITE_URL || "http://127.0.0.1:3310",
    viewport: { width: 1280, height: 840 },
  });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("/");
  assert.equal(await p.locator("main .chapter").count(), 0);
  for (const id of [
    "skills",
    "projects",
    "experience",
    "services",
    "ideas",
    "resume",
    "contact",
    "about",
  ]) {
    await p.locator('[data-world] a[href="/' + id + '"]').press("Enter");
    await p.waitForURL("**/" + id);
    await p.locator("main .orbit-back").waitFor();
    assert.equal(await p.locator(".landing").count(), 0);
    console.log(id, await p.locator("main h1,main h2").first().innerText());
    await p.locator(".orbit-back").click();
    await p.locator(".landing").waitFor();
  }
  await p.locator('#home a[href="/projects"]').click();
  await p.locator('#missions a[href^="/projects/"]').first().click();
  await p.waitForURL("**/projects/*");
  await p.locator('a[href="/contact"]').first().click();
  await p.waitForFunction(
    () => document.activeElement?.getAttribute("name") === "name",
  );
  await p.keyboard.press("Control+k");
  const box = p.getByRole("combobox");
  await box.fill("Skills");
  await box.press("Enter");
  await p.waitForURL("**/skills");
  const links = p.locator("a[data-object]");
  await links.first().waitFor();
  await p.getByText("Pause planets").click();
  const paths = await links.evaluateAll((els) => els.map((e) => e.pathname));
  assert.equal(paths.length, new Set(paths).size);
  for (const path of paths) {
    const res = await p.request.get(path);
    assert.equal(res.status(), 200, path);
    assert.ok((await res.text()).includes("skill-detail"), path);
  }
  console.log(paths.length, "unique skill pages");
  for (const width of [1280, 360]) {
    await p.setViewportSize({ width, height: 840 });
    await p.screenshot({ path: "test-output/skills-" + width + ".png" });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
  }
  for (const type of ["planet", "moon", "asteroid"]) {
    const el = p.locator("a[data-object=" + type + "]").first();
    await el.click();
    await p.locator(".skill-detail h1").waitFor();
    console.log(type, await p.locator(".skill-detail h1").innerText());
    await p.locator(".orbit-back").click();
    await p.getByText("Pause planets").click();
  }
  await p.getByLabel("Open navigation menu").click();
  await p.locator('[role=dialog] a[href="/about"]').first().click();
  await p.waitForURL("**/about");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
