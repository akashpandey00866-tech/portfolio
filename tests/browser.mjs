import { privacy } from "./privacy.mjs";
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
const origin = "http://localhost:3300",
  out = "test-output/";
mkdirSync(out, { recursive: true });
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "localhost", "-p", "3300"],
  {
    windowsHide: true,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      NEXT_PUBLIC_SITE_URL: origin,
    },
  },
);
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw Error("Start failed");
    await wait(200);
    if (await fetch(origin).catch(() => null)) break;
  }
  assert.equal(server.exitCode, null);
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const ctx = await browser.newContext({ baseURL: origin });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log("console", m.text().slice(0, 160));
  });
  const shot = async (name) =>
    p.screenshot({ path: out + name + ".png", animations: "disabled" });
  const vitals = {};
  await p.exposeFunction("saveVital", (name,value)=>{vitals[name]=value});
  await p.goto("/");
  await p.addScriptTag({path:"node_modules/web-vitals/dist/web-vitals.iife.js"});
  await p.evaluate(()=>{
    for(const name of ["CLS","LCP","INP"]){
      window.webVitals["on"+name](metric=>window.saveVital(metric.name,metric.value),{reportAllChanges:true})
    }
  });
  await p.locator("canvas").waitFor();
  await p.waitForTimeout(1200);
  const movingOrbits = () => p.locator(".cosmic-backdrop").evaluate(el =>
    el.getAnimations({subtree:true}).filter(a => a.effect.getTiming().iterations === Infinity && a.playState === "running").length);
  assert.ok(await movingOrbits() >= 6);
  const measurements = [];
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [912, 1368],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(400);
    const metrics = await p.evaluate(() => ({
      width: innerWidth,
      overflow: document.documentElement.scrollWidth - innerWidth,
      canvas: !!document.querySelector("canvas"),
      timing: Math.round(
        performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
      ),
    }));
    measurements.push(metrics);
    console.log(metrics);
    await shot("home-" + width);
  }
  writeFileSync(out + "metrics.json", JSON.stringify(measurements));
  await p.getByLabel("Open navigation menu").click();
  await p.getByRole("navigation", { name: "Mobile" }).waitFor();
  await p.keyboard.press("Escape");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.keyboard.press("Control+k");
  await p.getByRole("dialog").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name:"Planet moons" }).waitFor();
  await p.getByRole("link", {name:/Projects.*Saturn/}).focus();
  await wait(650);
  await shot("orbit");
  await p.getByText("Reset view", { exact: true }).click();
  await p.getByLabel("Pause ambient motion").first().click();
  await p.getByLabel("Enable ambient motion").first().waitFor();
  await p.waitForFunction(() => document.documentElement.classList.contains("motion-off"));
  assert.equal(await movingOrbits(), 0);
  await p.goto("/projects");
  await p.getByText("Open galaxy", { exact: true }).click();
  await p.locator(".galaxy canvas").waitFor();
  await p.locator(".galaxy button").first().click();
  await p.locator(".galaxy article img").waitFor();
  assert.match(await p.locator(".galaxy article a").first().getAttribute("href"), /^\/projects\//);
  await p
    .locator(".galaxy")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await wait(1200);
  await shot("galaxy");
  await p
    .locator(".galaxy canvas")
    .evaluate((c) =>
      c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await p.locator(".galaxy [role=status]").waitFor();
  await p.getByText("Professional mode", { exact: true }).click();
  await p.getByText("Universe mode", { exact: true }).waitFor();
  assert.equal(await p.evaluate(() => localStorage.getItem("nexora-mode")), "professional");
  await p.reload();
  await wait(300)
  writeFileSync(out+"vitals.json",JSON.stringify(vitals))
  console.log("Local lab measurements",vitals)
  await p.getByText("Universe mode", { exact: true }).waitFor();
  assert.equal(await p.locator("canvas").count(), 0);
  await p.getByLabel("Enable ambient motion").first().waitFor();
  await p.getByLabel("Search projects").fill("Aether");
  await p.locator("#missions article").first().waitFor();
  assert.equal(await p.locator("#missions article").count(), 1);
  await shot("projects");
  const axe = await new AxeBuilder({ page: p }).analyze();
  writeFileSync(
    out + "axe.json",
    JSON.stringify(
      axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      null,
      2,
    ),
  );
  console.log(
    "axe",
    axe.violations.map((v) => v.id),
  );
  for (const slug of [
    "aether-studio",
    "lumen-commerce",
    "orbit-analytics",
    "paperplane",
    "relay-queue",
    "sonic-atlas",
  ])
    assert.equal((await p.request.get("/projects/" + slug)).status(), 200);
  assert.ok(
    (await (await p.request.get("/sitemap.xml")).text()).includes(
      "aether-studio",
    ),
  );
  await p.goto("/projects/aether-studio");
  await p.getByText("Client presentation", { exact: true }).click();
  await shot("presentation");
  await p.keyboard.press("Escape");
  await p.getByText("Universe mode", { exact: true }).click();
  await p.getByText("3D device", { exact: true }).click();
  await p.locator("canvas").waitFor();
  await p
    .locator("canvas")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await wait(3500);
  await p
    .locator("canvas")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await wait(1200);
  await shot("device");
  for (const kind of ["Desktop", "Laptop", "Tablet", "Phone", "All devices"]) {
    const button = p.getByRole("button", {name:kind, exact:true});
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    await p.locator(".showcase canvas").waitFor();
  }
  assert.equal(
    (await p.request.get("/projects/unknown-project")).status(),
    404,
  );
  for (const route of [
    "",
    "projects",
    "projects/new",
    "moons",
    "projects/test/edit",
    "skills",
    "categories",
    "universe",
    "media",
    "profile",
    "experience",
    "services",
    "inquiries",
    "resume",
    "seo",
    "settings",
    "account",
    "activity",
    "export",
    ...[
      "",
      "/realtime",
      "/pages",
      "/projects",
      "/journeys",
      "/traffic",
      "/geography",
      "/devices",
      "/universe",
      "/conversions",
      "/reports",
      "/performance",
    ].map((path) => "analytics" + path),
  ]) {
    const res = await p.request.get("/admin/" + route);
    assert.ok(
      res.url().includes("/admin/login"),
      route + " " + res.status() + " " + res.url(),
    );
  }
  await p.goto("/admin/login");
  await shot("login");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("login-mobile");
  const off = await browser.newPage({ javaScriptEnabled: false });
  await off.goto(new URL("/contact",origin).href);
  assert.equal(await off.locator("form").getAttribute("method"), "post");
  await off.fill("[name=name]", "Isolated QA");
  await off.fill("[name=email]", "qa@example.org");
  await off.fill("[name=message]", "private test content");
  await off.click("button:has-text('Send message')");
  await off.waitForURL(/inquiry=unavailable/);
  assert.ok(!off.url().includes("qa") && !off.url().includes("private"));
  const fallback = await browser.newPage({ reducedMotion: "reduce" });
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(origin);
  await fallback.getByText("3D planet",{exact:true}).click();
  await fallback.getByText(/3D unavailable/).waitFor({ timeout: 8000 });
  assert.ok(
    await fallback.evaluate(() =>
      document.documentElement.classList.contains("motion-off"),
    ),
  );
  await privacy(browser, origin);
  assert.deepEqual(errors, []);
  assert.ok(measurements.every((m) => m.overflow === 0));
  console.log("Browser tests passed");
} finally {
  await browser?.close();
  server.kill();
}
