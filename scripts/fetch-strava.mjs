/**
 * fetch-strava.mjs
 *
 * Run by GitHub Actions every hour. Fetches recent Strava activities,
 * transforms them into the format the frontend expects, and writes
 * data/activities.json to the repo.
 *
 * Required env vars (set as GitHub Actions secrets):
 *   STRAVA_CLIENT_ID
 *   STRAVA_CLIENT_SECRET
 *   STRAVA_REFRESH_TOKEN
 */

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

const { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN } = process.env;

if (!STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_REFRESH_TOKEN) {
  console.error("Missing required env vars: STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN");
  process.exit(1);
}

// Step 1: Exchange refresh token for a fresh access token
const tokenRes = await fetch("https://www.strava.com/oauth/token", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    client_id: STRAVA_CLIENT_ID,
    client_secret: STRAVA_CLIENT_SECRET,
    refresh_token: STRAVA_REFRESH_TOKEN,
    grant_type: "refresh_token",
  }),
});

if (!tokenRes.ok) {
  console.error("Token refresh failed:", tokenRes.status, await tokenRes.text());
  process.exit(1);
}

const { access_token } = await tokenRes.json();

// Step 2: Fetch recent activities (last 200, covering the full training window)
const activitiesRes = await fetch(
  "https://www.strava.com/api/v3/athlete/activities?per_page=200",
  { headers: { Authorization: `Bearer ${access_token}` } }
);

if (!activitiesRes.ok) {
  console.error("Activities fetch failed:", activitiesRes.status, await activitiesRes.text());
  process.exit(1);
}

const raw = await activitiesRes.json();

// Step 3: Transform to the shape the frontends expect
// Use start_date_local (athlete's local timezone) to avoid UTC date-shift bugs.
// No date filtering here — each frontend filters to its own training block window.
const outPath = join(repoRoot, "data", "activities.json");
let previous = [];
try {
  previous = JSON.parse(await readFile(outPath, "utf8"));
} catch {
  previous = [];
}
const previousById = new Map(previous.map((a) => [a.id, a]));

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const fresh = raw.map((a) => {
  const prev = previousById.get(String(a.id));
  return {
    id: String(a.id),
    name: a.name,
    type: a.type,
    sportType: a.sport_type,
    startTime: a.start_date_local,  // local time — no UTC date shift
    duration: a.moving_time,        // seconds
    elapsed: a.elapsed_time,        // seconds
    distance: a.distance,           // metres
    elevationGain: a.total_elevation_gain,
    avgHr: num(a.average_heartrate),
    maxHr: num(a.max_heartrate),
    avgWatts: num(a.average_watts),
    weightedWatts: num(a.weighted_average_watts),
    avgSpeed: num(a.average_speed), // m/s
    cadence: num(a.average_cadence),
    kudosCount: num(a.kudos_count),
    commentCount: num(a.comment_count),
    trainer: a.trainer || undefined,
    visibility: a.visibility,
    // Detail-only fields carry over from earlier runs.
    description: prev?.description,
    calories: prev?.calories,
    deviceName: prev?.deviceName,
    hasDetail: prev?.hasDetail,
  };
});

// Step 4: Pull detail (description, calories, device) for a few activities per run.
// Only public activities: this repo is public, so nothing private is published.
// Comment text is never fetched — the frontend shows the comment count only.
const DETAIL_BUDGET = 15;
const RECENT_MS = 3 * 24 * 60 * 60 * 1000;
const isRecent = (a) => Date.now() - Date.parse(a.startTime) < RECENT_MS;
const detailQueue = fresh
  .filter((a) => a.visibility === "everyone" && (isRecent(a) || !a.hasDetail))
  .sort((a, b) => Number(isRecent(b)) - Number(isRecent(a)) || b.startTime.localeCompare(a.startTime))
  .slice(0, DETAIL_BUDGET);

for (const a of detailQueue) {
  const res = await fetch(`https://www.strava.com/api/v3/activities/${a.id}`, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (res.status === 429) {
    console.warn("Strava rate limit hit; remaining details will be fetched next run.");
    break;
  }
  if (!res.ok) {
    console.warn(`Detail fetch failed for ${a.id}: ${res.status}`);
    continue;
  }
  const d = await res.json();
  a.description = d.description?.trim() || undefined;
  a.calories = num(d.calories) || undefined;
  a.deviceName = d.device_name || undefined;
  a.hasDetail = true;
}

for (const a of fresh) {
  if (a.visibility !== "everyone") {
    a.description = undefined;
  }
  delete a.visibility;
}

// Keep activities that fell out of the latest-200 window so older blocks stay complete.
const oldestFetched = fresh.reduce((min, a) => (a.startTime < min ? a.startTime : min), "9999");
const freshIds = new Set(fresh.map((a) => a.id));
const kept = previous.filter((a) => !freshIds.has(a.id) && a.startTime < oldestFetched);
const activities = [...fresh, ...kept].sort((a, b) => b.startTime.localeCompare(a.startTime));

// Step 5: Write to data/activities.json
await writeFile(outPath, JSON.stringify(activities, null, 2) + "\n");

console.log(
  `Wrote ${activities.length} activities to data/activities.json (${detailQueue.length} detail fetches, ${kept.length} kept from history)`,
);
