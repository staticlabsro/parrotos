/**
 * Capture the four product screenshots used by the landing page from a running
 * Statsparrot app on the enriched retail project (see README.md).
 *
 * Usage (from the repo root, so `playwright` resolves):
 *
 *   node landing/shots-source/capture.mjs
 *
 * Requires the app to be running:
 *
 *   HOME="$PWD/tmp/home" ./tmp/bin/statsparrot start landing/shots-source/retail \
 *     --port 9019 --no-open
 *
 * Env:
 *   STATSPARROT_URL      app origin (default http://localhost:9019)
 *   PLAYWRIGHT_BROWSER   chromium executable override
 *   SHOTS_DIR            output directory (default landing/public/shots)
 */
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";

const ORIGIN = process.env.STATSPARROT_URL ?? "http://localhost:9019";
const OUT = path.resolve(process.env.SHOTS_DIR ?? "landing/public/shots");
const WIDTH = 1600;
const HEIGHT = 1000;

// The hero image shows the deployed dashboard, i.e. the canvas without the app
// header. Cropping at y=59 keeps the row rhythm identical to the previous
// screenshots (KPI row at 105px, second row at 306px, third row at 626px).
const HERO_CROP_TOP = 59;
const HERO_HEIGHT = 941;

const BROWSER =
  process.env.PLAYWRIGHT_BROWSER ??
  process.env.HOME +
    "/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell";

const browser = await chromium.launch({ executablePath: BROWSER });
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
});
const page = await context.newPage();

async function settle(extraMs = 1200) {
  // Charts are canvas/vega; wait until the dashboard titles render, then let
  // the queries and any entry animation finish.
  await page
    .waitForFunction(
      () => {
        const text = document.body.innerText;
        return (
          text.includes("Retail Orders Demo") &&
          !text.includes("Loading") &&
          document.querySelectorAll("canvas").length > 0
        );
      },
      { timeout: 30000 },
    )
    .catch(() => {});
  await page.waitForTimeout(extraMs);
}

async function dismissPopups() {
  for (const label of ["Don't show again", "Dismiss"]) {
    const button = page.getByText(label, { exact: false });
    if (await button.count()) {
      try {
        await button.first().click({ timeout: 1000 });
        await page.waitForTimeout(400);
      } catch {}
    }
  }
}

async function openFileFromWorkspace(fileName) {
  await page.goto(`${ORIGIN}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(4000);
  await page.getByText(fileName, { exact: true }).first().click();
  await page.waitForTimeout(2500);
}

async function shoot(fileName) {
  const target = path.join(OUT, fileName);
  await page.screenshot({ path: target });
  const { size } = fs.statSync(target);
  console.log(`${fileName}  ${size} bytes  (${page.url()})`);
}

fs.mkdirSync(OUT, { recursive: true });

// 1. app-rich.png - the rich canvas in the deployed-dashboard frame (no header).
await page.goto(`${ORIGIN}/canvas/revenue_overview`, {
  waitUntil: "domcontentloaded",
});
await settle(8000);
await dismissPopups();
await page.screenshot({
  path: path.join(OUT, "app-rich.png"),
  clip: { x: 0, y: HERO_CROP_TOP, width: WIDTH, height: HERO_HEIGHT },
});
console.log(
  `app-rich.png  ${fs.statSync(path.join(OUT, "app-rich.png")).size} bytes  (${page.url()})`,
);

// 2. app-rich-editor.png - the canvas editor on the same dashboard.
await openFileFromWorkspace("revenue_overview.yaml");
await settle(8000);
await dismissPopups();
await shoot("app-rich-editor.png");

// 3. app-explore2.png - the explore editor, daily grain, all four measures.
await openFileFromWorkspace("orders_explore.yaml");
await settle(8000);
await dismissPopups();
await shoot("app-explore2.png");

// 4. app-metrics.png - the metrics view editor over the enriched metrics.
await openFileFromWorkspace("orders_metrics.yaml");
await settle(6000);
await dismissPopups();
await shoot("app-metrics.png");

await browser.close();
