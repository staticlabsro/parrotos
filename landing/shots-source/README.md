# Screenshot sources

The product screenshots in `../public/shots/` are not mockups: they are captures of
the real Statsparrot app running against the enriched retail demo project in
[`./retail`](./retail).

- `app-rich.png` – the `Revenue Overview` canvas (deployed-dashboard frame, app header cropped)
- `app-rich-editor.png` – the canvas editor on the same dashboard
- `app-explore2.png` – the `Orders Explorer` explore dashboard (daily grain, all four measures)
- `app-metrics.png` – the `orders_metrics.yaml` metrics view editor

## The project

`./retail` is a copy of `runtime/pkg/examples/embed/local/statsparrot-retail-demo`
with enough synthetic history to make the boards look like production boards:

- **`models/orders.yaml`** – 210 days ending on `current_date`, one row per day per
  channel (`web`, `email`, `partner`, `retail`), weekday seasonality, gentle growth,
  deterministic sine-wave wobble (no `random()`, so captures are repeatable).
  Normal days land at ~$480–493k of revenue and ~3,000–3,130 orders (AOV ~$157).
  `2026-11-15`/`16` carry the Oslo-fulfilment dip: ~$426.4k, i.e. −12.4% vs the
  surrounding ~$487k baseline, matching the copy in the hero/chat panels.
- **`metrics/orders_metrics.yaml`** – dimensions `channel`; measures `total_revenue`,
  `order_count`, `average_order_value`, `gross_margin`; `smallest_time_grain: day`.
- **`dashboards/revenue_overview.yaml`** – canvas mirroring the old hero composition:
  KPI grid (Total revenue + Orders), `Revenue trend` line with period comparison,
  `Revenue by channel` donut, `Revenue and orders` combo and a `Top channels`
  leaderboard. The default range is `12w as of latest/d`, which renders **day** grain
  (84 points on the line, 84-point KPI sparklines). The combo tile and the
  leaderboard override to a weekly/grain-scoped time filter so the combo shows
  12 weekly bars rather than 84 thin ones.
- **`dashboards/orders_explore.yaml`** – explore dashboard, defaults `12w as of latest/d`
  and `comparison_mode: time`, so all four measures plot ~84 daily points.

## Re-running the capture

```sh
# from the repo root
mkdir -p tmp/bin tmp/home
STATSPARROT_INSTALL_DIR="$PWD/tmp/bin" sh -c 'curl -fsSL https://get.statsparrot.com | sh'

HOME="$PWD/tmp/home" ./tmp/bin/statsparrot start landing/shots-source/retail \
  --port 9019 --no-open

# in a second shell, from the repo root (playwright lives in the root node_modules)
node landing/shots-source/capture.mjs
```

The app writes its runtime DuckDB state to `landing/shots-source/retail/tmp/`;
that directory is git-ignored and can be deleted between runs (`--reset` on
`statsparrot start` also works). The capture script starts from a fresh browser
context each run, so the "Enjoying Parrot?" card is dismissed if it appears.

Capture details: 1600×1000 viewport at `deviceScaleFactor: 1`, dark theme.
`app-rich.png` is 1600×941 because the 53px app header is cropped off (at
`y = 59`) to show the dashboard in its deployed frame; the row rhythm matches the
previous screenshots (KPI row at 105px, second row at 306px, third row at 626px).

The dashboard states are URL-driven, and the YAML carries its own defaults, so a
plain load of `/canvas/revenue_overview` already produces exactly what is captured.

## Verification

The screenshots were checked on the landing page at 1440px, 1024px and 390px:
the hero frame crops about 44px off each side at 1440px (`.stage-window` is 1.55
while this PNG is 1.70), but that only trims the dashboard's empty margins.

Also verified: `cd landing && npx tsc --noEmit` passes, `npm run build` passes, and
`statsparrot validate landing/shots-source/retail` completes successfully.

## Notes

- The dip is pinned to the fixed dates `2026-11-15`/`16` (the story on the page names
  Nov 15) while the series ends at `current_date`. Re-running the capture months later
  will move the window and the dip may drift out of the default range; adjust the two
  dates (or set the dip relative to `current_date`) if that matters.
- KPI numbers on the captures: Total revenue ≈ 40.5M, Orders ≈ 258k, +503k/+1% and
  +3,214/+1% vs the previous 12 weeks.
