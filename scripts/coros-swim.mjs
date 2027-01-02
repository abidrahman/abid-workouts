#!/usr/bin/env node
/**
 * Turn swim sessions into COROS Training Hub workouts: the fall plan (plan.js) before
 * 2027-01-04, the IRONMAN 70.3 Victoria plan (victoria-prep/plan-data.js) from then on.
 * Open-water (OWS) sessions are skipped; they are time-based lake swims, not pool workouts.
 *
 * The official COROS MCP connector cannot create swim workouts, so this generates a
 * snippet for the Training Hub's own API. Paste the snippet into the DevTools console
 * of a logged-in https://t.coros.com tab. It runs with that tab's session, so no token
 * ever leaves the browser or lands in this repo. The snippet skips workouts that
 * already exist by name and downloads a JSON log with the new workout ids.
 *
 * Usage:
 *   node scripts/coros-swim.mjs 2026-12-09                 # one day
 *   node scripts/coros-swim.mjs 2026-12-07 2026-12-13      # a date range
 *   node scripts/coros-swim.mjs 2026-12-09 --copy          # also copy snippet to clipboard
 *   node scripts/coros-swim.mjs 2026-12-22 2026-12-27 --sync
 *       # also unschedule pool swims in the range (today onward) that the plan no longer has
 *   node scripts/coros-swim.mjs --check                    # parse every swim in the plan
 *
 * Workouts mirror the structure of the hand-built "Fall 26" workouts: 25 yd pool,
 * warm-up step, 45 s rest after straight swims, repeats as a group of
 * [swim + lap-button rest], drills tagged as drill, breaststroke tagged as breaststroke,
 * a 30 s timed rest after the last main-set block, then a cool-down step. Send-offs are not encoded — the lap-button rest lets you leave
 * on the clock. The workout description is a short set list with send-offs and pace
 * (e.g. "4×100y at CSS 1:48–1:52 on 2:10"); no HR targets are set, since in-water HR
 * is unreliable.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { plannedSessionsByDate } from "../plan.js";
import { planData as victoriaPlan } from "../victoria-prep/plan-data.js";

const CM_PER_YARD = 91.44;
const SORT_STEP = 16777216;
const CHILD_SORT_STEP = 65536;
const REST_AFTER_STRAIGHT_SWIM_S = 45;
const GROUP_REST_S = 30;
const REST_BEFORE_COOLDOWN_S = 30;
const NAME_MAX = 30;
const OVERVIEW_MAX = 900;

// intensityType 5 is the stroke label on COROS pool swims.
const STROKE = { free: 1, breaststroke: 2, drill: 6 };

const DEFAULT_ROUND_REST_S = 45;

const NUM = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;
const TIMES = String.raw`\s*[×x]\s*`;
const TOKEN = new RegExp(
  [
    String.raw`warm-?up\s+${NUM}`,
    String.raw`cool-?down\s+${NUM}`,
    String.raw`drill\s+${NUM}\s+as\s+${NUM}${TIMES}${NUM}`,
    String.raw`drill\s+${NUM}`,
    String.raw`pull\s+${NUM}`,
    String.raw`${NUM}\s+rounds\s+of\s+${NUM}${TIMES}${NUM}`,
    String.raw`${NUM}${TIMES}\(\s*${NUM}${TIMES}${NUM}\s*\)`,
    String.raw`${NUM}${TIMES}${NUM}(\s+(?:breaststroke|kick|drill|pull))?`,
    String.raw`(?<!(?:over|than)\s)${NUM}(?:\s*yd)?\s+(?:easy\s+|aerobic\s+|TT\s+)?(breaststroke\s+)?(?:continuous|all-out)`,
    String.raw`${NUM}\s*(min\s+(?:full\s+)?|s\s+full\s+)rest`,
    // Victoria plan notes: "WU 400 · … · 200 pull … · CD 200".
    String.raw`\bWU\s+${NUM}`,
    String.raw`\bCD\s+${NUM}`,
    String.raw`${NUM}\s+pull\b`,
    String.raw`${NUM}\s+(?:swim|easy)\b(?!\s*:)`,
    String.raw`${NUM}\s*min\s+easy\/kick`,
  ]
    .map((part) => `(?:${part})`)
    .join("|"),
  "gi",
);
const ROUND_REST = /(\d+)\s*(min|s)\w*\s+between\s+rounds/i;
const PYRAMID = /pyramid\s+(\d+(?:-\d+)+)([^+·]*)/i;
const PYRAMID_REST_S = 20;
// "10 min easy/kick" between test efforts, counted at roughly 40 yd a minute.
const EASY_YD_PER_MIN = 40;

const int = (s) => Number(String(s).replace(/,/g, ""));
const seconds = (n, unit) => int(n) * (unit.toLowerCase().startsWith("m") ? 60 : 1);
// Real pool distances only — rejects drill names like "6-1-6 ×2" or "×3".
const isPoolDistance = (yards) => yards >= 25 && yards % 25 === 0;

const PACE_MAX = 60;
/** Short send-off/pace text that follows a set, e.g. "on 1:05" or "at CSS 1:48–1:52 on 2:10". */
function paceNote(tail) {
  const text = tail
    .replace(/@\s*/g, "at ")
    .split(/;|,?\s*\bthen\b/)[0]
    .replace(/\(([^)]*)\)/g, "$1")
    .replace(/\s+per\s+100\b/g, "/100")
    .replace(/\bones\s+/g, "")
    .replace(/\s+or\s+slower\b/g, "+")
    .replace(/\balternating\s*[—–-]\s*/g, "alt: ")
    .split(/\s[—–]\s/)[0]
    .split(/,\s*/)
    .filter((part) => !/\b(rest|between)\b/.test(part))
    .join(", ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.:—–-]+|[\s,.:—–-]+$/g, "");
  if (!/^(on|at|alt:)\s/.test(text) || !/\d/.test(text)) return "";
  return text.length > PACE_MAX ? `${text.slice(0, PACE_MAX - 1).trimEnd()}…` : text;
}

