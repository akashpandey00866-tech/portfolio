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
import {Sidebar} from "./frontend/components/admin/sidebar"
import {AdminHeader} from "./frontend/components/admin/header"
import {Overview,resources} from "./frontend/components/admin/overview"
import {Reports} from "./frontend/components/admin/reports"
const empty={groups:[],sessions:0,active:0,engagement:null,arrivals:0,interested:0,launched:0,contacted:0}
const report=window.location.pathname==="/reports"
createRoot(document.getElementById("root")).render(<div className="console"><Sidebar active={report?"analytics":""}/><div className="min-w-0"><AdminHeader/><main className="p-5 lg:p-10"><h1>{report?"Analytics":"Overview"}</h1><p>Isolated component preview · Empty workspace</p>{report?<Reports current={empty} previous={empty} tab="overview" days={7} end={new Date().toISOString().slice(0,10)}/>:<Overview counts={Object.keys(resources).map(table=>({table,count:0}))}/>}</main></div></div>)
`,
  },
  jsx: "automatic",
  bundle: true,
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
  page.on("pageerror", (e) => console.log(e.message));
  await page.route("**/*", (route) => {
    const p = new URL(route.request().url()).pathname;
    if (/^\/fonts\/[a-z0-9-]+\.woff2$/.test(p))
      return route.fulfill({ path: "public" + p });
    return route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><div id="root"></div>',
    });
  });
  for (const view of ["overview", "reports"]) {
    await page.goto("http://localhost/" + view);
    await page.addStyleTag({ content: css });
    await page.addScriptTag({
      content:
        'window.process={env:{NODE_ENV:"production"}};' +
        bundle.outputFiles[0].text,
    });
    await page.locator("main").waitFor({ timeout: 15000 });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 950 });
      await page.waitForTimeout(200);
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
  console.log("Isolated studio and reports desktop/mobile layouts passed");
} finally {
  await b.close();
}
