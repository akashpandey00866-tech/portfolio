import { chromium } from "playwright-core";

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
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
  p.setDefaultTimeout(20000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log("console", m.text().slice(0, 160));
  });
  const shot = async (name) =>
    p.screenshot({ path: out + name + ".png", animations: "disabled" });

  await p.setViewportSize({ width: 1440, height: 900 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/projects/aether-studio");
  await p.getByText("3D device", { exact: true }).click();
  const canvas = p.locator(".showcase canvas");
  await canvas.waitFor();
  await wait(3500);
  await canvas.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await wait(1200);
  console.log(
    await canvas.boundingBox(),
    await canvas.evaluate((el) => [
      el.width,
      el.height,
      el.getContext("webgl2")?.isContextLost(),
    ]),
  );
  await shot("device");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
