/**
 * build-victoria-plan.mjs
 *
 * Converts victoria-prep/plan-source.md (the human-edited plan) into
 * victoria-prep/plan-data.js (structured weeks + sessions for the app).
 * Runs as part of `npm run build`; standalone: `npm run victoria:plan`.
 */

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const sourcePath = join(repoRoot, "victoria-prep", "plan-source.md");
const outPath = join(repoRoot, "victoria-prep", "plan-data.js");

const YEAR = 2027;
const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Dec: 12 };
const SWIM_YD_PER_HOUR = 2500;
const RUN_MI_PER_HOUR = 6;

const pad = (n) => String(n).padStart(2, "0");
const toKey = (mon, day) => `${MONTHS[mon] === 12 ? YEAR - 1 : YEAR}-${pad(MONTHS[mon])}-${pad(day)}`;
const num = (text) => Number.parseFloat(String(text).replace(/,/g, ""));

function classify(title) {
  const t = title.toLowerCase();
  if (t.startsWith("ironman")) return "race";
  if (t.startsWith("rest")) return "rest";
  if (t.startsWith("travel")) return "travel";
  if (t.startsWith("ski")) return "ski";
  // Run before bike: "Run — brick off the bike" mentions the bike.
  if (t.startsWith("run")) return "run";
  if (t.startsWith("swim") || t.startsWith("ows")) return "swim";
  if (t.startsWith("bike")) return "bike";
  if (t.startsWith("s-full")) return "strength";
  return "other";
}

function parseBikeMinutes(title) {
  const hm = title.match(/(\d+):(\d{2})/);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  const m = title.match(/(\d+)\s*min/);
  return m ? Number(m[1]) : null;
}

function buildParts(category, title, details) {
  switch (category) {
    case "swim": {
      const yd = title.match(/([\d,]+)\s*yd/);
      const yards = yd ? num(yd[1]) : 0;
      return [{ cat: "swim", yards, minutes: Math.round((yards / SWIM_YD_PER_HOUR) * 60) }];
    }
    case "run": {
      const mi = title.match(/([\d.]+)\s*mi\b/);
      const miles = mi ? num(mi[1]) : 0;
      return [{ cat: "run", miles, minutes: Math.round((miles / RUN_MI_PER_HOUR) * 60) }];
    }
    case "bike": {
      const minutes = parseBikeMinutes(title) ?? 60;
      const mi = title.match(/≈\s*([\d.]+)\s*mi/);
      return [{ cat: "bike", miles: mi ? num(mi[1]) : Math.round((minutes / 60) * 16), minutes }];
    }
    case "strength": {
      const range = details.match(/(\d+)\s*[–-]\s*(\d+)\s*min/);
      const single = details.match(/(\d+)\s*min/);
      const minutes = range ? Number(range[2]) : single ? Number(single[1]) : 40;
      return [{ cat: "strength", minutes }];
    }
    case "race":
      return [
        { cat: "swim", yards: 2112, minutes: 45 },
        { cat: "bike", miles: 56, minutes: 180 },
        { cat: "run", miles: 13.1, minutes: 130 },
      ];
    case "ski":
      return [{ cat: "other", minutes: 0 }];
    default:
      return [];
  }
}

function shortLabel(category, title) {
  if (category === "race") return "RACE DAY — 70.3 Victoria";
  return title.replace(/^(Swim|Bike|Run)\s*—\s*/i, "").trim();
}

function parseSession(raw, dateKey) {
  const match = raw.trim().match(/^\*\*(.+?)\*\*(?:\s*\((.*)\))?\s*$/);
  if (!match) throw new Error(`Could not parse session on ${dateKey}: ${raw}`);
  const title = match[1].trim();
  const details = (match[2] ?? "").trim();
  const category = classify(title);
  const lower = `${title} ${details}`.toLowerCase();
  return {
    dateKey,
    title,
    label: shortLabel(category, title),
    category,
    details,
    parts: buildParts(category, title, details),
    flags: {
      brick: /brick/.test(title.toLowerCase()),
      ows: /^ows/i.test(title),
      // Long and easy rides can be done outside; they count toward the outdoor-ride goal.
      outdoorOk: category === "bike" && /long ride|easy/i.test(title),
      test: /(ftp retest|css test)/i.test(lower),
      optional: /\boptional\b/i.test(details) && category === "swim",
      locked: category === "race",
    },
  };
}