/**
 * Parse a plan note into ordered blocks: {kind, reps, yards, stroke} or {kind: "rest", seconds}.
 * Ignores post-session "Result, <date>:" narrative, parenthetical asides, and the drill
 * names that follow a "Drill N as R × D" breakdown.
 */
export function parseSwimNote(note) {
  // Keep parentheticals that hold a pace such as "(1:48–1:52)"; drop other asides.
  const blocks = [];
  for (let segment of note.split(/\bResults?,/)[0].split(/\s·\s/)) {
  const pyramid = segment.match(PYRAMID);
  if (pyramid) {
    const pace = paceNote(pyramid[2].replace(/\([^)]*\brest\b[^)]*\)/g, ""));
    const restMatch = pyramid[2].match(/(\d+)\s*s\s+rest/);
    const rest = restMatch ? int(restMatch[1]) : PYRAMID_REST_S;
    pyramid[1].split("-").map(int).forEach((yards, i) => {
      if (i) blocks.push({ kind: "rest", seconds: rest });
      blocks.push({ kind: "swim", reps: 1, yards, stroke: STROKE.free, pace });
    });
    segment = segment.replace(pyramid[0], "");
  }
  const plan = segment.replace(/\((?!\s*\d+\s*[×x])(?![^)]*\d:\d\d)[^)]*\)/g, "");
  for (const sentence of plan.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
    const matches = [...sentence.matchAll(TOKEN)];
    for (const [i, m] of matches.entries()) {
      const [, wu, cd, dTotal, dReps, dDist, dOnly, pull, rN, rReps, rDist, pN, pReps, pDist, reps, dist, mod, cont, contBreast, restN, restUnit, wu2, cd2, pull2, easy, easyMin] = m;
      const pace = paceNote(sentence.slice(m.index + m[0].length, matches[i + 1]?.index ?? sentence.length));
      if (wu2) {
        // "WU 600 incl. 4 × 50 build": the rest of the segment describes the warm-up.
        blocks.push({ kind: "warmup", reps: 1, yards: int(wu2), stroke: STROKE.free });
        break;
      } else if (cd2) return [...blocks, { kind: "cooldown", reps: 1, yards: int(cd2), stroke: 0 }];
      else if (pull2) blocks.push({ kind: "pull", reps: 1, yards: int(pull2), stroke: STROKE.free, pace });
      else if (easy) blocks.push({ kind: "continuous", reps: 1, yards: int(easy), stroke: STROKE.free, pace });
      else if (easyMin) blocks.push({ kind: "continuous", reps: 1, yards: int(easyMin) * EASY_YD_PER_MIN, stroke: STROKE.free, pace: `easy/kick ~${int(easyMin)} min` });
      else if (wu) blocks.push({ kind: "warmup", reps: 1, yards: int(wu), stroke: STROKE.free });
      // Anything after the cool-down is commentary ("drop the 6 × 100 if tired").
      else if (cd) return [...blocks, { kind: "cooldown", reps: 1, yards: int(cd), stroke: 0 }];
      else if (pull) blocks.push({ kind: "pull", reps: 1, yards: int(pull), stroke: STROKE.free });
      else if (dTotal || dOnly) {
        blocks.push(dTotal
          ? { kind: "drill", reps: int(dReps), yards: int(dDist), stroke: STROKE.drill }
          : { kind: "drill", reps: 1, yards: int(dOnly), stroke: STROKE.drill });
        break;
      } else if (rN || pN) {
        const rounds = int(rN ?? pN);
        const restMatch = sentence.match(ROUND_REST);
        const rest = restMatch ? seconds(restMatch[1], restMatch[2]) : DEFAULT_ROUND_REST_S;
        for (let r = 0; r < rounds; r++) {
          if (r) blocks.push({ kind: "rest", seconds: rest });
          blocks.push({ kind: "repeat", reps: int(rReps ?? pReps), yards: int(rDist ?? pDist), stroke: STROKE.free, pace });
        }
      } else if (reps && isPoolDistance(int(dist))) {
        const tag = mod?.trim().toLowerCase();
        const stroke = tag === "breaststroke" ? STROKE.breaststroke : tag && tag !== "pull" ? STROKE.drill : STROKE.free;
        blocks.push({ kind: "repeat", reps: int(reps), yards: int(dist), stroke, pace, ...(tag === "pull" || tag === "kick" ? { label: tag } : {}) });
      } else if (cont) {
        blocks.push({ kind: "continuous", reps: 1, yards: int(cont), stroke: contBreast ? STROKE.breaststroke : STROKE.free, pace });
      } else if (restN) {
        blocks.push({ kind: "rest", seconds: seconds(restN, restUnit) });
      }
    }
  }
  }
  return blocks;
}

