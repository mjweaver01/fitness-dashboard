# fitness-dashboard

Read-only dashboard over the `Fitness/` folder of the [digi-twin](../digi-twin) vault.
The markdown logs stay the single source of truth — this app parses them live on
every request, so logging a workout through the normal Obsidian/MCP flow updates
the dashboard on refresh. No database, no sync.

## Views

Four tabs, each with its own address (`#/home`, `#/workouts/2026-12-22`, …) so refresh, Back and
bookmarks work. They sit at the bottom of the screen on phones and along the top elsewhere.

- **Home** — the next workout's main lift and target, weight against the goal (from the Weight Log's
  `**Goal**` line), the latest PR, and the training heatmap, with each day opening its workout. Below them,
  the full history: every PR charted for all lifts together or one at a time (open by default), every logged
  workout with its Feel and PRs by month (`#/home/workouts`), or every weigh-in against the goal (`#/home/body`)
- **Workouts** — week-by-week heatmap (max effort → dynamic → light, planned days dimmed) and a viewer for
  one session at a time: sets, weights, PRs, skipped exercises, Feel and notes. It opens on the latest
  finished workout; pick a day, or step with the buttons or ← / →
- **Strength** — the three main PRs, the other lifts grouped by type, the DE speed-wave grid with what's
  next, accessory weights with estimate badges and the logged sets behind them, and PR history
- **Body** — weight trend with logged-range whiskers and goal line, measurements, standing cautions and
  incidents, and meals (last 14 logged days; folded away once nothing's been logged for two weeks)

## Run

```bash
bun install
bun run dev        # API on :3001 + Vite on :5173
```

Production: `bun run build && bun run start` — one Bun process serves the SPA and API.

### GitHub Pages (live online)

`.github/workflows/pages.yml` builds a static copy on every push to `master` with
`VITE_VAULT_URL` pointing at the public digi-twin repo on `raw.githubusercontent.com`.
The browser fetches the vault markdown directly and runs the same parsers client-side,
so pushing a vault update shows up online without a redeploy (GitHub's raw CDN caches
for ~5 minutes). Only dashboard code changes trigger a rebuild.

One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

## Config

| Env | Default | Purpose |
|-----|---------|---------|
| `VAULT_PATH` | `~/Websites/digi-twin` | Vault root (reads its `Fitness/` folder) |
| `PORT` | `3001` | API / production server port |
| `VITE_VAULT_URL` | unset | Build-time. When set, the SPA fetches vault files from this base URL instead of `/api` (used for Pages) |

## Structure

```
src/
  index.ts        # Bun.serve entry — API route + static SPA
  shared/         # buildDashboard — vault files → Dashboard, used by server and static build
  endpoints/      # HTTP handlers
  parsers/        # markdown → typed data (weight, workouts, meals, profile PRs)
  types/          # shared FE/BE types
  frontend/       # Vue 3 SPA (Options API, Tailwind) — views/ has one file per tab, route.ts the addresses
```

## Vault files read

| File | Feeds |
|------|-------|
| `Progress/Weight Log.md` | Weight chart, goal line, milestones, weight on Home |
| `Progress/PR Log.md` | Main PRs, other lifts, PR history |
| `Progress/Measurements.md` | Measurements table |
| `Progress/Accessory Working Weights.md` | Working weights, DE wave, logged actuals |
| `Progress/Injury & Pain Log.md` | Standing cautions, incidents |
| `Workouts/Workout Log.md` | Home, training heatmap, workout viewer |
| `Meals/Meal Log.md` | Meals table |

`Fitness/Personal/` is gitignored in the vault and deliberately not read.

Parsers depend on the vault's log conventions (see `skills/mike-fitness/SKILL.md`
in the vault): workout headings `## YYYY-MM-DD — Title`, with ` ✓` once done (an
entry after the last ✓ counts as planned), `(PR)` markers in exercise rows,
the Weight Log's single table, and rep maxes written as `255x3`.
