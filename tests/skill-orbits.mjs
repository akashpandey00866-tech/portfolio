import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({
    baseURL: process.env.SITE_URL || "http://127.0.0.1:3310",
    viewport: { width: 1366, height: 900 },
  });
  await p.goto("/skills");
  assert.equal(await p.locator(".cosmic-backdrop").count(), 1);
  const frame = p.locator("#expertise [data-run]").first();
  assert.deepEqual(
    await frame.evaluate(el =>
      [null, "::before", "::after"].map(part => getComputedStyle(el, part).backgroundImage)
    ),
    ["none", "none", "none"]
  );
  await p.getByText("Pause planets").click();
  const expected = [
    "Mercury",
    "Venus",
    "Earth",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
  ];
  for (const width of [1366, 1100, 390, 360]) {
    await p.setViewportSize({ width, height: 900 });
    const scene = p.getByRole("group", { name: "Solar system" });
    await scene.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await p.waitForTimeout(450);
    const result = await scene.evaluate((el) => {
      const bodies = [...el.querySelectorAll("a[data-object]")];
      const bad = bodies.filter((a) => {
        const b = a.getBoundingClientRect();
        return !a.contains(
          document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2),
        );
      });
      const groups = [...el.querySelectorAll("[data-family]")];
      return {
        bad: bad.map((a) => a.getAttribute("aria-label")),
        names: groups.map((g) => g.dataset.family),
        widths: groups.map(
          (g) => g.querySelector("a").getBoundingClientRect().width,
        ),
        counts: groups.map(
          (g) =>
            g.querySelectorAll('[data-parent="' + g.dataset.family + '"]')
              .length,
        ),
      };
    });
    console.log(width, result.bad);
    await p.screenshot({ path: "test-output/families-" + width + ".png" });
    assert.deepEqual(result.names, expected);
    assert.deepEqual(result.counts, [0, 0, 1, 2, 4, 2, 1, 1]);
    assert.equal(result.widths[5], Math.max(...result.widths));
    assert.ok(result.widths[4] > result.widths[6]);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    if (result.bad.length) process.exitCode = 1;
  }
  await p.getByText("Resume planets").click();
  const moon = p.locator("a[data-parent=Jupiter]").first();
  const pos = () =>
    moon.evaluate((a) => {
      const r = a.getBoundingClientRect(),
        b = a
          .closest("[data-family]")
          .querySelector("[data-planet]")
          .getBoundingClientRect();
      return r.left - b.left;
    });
  const before = await pos();
  await p.waitForTimeout(750);
  assert.notEqual(before, await pos());
  await p.getByText("Pause planets").click();
  await moon.click({ timeout: 5000 });
  await p.locator(".skill-detail h1").waitFor();
  console.log("Jupiter moon", await p.locator(".skill-detail h1").innerText());
} finally {
  await browser.close();
}