export const totalYards = (blocks) => blocks.reduce((sum, b) => sum + (b.kind === "rest" ? 0 : b.reps * b.yards), 0);

const STROKE_LABEL = { [STROKE.breaststroke]: " breaststroke", [STROKE.drill]: " drill" };
const describe = (b) => {
  if (b.kind === "rest") return b.seconds >= 60 ? `${b.seconds / 60} min rest` : `${b.seconds}s rest`;
  const what = b.kind === "warmup" ? " warm-up" : b.kind === "cooldown" ? " cool-down" : b.label ? ` ${b.label}` : STROKE_LABEL[b.stroke] ?? "";
  const set = b.reps > 1 ? `${b.reps}×${b.yards}y${what}` : `${b.yards}y${b.kind === "continuous" ? " continuous" : b.kind === "pull" ? " pull" : ""}${what}`;
  return b.pace ? `${set} ${b.pace}` : set;
};

/** Unstructured notes ("About 1,000 yd total, all easy") become one easy swim of the planned yardage. */
export function sessionBlocks(session) {
  const blocks = parseSwimNote(session.note);
  return blocks.length ? withCooldownRest(blocks) : [{ kind: "continuous", reps: 1, yards: session.yards, stroke: STROKE.free }];
}

/** A timed rest between the last main-set block and the cool-down, unless the note already has one. */
function withCooldownRest(blocks) {
  const out = [];
  blocks.forEach((b, i) => {
    const prev = blocks[i - 1];
    if (b.kind === "cooldown" && prev && prev.kind !== "rest") out.push({ kind: "rest", seconds: REST_BEFORE_COOLDOWN_S });
    out.push(b);
  });
  return out;
}

// ── COROS payload ────────────────────────────────────────────────────────────
const stepBase = {
  access: 0, defaultOrder: 0, equipment: [1], hrType: 0, intensityCustom: 0, intensityDisplayUnit: 0,
  intensityMultiplier: 0, intensityPercent: 0, intensityPercentExtend: 0, intensityValueExtend: 0,
  isDefaultAdd: 0, isGroup: false, isIntensityPercent: false, packageTime: 0, part: [0], restType: 3,
  restValue: 0, sets: 1, sourceId: "0", sourceUrl: "", sportType: 3, status: 1, subType: 0, userId: 0,
  videoInfos: [], videoUrl: "",
};

