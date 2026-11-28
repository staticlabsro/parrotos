# Landing mocks

Standalone HTML pages that stand in for real product screenshots. They are rendered in a
headless browser and the PNGs are committed to `landing/public/shots/`; the landing bundle only
ships the images. This keeps the page markup small and lets the "screenshots" be edited as HTML
instead of React.

## chat.html — the Ask panel

One page, two shots:

| Shot | File | Source |
| --- | --- | --- |
| Desktop panel | `landing/public/shots/app-chat.png` (2400×1520) | `chat.html` |
| Portrait phone | `landing/public/shots/app-chat-mobile.png` (780×1688) | `chat.html?mobile=1` |

Both render the app's Ask surface edge to edge (no landing-page frame) in the app's palette — the
same `#101214` / `#1e2125` surfaces, `#30a9eb` chart accent, blue brand accent and Inter type as
the other shots in `landing/public/shots/`. Copy, the 77-point chart and the numbers are shared:

- header (Parrot mark, `Ask`, `Northwind · retail orders`, `read-only · DuckDB · 1.2M rows`), the
  question, the answer, the inline daily-revenue chart (`$426.4k`, `−12.4%`, 1.2M rows), the
  answer meta line, `View SQL`, and the floating `Ask a follow-up…` composer;
- the chart is built inline from a seeded series of 77 daily points (Sep 15 – Nov 30, 2026) with
  a visible Nov 15 dip and one muted prior-period line, so the capture is reproducible and the
  pixels match the copy;
- there is no footer segment: the composer is a rounded bar floating above the panel, and the
  thread fades into it (`transparent → panel background`); the phone version pins the bar above
  the bottom inset with `env(safe-area-inset-bottom)` and a touch-sized send button;
- Inter is loaded from Google Fonts the same way `landing/index.html` loads it. Offline both
  shots still capture, just with the system sans stack.

`?mobile=1` adds the `mobile` class to `<html>`; all phone-specific rules live under
`html.mobile`, so the copy and chart code stay single-source.

## Regenerate the images

From the repo root (Playwright resolves from the root `node_modules`):

```sh
node landing/mocks/capture.mjs            # both images
node landing/mocks/capture.mjs desktop    # app-chat.png only
node landing/mocks/capture.mjs mobile     # app-chat-mobile.png only
```

The script loads `chat.html` from `file://`, waits for webfonts and the chart, and fails if a
capture overflows horizontally/vertically or pushes the floating composer off screen:

- desktop: 1200×760 viewport, `deviceScaleFactor: 2` → 2400×1520, ~260 KB;
- mobile: `?mobile=1`, 390×844 viewport, `deviceScaleFactor: 2` → 780×1688, ~160 KB.

It launches the headless shell that is already installed on this machine:

```
~/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell
```

Override that path with `CHROME_HEADLESS_SHELL=/path/to/chrome-headless-shell` when it moves.

## Where the images are used

`landing/src/App.tsx` renders the Ask agent's shot as a `<picture>`: a
`(max-width: 720px)` source points at `app-chat-mobile.png`, with `app-chat.png` as the `<img>`
fallback. `landing.css` makes the picture and image block-level and full width; the desktop frame
keeps `aspect-ratio: 1200 / 760`, while ≤720 px uses `aspect-ratio: 390 / 844` with `height: auto`,
so the whole panel — including the floating composer — is visible at every width instead of being
cropped by the frame.
