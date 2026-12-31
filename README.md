# Abid Workouts

A personal web app for tracking my training blocks.

**Current block: IRONMAN 70.3 Victoria prep — Mon Jan 4 to May 30, 2027**, served at `/`
(see [Victoria 70.3 prep](#victoria-703-prep-)).

**Previous block (archived at `/fall-2026/`): Fall 2026 base — Sep 21, 2026 to Jan 3, 2027 (15 weeks).**

The priorities, in order:

1. **Swim** — break a plateau by replacing open rest with fixed send-offs built off
   Critical Swim Speed, adding a 4th weekly session, and holding a 6,000 yd/wk floor
   through every travel week. Volume ramps 6,200 → 9,500 yd/wk.
2. **Run** — rebuild from ~5 km/wk to an 8 km race (Redmond Reindeer Romp 5 mile,
   Sat Dec 5) without re-triggering shin splints or CECS. Re-cut on Nov 4 to two runs
   and 3–6 mi a week, alongside a calorie deficit aimed at ~15 lb.
3. **Strength + mobility** — two ~45 min full-body sessions a week (Mon + Thu) aimed at
   the posterior chain, single-leg strength, and the soleus/tibialis work that keeps the
   lower legs quiet.
4. **Bike** — 1–3 sessions a week (flex slot included), moving indoors to the Keiser
   M3i as winter lands.

From Week 5, weekends stay open: a flex slot for riding, hiking or skiing, plus the
long run, which floats between Saturday and Sunday.

It fed into the January 2027 Victoria 70.3 build. The whole rationale lives in the
fall app's **The Plan** tab; the week-by-week schedule lives in `plan.js`.

## Hosted

```
https://abidrahman.github.io/abid-workouts/            # Victoria 70.3 prep (current)
https://abidrahman.github.io/abid-workouts/priya-workouts/  # Priya's strength calendar
https://abidrahman.github.io/abid-workouts/fall-2026/  # Fall 2026 base (archive)
https://abidrahman.github.io/abid-workouts/victoria-prep/  # old URL, redirects to /
```

## Data flow

```mermaid
flowchart TD
    Strava["🚴 Strava API"]
    GHA["⚙️ GitHub Actions\nfetch-strava.yml\n(every hour)"]
    Repo["📦 GitHub Repo\ndata/activities.json"]
    Pages["🌐 GitHub Pages\nabidrahman.github.io/abid-workouts"]
    Browser["💻 / 📱 Browser\napp.js"]
    LS["🗄️ localStorage\n(instant writes)"]
    Firestore["☁️ Firebase Firestore\n(free Spark plan)"]

    Strava -->|"OAuth refresh token\n→ fetch 200 activities"| GHA
    GHA -->|"commit activities.json\n[skip ci]"| Repo
    Repo -->|"push to main\n→ build + deploy"| Pages
    Pages -->|"serves bundled app"| Browser
    Browser -->|"fetch at page load\nraw.githubusercontent.com"| Repo
    Browser -->|"check off workouts\nreschedule sessions\nmanual activity links"| LS
    LS -->|"dual-write\n(background)"| Firestore
    Firestore -->|"hydrate on load\n(cross-device sync)"| Browser
```

## Requirements

- Node.js `20.19+`
- npm

## Getting started

```bash
npm install
npm run dev        # local dev server at http://127.0.0.1:5173/
npm run dev:lan    # accessible on LAN (for mobile testing)
```

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # preview production build locally
```

## iPhone Home Screen

`npm run build` publishes the website's schedule at `widget-plan.json`. The large
Scriptable widget reads it and the synced calendar moves/skips. Completions come
only from COROS workouts imported locally via Apple Health and Shortcuts, not the
website activity feed. The medium widget combines the existing `cals.txt` with
locally imported sleep and resting heart rate. It shows seven-day sleep debt
against an eight-hour nightly target. Tap it to run **Open COROS**.

On iOS 27+, the same script supports two portrait extra-large widgets.
**Harbour Dawn** combines both views with a `sport`, `rings` or `bib` header.
Use `weekboard` on a second page for the full Monday–Sunday schedule.

Run `npm run widget` **after** the site build for `dist/widget/Victoria-Paste.txt`
(editor) or `Victoria.scriptable` (import). Schedule changes need no reinstall.
See the [iPhone setup guide](widgets/README.md). Run `npm run test:widget` for tests.

## Project structure

```
.
├── .github/workflows/
│   ├── deploy-pages.yml   # deploys dist/ to GitHub Pages on push to main
│   ├── ci.yml             # build check on PRs
│   └── fetch-strava.yml   # fetches Strava activities hourly → data/activities.json
├── backend/               # Firebase config and Firestore rules
├── data/
│   └── activities.json    # auto-updated hourly by fetch-strava workflow
├── scripts/
│   ├── build.mjs          # production build (esbuild bundle)
│   ├── dev-server.mjs     # local dev server
│   ├── fetch-strava.mjs   # Strava API fetch script (run by GitHub Actions)
│   └── coros-swim.mjs     # plan swims (fall + Victoria) → COROS Training Hub console snippet
├── victoria-prep/         # 70.3 Victoria 2027 prep site, served at / (see below)
├── priya-workouts/        # Priya's independent calendar, served at /priya-workouts/
├── plan.js                # fall 2026 block (archive): phases, weekly sessions, swim/run/strength data
├── app.js                 # fall app logic (built to /fall-2026/)
├── app-api.js             # Firebase/Firestore sync layer (shared by both apps)
├── index.html             # fall app shell
├── styles.css             # fall app styles
├── site.webmanifest       # home-screen manifest (Victoria at /)
└── package.json
```

## Priya’s workouts (`/priya-workouts/`)

Open `/priya-workouts/` on the dev or preview server. The standalone Calendar and
Info tabs use `priya-workouts/plan.js` for a Dec 28, 2026 kickoff week and the
Jan 4 – May 30, 2027 Victoria calendar. Normal weeks have three 60–70 minute
lifts (including 15–20 minutes of cardio), a run or uphill treadmill walk, and
40–60 minutes on the StairMaster. Step-ups and spring pack intervals build
climbing endurance for Mount Rainier. Four-day weeks use an upper/lower split,
an easy run and a full-body lift. Trips and weekends after kickoff start free.

The calendar shows today’s details and a Monday–Sunday week. Drag the workout
icon to a date number to move or onto a workout to swap. The workout sheet’s
**Move or swap** control also works across months. Tap a free day or use
**+ Add workout** to add a template or custom session on any date from Dec 28
through May 31, including occupied dates. **Info → Lifting progress** plots the
heaviest set (least assistance for pull-ups) per session and lists all logged sets.

Extra workouts, moves, check-offs, sets and notes live only in this browser’s `priya:2027:workouts`
localStorage entry. They move with the workout, and previous sets follow the
rescheduled dates. Weight fields use the latest prior session for that exercise,
matching set numbers and using the last weight for additional sets. Suggestions
aren’t logged until edited or used with reps. Clearing site data erases the log. There is
no Strava or Firestore connection. Run `node --test priya-workouts/plan.test.js`
to check the schedule against Victoria’s dates and exercise history after swaps.

## Fall 2026 archive (`/fall-2026/`)

The root now serves the Victoria site. `npm run build` writes the fall app (root
`index.html`, `app.js`, `plan.js`, `styles.css`) to `dist/fall-2026/`, its permanent URL.
Don't delete those files; they are the archive. The Victoria Info tab links to it:

```
https://abidrahman.github.io/abid-workouts/fall-2026/
```

It's the same origin, so checked-off workouts, strength logs and Firestore sync
carry over unchanged.

## COROS swim workouts

The COROS MCP can schedule workouts but can't create pool swims, so
`scripts/coros-swim.mjs` turns plan swim sessions into structured COROS
workouts (warm-up → sets → cool-down, 25 yd pool, stroke labels, lap-button rest
inside repeats) via the unofficial Training Hub API. Dates before Jan 4, 2027 come from
`plan.js`; from Jan 4 on, it reads the Victoria plan (`victoria-prep/plan-data.js`) and
skips the open-water (OWS) sessions:

```bash
npm run coros:swim -- 2027-01-04 2027-01-10 --copy  # a Victoria week
npm run coros:swim -- 2026-12-07 2026-12-13      # a range
npm run coros:swim -- 2026-12-22 2026-12-27 --sync  # also unschedule swims no longer in the plan
npm run coros:swim -- --check                    # parse every swim, compare to its yards
```

It writes a console snippet to `%TEMP%\abid-workouts\` (`--copy` also puts it on the
clipboard). Paste that into the DevTools console of a logged-in
<https://t.coros.com> tab. Your token stays in the browser. The snippet skips names
that already exist in the library and downloads `coros-swim-log-<dates>.json`.
Then schedule the new workouts onto the calendar with the COROS MCP
`scheduleWorkout`. Sessions whose parsed yardage doesn't match `yards` are skipped
unless you pass `--force`.

After the plan changes, use `--sync`. It first removes scheduled pool swims in the range
whose day and name no longer match the plan. Days before today and non-swim items are
never touched. Library copies stay in place. The workout description on the watch is a
short set list with send-offs and pace, for example `4×100y at CSS 1:48–1:52 on 2:10`.
No HR targets are set, because in-water HR is unreliable.

## Features

- **Calendar** — check off workouts, reschedule sessions via drag-and-drop
- **The Plan** — phases, swim methodology, pace zones and send-offs, drill progression,
  weekly swim volume, the run ramp, HR zones, the lower-leg protocol, and strength templates
- **Strava sync** — activities fetched hourly via GitHub Actions, auto-matched to planned workouts
- **Strength logging** — per-exercise set/rep/weight logging with history
- **Cross-device sync** — progress synced via Firebase Firestore (free Spark plan)

## GitHub Actions secrets required

For the Strava fetch workflow to work, add these to the repo secrets:

| Secret | Description |
|---|---|
| `STRAVA_CLIENT_ID` | From https://www.strava.com/settings/api |
| `STRAVA_CLIENT_SECRET` | From https://www.strava.com/settings/api |
| `STRAVA_REFRESH_TOKEN` | OAuth refresh token with `activity:read_all` scope |

## Progress storage

Progress is stored in `localStorage` (instant) and synced to Firestore in the background. Data persists across devices using a stable user ID stored in `localStorage`.

## Changing the plan

The training block is data, not markup. Everything lives in `plan.js`:

| Export | What it drives |
|---|---|
| `blockMeta` | Block start/end dates and the goal race |
| `phases`, `summaryCards`, `weekTargets` | The Plan tab's overview |
| `planWeeks` | The week-by-week schedule — the source of truth for the calendar |
| `plannedSessionsByDate` | Derived `YYYY-MM-DD` → sessions map the calendar reads |
| `swimPaceZones`, `swimSendOffs`, `swimDrillProgression` | Swim prescriptions |
| `runRamp`, `lowerLegProtocol` | Run volume table and injury guardrails |
| `strengthTemplates` | Lifting prescriptions for each session type |

To start a new block, rewrite `planWeeks` and update `blockMeta.startDateKey` /
`blockMeta.endDateKey` in `plan.js`. Session objects look like:

```js
{
  title: "Swim — threshold 10 × 100",
  duration: "2,200 yd · 49–65 min",   // both the yardage and the minutes are parsed
  categories: ["swim"],               // swim | run | bike | strength | hike | recovery
  note: "Warm-up 400. Drill 400. Main: 10 × 100 at CSS on 2:15…",
  rescheduleLocked: true,             // optional — pins a race to its date
}
```

## Victoria 70.3 prep (`/`)

The app for the Jan 4 – May 30, 2027 block and the main site, hosted at
`https://abidrahman.github.io/abid-workouts/`. `npm run build` emits it into `dist/`
(also as `404.html`). The old `/victoria-prep/` URL is a redirect to `/` that keeps
the query string and hash. In `npm run dev` it is still at `/victoria-prep/`.

- **Tabs:** Calendar (Today's workouts panel, drag/move workouts, weekly stats
  per week, Strava inbox, progress bars with a Workouts / Volume / Hours
  toggle), Info (race facts, phases, key dates, guardrails, workout types by
  discipline) and Gear list (Prep and Race day sections; check off, add or
  remove items inline in each group).
- **Theme:** white minimalist, Inter font, discipline colours only as accents.
- **Hours assumptions:** Strava moving time when linked; otherwise planned time,
  or 2,500 yd swim, 6 mi run and 16 mi ride = 1 h when only distance is known.
- **Unplanned workouts:** `+ Add workout`, the `+` on any day, or `+ Unplanned` on
  a Strava inbox item. Big extras (ski, hike, ≥ 90 min) offer to move or skip the
  rest of that day's plan.
- **Bike types:** FTP test, Tempo, Long, Easy. Long and Easy rides can go
  outside — goal is 15 outdoor rides (`OUTDOOR_RIDE_GOAL` in `content.js`). A
  done ride counts as outside if its linked Strava ride isn't a trainer/virtual
  ride, or if you flip the Indoors / Outside toggle on the ride (manual wins).
  The "Outside" bar sits under the progress bars; ☀ marks upcoming candidates
  from March 1.
- **Storage:** `localStorage` key `vic27:state`, synced to Firestore doc
  `users/abid-primary/blocks/victoria-2027`.

| File | Purpose |
|---|---|
| `victoria-prep/plan-source.md` | The plan, as editable markdown tables — edit this |
| `scripts/build-victoria-plan.mjs` | `plan-source.md` → `victoria-prep/plan-data.js` (`npm run victoria:plan`; `npm run build` also runs it) |
| `victoria-prep/config.js` | Dates, Firestore block id, `status` (archive flag) |
| `victoria-prep/content.js` | Info tab and gear list content |
| `victoria-prep/app.js`, `styles.css`, `index.html` | The app |

**Testing:** `?debug=1` keeps state in a separate local key with no cloud reads
or writes, and exposes `window.vicDebug` (`addActivities`, `setToday`, `reset`).
Add `&today=YYYY-MM-DD` to fake the date.

**Archiving:** after the race set `status: 'archived'` in `config.js` (or append
`?archive=1`). The site becomes read-only and shows every week. Linked Strava
details are snapshotted into the saved state, so the archive survives the
activity feed rolling over.

**Main site:** since Dec 26, 2026, `scripts/build.mjs` emits the Victoria build into
`dist/`, keeps the fall build at `/fall-2026/` and redirects `/victoria-prep/` to `/`.
Re-add the home-screen shortcut from `/` to pick up the new manifest name.

**Strava fields:** `fetch-strava.mjs` now also saves sport type, elapsed time,
HR, power, speed, cadence, kudos and comment counts. Up to 15 detail calls per
run add the description, calories and device, but only for activities whose
visibility is *Everyone*. Descriptions of private activities are never written
to this public repo, and comment text isn't fetched (count only).
