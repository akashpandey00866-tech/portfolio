// Isolated visual test of presentational components. No app server or account.
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { globSync, readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("test-output", { recursive: true });
const bundle = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents: `
import {createRoot} from "react-dom/client"
import {StudioNav} from "./frontend/components/admin/studio-nav"
import {AdminHeader} from "./frontend/components/admin/header"
import {Overview,resources} from "./frontend/components/admin/overview"
import {ThemeRoom} from './frontend/components/admin/theme'
import {sampleAnalytics} from './src/lib/sample-analytics'
import {Reports} from "./frontend/components/admin/reports"
const empty={groups:[],sessions:0,active:0,engagement:null,arrivals:0,interested:0,launched:0,contacted:0}
const sample={...empty,groups:[...[3,7,5,12,8,17,12].map((amount,i)=>({category:"Daily",metric:"2026-12-"+(24+i),amount})),{category:"Events",metric:"page_view",amount:64}],sessions:27,active:2,engagement:58}
const report=window.location.pathname!=="/admin/overview"
const preview=window.location.pathname==="/admin/sample"
createRoot(document.getElementById("root")).render(<ThemeRoom><div className={"console studio-shell cloud-studio"+(report?" analytics-studio":"")}><StudioNav active={report?"analytics":""}/><div className="min-w-0"><AdminHeader/><main className="p-5 lg:p-10"><h1>{report?"Analytics":"Overview"}</h1><p>Isolated component preview</p>{report?<Reports sample={preview} current={preview?sampleAnalytics(7,"2026-12-31"):sample} previous={empty} tab="overview" days={7} end={new Date().toISOString().slice(0,10)}/>:<Overview counts={Object.keys(resources).map(table=>({table,count:0}))}/>}</main></div></div></ThemeRoom>)
`,
  },
  jsx: "automatic",
  bundle: true,
  // Resolve Next's CommonJS default exports in this standalone ESM preview.
  plugins: [
    {
      name: "next-component-interop",
      setup(build) {
        build.onResolve({ filter: /^next\/(image|link)$/ }, ({ path }) => ({
          path,
          namespace: "next-component",
        }));
        build.onLoad(
          { filter: /.*/, namespace: "next-component" },
          ({ path }) => ({
            contents:
              'const component = require("' +
              path +
              '.js"); export default component.default ?? component;',
            resolveDir: process.cwd(),
          }),
        );
      },
    },
  ],
  write: false,
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.__NEXT_ROUTER_BASEPATH": '""',
  },
  minify: true,
});
const css = globSync(".next/static/**/*.css")
  .map((p) => readFileSync(p, "utf8"))
  .join("\n");
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  const page = await b.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const p = new URL(route.request().url()).pathname;
    if (/^\/fonts\/[a-z0-9-]+\.woff2$/.test(p))
      return route.fulfill({ path: "public" + p });
    return route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><div id="root"></div>',
    });
  });
  for (const view of ["overview", "sample", "reports"]) {
    await page.goto("http://localhost/admin/" + view);
    await page.addStyleTag({ content: css });
    await page.addScriptTag({
      content:
        'window.process={env:{NODE_ENV:"production"}};' +
        bundle.outputFiles[0].text,
    });
    await page
      .locator("main")
      .waitFor({ timeout: 15000 })
      .catch((err) => {
        throw Error(errors.join("\n") || err.message);
      });
    if (view === "reports") {
      await page
        .locator('.room[data-theme="green"]')
        .waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "Green theme" }).click();
      await page.locator('.room[data-theme="red"]').waitFor({ timeout: 4000 });
    }
    if (view === "sample") {
      await page.getByRole("button", { name: "Green theme" }).click();
      await page
        .locator('.room[data-theme="green"]')
        .waitFor({ timeout: 4000 });
      await page.locator(".recharts-area-curve").waitFor({ timeout: 4000 });
      assert.match(
        await page.locator(".reports > p[role=status]").innerText(),
        /Sample data/,
      );
      assert.match(
        await page.locator(".report-tabs a").last().getAttribute("href"),
        /sample=1/,
      );
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 950 });
      await page.waitForTimeout(450);
      await page.screenshot({
        path: "test-output/" + view + "-component-" + width + ".png",
        fullPage: true,
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
    }
  }
  const search = page.getByRole("textbox", { name: "Search metrics" });
  await search.fill("page_view");
  await page.locator("tbody tr").first().waitFor();
  assert.equal(await page.locator("tbody tr").count(), 1);
  await search.fill("");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  assert.match((await download).suggestedFilename(), /overview\.csv$/);
  assert.deepEqual(errors, []);
  console.log("Isolated studio and reports desktop/mobile layouts passed");
} finally {
  await b.close();
}
