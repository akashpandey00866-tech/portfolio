import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { randomUUID, scryptSync } from "node:crypto";
import { mkdtempSync, cpSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";

// Test against a disposable build copy, never the owner's local admin data.
const probe = createServer();
probe.listen(3310, "127.0.0.1");
await once(probe, "listening");
await new Promise((done) => probe.close(done));
const root = resolve("test-output");
mkdirSync(root, { recursive: true });
const dir = mkdtempSync(resolve(root, "upload-test-"));
const password = randomUUID(),
  salt = randomUUID(),
  email = "local@example.test";
let server, b, api;
try {
  cpSync(".next", dir + "/.next", {
    recursive: true,
    filter: (p) => !/[\\/](cache|dev|trace)$/.test(p),
  });
  mkdirSync(dir + "/.nexora-local");
  writeFileSync(
    dir + "/.nexora-local/user.json",
    JSON.stringify({
      salt,
      hash: scryptSync(password, salt, 64).toString("hex"),
      email,
    }),
  );
  api = spawn(process.execPath, [resolve("backend/server.ts")], {
    cwd: dir,
    windowsHide: true,
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise((done, reject) => {
    const timer = setTimeout(() => reject(Error("API startup timeout")), 15000);
    api.stdout.on("data", (d) => {
      if (d.toString().includes("API ready")) {
        clearTimeout(timer);
        done();
      }
    });
    api.once("exit", () => {
      clearTimeout(timer);
      reject(Error("Test API unavailable. Stop the running backend first."));
    });
  });
  assert.equal(
    (
      await fetch("http://127.0.0.1:3311/inbox", {
        headers: { "x-nexora": "frontend" },
      })
    ).status,
    401,
  );
  server = spawn(
    process.execPath,
    [
      resolve("node_modules/next/dist/bin/next"),
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3310",
    ],
    {
      cwd: dir,
      windowsHide: true,
      env: { ...process.env, NEXORA_LOOPBACK: "1" },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  await new Promise((done, reject) => {
    const timer = setTimeout(
      () => reject(Error("Test preview did not start")),
      30000,
    );
    server.stdout.on("data", (d) => {
      if (d.toString().includes("Ready")) {
        clearTimeout(timer);
        done();
      }
    });
    server.once("exit", () => {
      clearTimeout(timer);
      reject(Error("Server exited"));
    });
  });
  b = await chromium.launch({ channel: "chrome", args: ["--disable-webgl"] });
  const p = await b.newPage({ baseURL: "http://127.0.0.1:3310" });
  const field = (name) => p.locator('input[name="' + name + '"]');
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.goto("/admin/local");
  assert.match(p.url(), /admin\/login/);
  await field("email").fill(email);
  await field("password").fill(password);
  await click("Login");
  await p.waitForURL("**/admin/local");
  await p.goto("/admin/local?project=school-portal");
  await p.locator("#frontend").waitFor();
  const slug = new URL(p.url()).searchParams.get("project");
  assert(slug);
  const shot = await p.screenshot();
  const pic = (name) => ({ name, mimeType: "image/png", buffer: shot });
  await field("cover").setInputFiles(pic("home.png"));
  await field("pages").setInputFiles([pic("account.png"), pic("profile.png")]);
  await field("demo").fill("https://example.com/");
  await p.setViewportSize({ width: 390, height: 850 });
  await p.locator("#frontend").evaluate((el) => el.scrollIntoView());
  await p.screenshot({ path: resolve(root, "frontend-mobile.png") });
  const width = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.setViewportSize({ width: 1366, height: 850 });
  await click("Save frontend");
  await p.getByText("Changes saved.").waitFor();
  await p.goto("/projects/" + slug);
  const gallery = p.locator("a[data-measure=screenshot] img");
  await gallery.first().waitFor();
  assert.equal(await gallery.count(), 3);
  for (const img of await gallery.all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((el) => el.decode());
  }
  const removed = await gallery.nth(1).getAttribute("src");
  await p.getByText("Live preview", { exact: true }).waitFor();
  await p.goto("/admin/local?project=" + slug);
  await field("removePage").first().check();
  await click("Save project");
  await p.getByText("Changes saved.").waitFor();
  await p.goto("/projects/" + slug);
  assert.equal(await gallery.count(), 2);
  assert.equal((await p.request.get(removed)).status(), 404);
  console.log(
    "Upload, live preview control, gallery decoding and page removal passed",
  );
  assert.equal(width, 390);
} finally {
  await b?.close();
  if (api && api.exitCode === null && api.signalCode === null) {
    const exited = once(api, "exit");
    api.kill();
    await exited;
  }
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  if (dir.startsWith(resolve(root, "upload-test-")))
    rmSync(dir, { recursive: true, maxRetries: 3 });
}