function parseStatsTable(lines) {
  const stats = {};
  for (const line of lines) {
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length !== 10 || !/^\d+$/.test(cells[0])) continue;
    const bike = cells[4].match(/([\d.]+)\s*\(≈(\d+)\)/);
    stats[Number(cells[0])] = {
      phase: cells[2],
      swimYards: num(cells[3]),
      bikeHours: bike ? num(bike[1]) : 0,
      bikeMiles: bike ? num(bike[2]) : 0,
      runMiles: num(cells[5]),
      longRun: cells[6],
      longRide: cells[7],
      strength: num(cells[8]),
      notes: cells[9],
    };
  }
  return stats;
}

export async function generateVictoriaPlan({ write = true } = {}) {
  const lines = (await readFile(sourcePath, "utf8")).split(/\r?\n/);
  const stats = parseStatsTable(lines);
  const weeks = [];
  const sessions = [];
  let week = null;

  for (const line of lines) {
    const header = line.match(/^### Week (\d+) · \w{3} (\w{3}) (\d+) – \w{3} (\w{3}) (\d+) · (.+)$/);
    if (header) {
      const n = Number(header[1]);
      week = {
        n,
        startKey: toKey(header[2], Number(header[3])),
        endKey: toKey(header[4], Number(header[5])),
        phase: header[6].trim(),
        ...(stats[n] ? { target: stats[n] } : {}),
      };
      weeks.push(week);
      continue;
    }
    const day = line.match(/^- \*\*\w{3} (\w{3}) (\d+):\*\*\s*(.*)$/);
    if (!day || !week) continue;
    const dateKey = toKey(day[1], Number(day[2]));
    const seen = {};
    for (const raw of day[3].split(/\s\*\*\+\*\*\s/)) {
      const session = parseSession(raw, dateKey);
      const base = `${dateKey}-${session.category}`;
      seen[base] = (seen[base] ?? 0) + 1;
      session.id = seen[base] > 1 ? `${base}-${seen[base]}` : base;
      session.week = week.n;
      sessions.push(session);
    }
  }

  // Sanity check generated volumes against the weekly stats table.
  const warnings = [];
  for (const w of weeks) {
    if (!w.target) continue;
    const parts = sessions.filter((s) => s.week === w.n).flatMap((s) => s.parts);
    const sum = (cat, field) => parts.filter((p) => p.cat === cat).reduce((a, p) => a + (p[field] ?? 0), 0);
    const yd = sum("swim", "yards");
    const runMi = Math.round(sum("run", "miles") * 10) / 10;
    if (Math.abs(yd - w.target.swimYards) > 150) warnings.push(`Week ${w.n}: swim ${yd} vs table ${w.target.swimYards}`);
    if (Math.abs(runMi - w.target.runMiles) > 0.6) warnings.push(`Week ${w.n}: run ${runMi} vs table ${w.target.runMiles}`);
  }

  const data = {
    generatedFrom: "victoria-prep/plan-source.md",
    startKey: sessions[0].dateKey,
    endKey: sessions.at(-1).dateKey,
    raceKey: sessions.find((s) => s.category === "race")?.dateKey,
    weeks,
    sessions,
  };

  if (write) {
    const body =
      "// AUTO-GENERATED by scripts/build-victoria-plan.mjs from victoria-prep/plan-source.md. Do not edit by hand.\n" +
      `export const planData = ${JSON.stringify(data, null, 1)};\n`;
    await writeFile(outPath, body);
  }
  return { data, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { data, warnings } = await generateVictoriaPlan();
  warnings.forEach((w) => console.warn(`[victoria-plan] ${w}`));
  console.log(`Wrote ${data.sessions.length} sessions across ${data.weeks.length} weeks to victoria-prep/plan-data.js`);
}