const STEP = {
  warmup: { exerciseType: 1, name: "T1120", originId: "425895398452936705", overview: "sid_poolswim_warm_up_dist" },
  swim: { exerciseType: 2, name: "T5000", originId: "426109589008859136", overview: "sid_poolswim_dist_default" },
  cooldown: { exerciseType: 3, name: "T1122", originId: "425895456971866112", overview: "sid_poolswim_cool_down_dist" },
  rest: { exerciseType: 4, name: "T1123", originId: "425895398452936705", overview: "sid_poolswim_cool_down_dist", animationId: 0, gradeSystem: 0, onsightGradeOffset: 0 },
};

const distanceStep = (type, yards, stroke) => ({
  ...stepBase, ...STEP[type],
  intensityType: stroke ? 5 : 0, intensityValue: stroke,
  targetDisplayUnit: 4, targetType: 5, targetValue: Math.round(yards * CM_PER_YARD),
});

// targetType 2 = timed rest in seconds; targetType 1 with 0 = rest until the lap button.
const restStep = (seconds) => ({
  ...stepBase, ...STEP.rest, intensityType: 0, intensityValue: 0,
  targetDisplayUnit: 0, targetType: seconds ? 2 : 1, targetValue: seconds ?? 0,
});

export function buildExercises(blocks) {
  const top = [];
  blocks.forEach((b, i) => {
    if (b.kind === "rest") {
      top.push({ step: restStep(b.seconds) });
      return;
    }
    if (b.reps > 1) {
      top.push({ group: b });
      return;
    }
    const type = b.kind === "warmup" ? "warmup" : b.kind === "cooldown" ? "cooldown" : "swim";
    top.push({ step: distanceStep(type, b.yards, b.stroke) });
    const next = blocks[i + 1];
    if (type !== "cooldown" && next && next.kind !== "cooldown" && next.kind !== "rest") {
      top.push({ step: restStep(REST_AFTER_STRAIGHT_SWIM_S) });
    }
  });

  const exercises = [];
  let id = 1;
  top.forEach((item, k) => {
    const sortNo = (k + 1) * SORT_STEP;
    if (item.step) {
      exercises.push({ ...item.step, id: String(id++), groupId: "0", sortNo });
      return;
    }
    const groupId = String(id++);
    exercises.push({
      access: 0, defaultOrder: 0, exerciseType: 0, groupId: "0", id: groupId, intensityCustom: 0,
      intensityMultiplier: 0, intensityType: 0, intensityValue: 0, intensityValueExtend: 0, isDefaultAdd: 0,
      isGroup: true, isIntensityPercent: false, name: "Training", originId: "0", overview: "",
      restType: 0, restValue: GROUP_REST_S, sets: item.group.reps, sortNo, sourceId: "0", sourceUrl: "",
      sportType: 3, status: 1, subType: 0, targetType: 5,
      targetValue: Math.round(item.group.yards * CM_PER_YARD), userId: 0, videoInfos: [], videoUrl: "",
    });
    [distanceStep("swim", item.group.yards, item.group.stroke), restStep(null)].forEach((child, c) => {
      exercises.push({ ...child, id: String(id++), groupId, sortNo: sortNo + (c + 1) * CHILD_SORT_STEP });
    });
  });
  return exercises;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function workoutName(dateKey, title) {
  const [, m, d] = dateKey.split("-").map(Number);
  const short = title.replace(/^swim\s*[—–-]\s*/i, "");
  const name = `${MONTHS[m - 1]} ${d} - ${short.charAt(0).toUpperCase()}${short.slice(1)}`;
  return name.length > NAME_MAX ? `${name.slice(0, NAME_MAX - 1).trimEnd()}…` : name;
}

export function buildProgram(dateKey, session, blocks) {
  const setList = blocks.map(describe).join("\n");
  // Short on purpose: this is the text shown on the watch. The full note stays in the plan.
  const overview = `${setList}\nTotal: ${totalYards(blocks).toLocaleString("en-US")}y`;
  return {
    access: 1, authorId: "0", deleted: 0, distance: 0, distanceDisplayUnit: 4, duration: 0, elevGain: 0,
    essence: 0, estimatedType: 6, estimatedValue: 0, gradeSystemVersion: 0, hybridTotalSets: 0, id: "0",
    isTargetTypeConsistent: 0, name: workoutName(dateKey, session.title),
    officalConfig: { difficultyList: [], isOffical: 0, targetList: [] }, originEssence: 0,
    overview: overview.length > OVERVIEW_MAX ? `${overview.slice(0, OVERVIEW_MAX - 1)}…` : overview,
    pbVersion: 9, pitch: 0, planIdIndex: 0, poolLength: 2286, poolLengthId: 3, poolLengthUnit: 4,
    referExercise: { hrType: 0, intensityType: 0, valueType: 1 }, sex: 0, simple: false,
    sourceId: "425868113867882497",
    sourceUrl: "https://s3.coros.com/source/source_default/0/e3611f19b15648338b0f229b2b1b1015.jpg",
    sportType: 3, star: 0, status: 1, subType: 65535, targetType: 0, targetValue: 0, trainingLoad: 0,
    type: 0, unit: 1, userId: "0", version: 0, videoCoverUrl: "", videoUrl: "",
    exercises: buildExercises(blocks),
  };
}

// ── Console snippet ──────────────────────────────────────────────────────────
// With `sync`, the snippet first removes scheduled pool swims in the range that plan.js no
// longer has (matched by day + workout name). Past days and non-swim items are never touched.
function snippet(jobs, logName, sync = null) {
  return `(async () => {
  const jobs = ${JSON.stringify(jobs)};
  const sync = ${JSON.stringify(sync)};
  const ck = Object.fromEntries(document.cookie.split(";").map(c => { const i = c.indexOf("="); return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1))]; }));
  const headers = { "Content-Type": "application/json", accesstoken: ck["CPL-coros-token"] };
  const post = async (p, b) => (await fetch("https://teamapi.coros.com" + p, { method: "POST", headers, body: JSON.stringify(b) })).json();
  const get = async (p) => (await fetch("https://teamapi.coros.com" + p, { headers })).json();
  const log = [];
  if (sync) {
    const d = new Date(), today = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    const sched = await get("/training/schedule/query?startDate=" + sync.from + "&endDate=" + sync.to + "&supportRestExercise=1");
    if (sched.result !== "0000") { console.error("Schedule query failed", sched); return; }
    const programs = new Map((sched.data.programs || []).map(p => [String(p.idInPlan), p]));
    const wanted = new Set(sync.wanted);
    for (const e of sched.data.entities || []) {
      const p = programs.get(String(e.idInPlan));
      const day = Number(e.happenDay);
      if (!p || p.sportType !== 3 || day < today || wanted.has(day + "|" + p.name)) continue;
      const res = await post("/training/schedule/update", { versionObjects: [{ id: e.idInPlan, labelId: e.labelId, planProgramId: e.planProgramId, planId: e.planId, status: 3 }], pbVersion: 2 });
      log.push({ date: String(day), name: p.name, status: res.result === "0000" ? "unscheduled" : "unschedule-failed", ...(res.result === "0000" ? {} : { response: res }) });
    }
  }
  const lib = await post("/training/program/query", { name: "", supportRestExercise: 1, startNo: 0, limitSize: 200, sportType: 3 });
  const existing = new Map(Object.values(lib.data || {}).map(p => [p.name, p.id]));
  for (const { date, payload } of jobs) {
    const entry = { date, name: payload.name };
    if (existing.has(payload.name)) { entry.status = "exists"; entry.id = existing.get(payload.name); log.push(entry); continue; }
    const calc = await post("/training/program/calculate", payload);
    if (calc.result !== "0000") { entry.status = "calculate-failed"; entry.response = calc; log.push(entry); continue; }
    for (const [k, v] of Object.entries(calc.data || {})) if (v === null || typeof v !== "object") payload[k] = v;
    if (calc.data?.exerciseBarChart) payload.exerciseBarChart = calc.data.exerciseBarChart;
    payload.distance = String(payload.distance ?? 0); payload.pitch = 0;
    const add = await post("/training/program/add", payload);
    entry.status = add.result === "0000" ? "created" : "add-failed";
    entry.id = add.data; if (add.result !== "0000") entry.response = add;
    log.push(entry);
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(log, null, 2)], { type: "application/json" }));
  a.download = ${JSON.stringify(logName)}; a.click();
  console.table(log.map(({ date, name, status }) => ({ date, name, status })));
})();
`;
}

// ── CLI ──────────────────────────────────────────────────────────────────────
const VICTORIA_START = victoriaPlan.startKey;
const victoriaSwims = victoriaPlan.sessions
  .filter((s) => s.category === "swim" && !/^OWS\b/.test(s.title))
  .map((s) => ({
    date: s.dateKey,
    session: {
      title: s.title,
      note: s.details,
      yards: s.parts.filter((p) => p.cat === "swim").reduce((sum, p) => sum + p.yards, 0),
    },
  }));

function swimSessions(from, to) {
  const fall = Object.keys(plannedSessionsByDate)
    .filter((d) => d >= from && d <= to && d < VICTORIA_START)
    .sort()
    .flatMap((date) => plannedSessionsByDate[date].filter((s) => s.categories?.includes("swim")).map((session) => ({ date, session })));
  return [...fall, ...victoriaSwims.filter(({ date }) => date >= from && date <= to)];
}

function copyToClipboard(text) {
  const cmd = process.platform === "win32"
    ? ["powershell", ["-NoProfile", "-Command", "$input | Out-String | Set-Clipboard"]]
    : process.platform === "darwin" ? ["pbcopy", []] : ["xclip", ["-selection", "clipboard"]];
  return spawnSync(cmd[0], cmd[1], { input: text }).status === 0;
}

function main(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith("--")));
  const dates = argv.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));

  if (flags.has("--check")) {
    let bad = 0;
    for (const { date, session } of swimSessions("0000", "9999")) {
      const blocks = sessionBlocks(session);
      const parsed = totalYards(blocks);
      if (parsed !== session.yards) {
        bad++;
        console.log(`✗ ${date} ${session.title}: parsed ${parsed} of ${session.yards} yd — ${blocks.map(describe).join(", ")}`);
      }
    }
    console.log(bad ? `\n${bad} swim session(s) would need --force or a clearer note.` : "Every swim session parses to its planned yardage.");
    process.exit(bad ? 1 : 0);
  }

  if (!dates.length) {
    console.error("Usage: node scripts/coros-swim.mjs <YYYY-MM-DD> [<YYYY-MM-DD>] [--sync] [--copy] [--force] | --check");
    process.exit(2);
  }
  const [from, to = from] = dates;
  const sessions = swimSessions(from, to);
  const jobs = [];
  for (const { date, session } of sessions) {
    const blocks = sessionBlocks(session);
    const parsed = totalYards(blocks);
    const ok = parsed === session.yards;
    console.log(`\n${ok ? "✓" : "✗"} ${date}  ${session.title}  (${parsed} / ${session.yards} yd)`);
    blocks.forEach((b) => console.log(`    ${describe(b)}`));
    if (!ok && !flags.has("--force")) {
      console.log("    Skipped: parsed yardage does not match the plan. Fix the note or pass --force.");
      continue;
    }
    jobs.push({ date, payload: buildProgram(date, session, blocks) });
  }
  const sync = flags.has("--sync");
  if (!jobs.length && !sync) {
    console.error("\nNo swim workouts to create in that range.");
    process.exit(1);
  }

  const outDir = join(tmpdir(), "abid-workouts");
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, `coros-swim-${from}${to !== from ? `_${to}` : ""}.js`);
  const ymd = (d) => d.replaceAll("-", "");
  // Every planned swim in the range counts as wanted, even one skipped above for a yardage mismatch.
  const wanted = sessions.map(({ date, session }) => `${ymd(date)}|${workoutName(date, session.title)}`);
  const text = snippet(jobs, `coros-swim-log-${from}${to !== from ? `_${to}` : ""}.json`, sync ? { from: ymd(from), to: ymd(to), wanted } : null);
  writeFileSync(outFile, text);
  console.log(`\nSnippet for ${jobs.length} workout(s)${sync ? `, removing scheduled swims ${from}…${to} that are not in the plan` : ""}: ${outFile}`);
  if (flags.has("--copy")) console.log(copyToClipboard(text) ? "Copied to clipboard." : "Clipboard copy failed — open the file instead.");
  console.log("Paste it into the DevTools console of a logged-in https://t.coros.com tab.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
