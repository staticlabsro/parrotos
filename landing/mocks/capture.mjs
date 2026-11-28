// Capture the Ask-panel mock to the landing images:
//
//   node landing/mocks/capture.mjs          # both images
//   node landing/mocks/capture.mjs desktop  # app-chat.png only
//   node landing/mocks/capture.mjs mobile   # app-chat-mobile.png only
//
// Run from the repo root: Playwright lives in the repo-root node_modules.
// The bundled browser that ships with Playwright is not installed, so we point
// at the headless shell this machine already has. The page is a local file, so
// no server is needed.
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { statSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const source = resolve(here, "chat.html");

const executablePath =
  process.env.CHROME_HEADLESS_SHELL ||
  process.env.HOME +
    "/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell";

// desktop 1200x760 @2x -> 2400x1520; mobile 390x844 @2x -> 780x1688
const SHOTS = [
  { key: "desktop", file: "app-chat.png", query: "", viewport: { width: 1200, height: 760 } },
  { key: "mobile", file: "app-chat-mobile.png", query: "?mobile=1", viewport: { width: 390, height: 844 } },
];

const only = process.argv[2];
if (only && !SHOTS.some((shot) => shot.key === only)) {
  throw new Error(`unknown shot "${only}" (expected desktop or mobile)`);
}

const browser = await chromium.launch({ executablePath });

for (const shot of SHOTS) {
  if (only && shot.key !== only) continue;

  const page = await browser.newPage({ viewport: shot.viewport, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(source).href + shot.query, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelectorAll("#chart > *").length > 8, null, {
    timeout: 5000,
  });

  const layout = await page.evaluate(() => {
    const app = document.querySelector(".app");
    const thread = document.querySelector(".thread");
    const composer = document.querySelector(".composer-field").getBoundingClientRect();
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      mode: document.documentElement.classList.contains("mobile") ? "mobile" : "desktop",
      verticalOverflow: app.scrollHeight > window.innerHeight + 1,
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      threadScroll: thread.scrollHeight - thread.clientHeight,
      composerBottom: Math.round(composer.bottom),
      composerVisible: composer.bottom <= window.innerHeight + 0.5 && composer.top >= 0,
    };
  });
  if (layout.mode !== shot.key) {
    throw new Error(`${shot.key} capture rendered in ${layout.mode} mode`);
  }
  if (layout.horizontalOverflow) {
    throw new Error(`${shot.key} capture overflows horizontally`);
  }
  if (layout.verticalOverflow) {
    throw new Error(`${shot.key} capture is taller than the ${layout.height}px viewport`);
  }
  if (!layout.composerVisible) {
    throw new Error(`${shot.key} capture puts the floating composer off screen`);
  }

  const output = resolve(repoRoot, "landing/public/shots", shot.file);
  await page.screenshot({ path: output });
  const kb = (statSync(output).size / 1024).toFixed(0);
  console.log(
    `wrote ${output} (${shot.viewport.width}x${shot.viewport.height} @2x, ${layout.mode}, ${kb} KB)`,
  );
  await page.close();
}

await browser.close();
