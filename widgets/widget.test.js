import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { buildWidget } from "../scripts/build-widget.mjs";
import { generateVictoriaPlan } from "../scripts/build-victoria-plan.mjs";
import { makeWidgetPlan } from "../scripts/widget-plan.mjs";
import { activityLog, dailyMetrics, healthSummary, mergeCalories, mergeHealth, trainingSummary, weekboardSummary } from "./model.js";
import { applyEdits, checkPlan, scheduleEdits, site } from "./schedule.js";

const { data } = await generateVictoriaPlan({ write: false });
const plan = checkPlan(JSON.parse(JSON.stringify(makeWidgetPlan(data))));
const today = "2027-04-15";

function workout(id, name, day, hour, distance, duration = 1800) {
  return {
    id: String(id), name, source: { name: "COROS", identifier: "com.coros.coros" },
    start: `2027-04-${day} ${hour}:00:00 -0700`, distance, duration,
  };
}

test("actuals, weekly targets and tonight's markers are three different quantities", () => {
  const activities = [
    ["12", "Swimming", { qty: 2400 * 0.9144, units: "m" }], ["12", "Traditional Strength Training"],
    ["13", "Indoor Cycling", null, 5400], ["13", "Running", { qty: 2, units: "mi" }],
    ["14", "Swimming", { qty: 2500, units: "yd" }], ["14", "Functional Strength Training"],
    ["15", "Swimming", { qty: 3400, units: "yd" }], ["11", "Running", { qty: 5, units: "km" }],
    ["16", "Cycling", null, 3600],
  ].map(([day, name, distance, duration], i) => workout(i, name, day, `0${i}`, distance, duration));
  const log = activityLog([...activities, activities[0]].reverse(), today);
  const view = trainingSummary(plan, today, log);
  assert.deepEqual(view.rows.map((r) => [Math.round(r.actual), r.planned, r.target]), [
    [8300, 6400, 9800], [90, 150, 390], [2, 2, 9.5], [2, 2, 2],
  ]);
  assert.equal(view.scene, "bike");
  assert.equal(view.detail, "60 min · Zone 2 · 104–140 W");
  assert.match(view.tomorrow, /6 mi run.*3,400 yd swim/);
  assert.match(view.progress, /^7 of 8/);
  assert.match(view.bricks, /^1 of 2/);
  assert.equal(trainingSummary(plan, today, [...log, { date: today, sport: "bike", amount: 65 }]).scene, "rest");

  const board = weekboardSummary(plan, today, log);
  assert.deepEqual([board.complete, board.due, board.duration, board.next], [7, 8, "13h 16m", "Easy ride"]);
  assert.equal(board.caption, "incl. optional");
  assert.equal(board.days.length, 7);
  assert.deepEqual(board.days.filter((d) => d.today).map((d) => d.date), [today]);
  assert.deepEqual(board.days[3].cells.map((c) => [c.value, c.done]), [["1,500 yd opt.", true], ["60 min", false]]);
  assert.equal(board.days[4].cells[1].value, "3,400 yd");
  assert.equal(board.days[5].cells[0].value, "Rest / optional hike or ski");
  assert.match(board.days[6].cells[1].value, /brick/);
});

test("Weekboard follows moved, skipped and stacked sessions without reusing a completion", () => {
  const [swim, ride] = plan.days[today].sessions;
  const date = "2027-04-14";
  const edited = applyEdits(plan, {}, { [swim.id]: { date }, [ride.id]: { skipped: true } });
  const board = weekboardSummary(edited, today, [{ date, sport: "swim", amount: 2650 }]);
  assert.equal(board.duration, "12h 16m");
  assert.deepEqual(board.days[2].cells.map((c) => [c.sport, c.done]), [
    ["swim", true], ["strength", false], ["swim", false],
  ]);
  assert.equal(board.days[3].cells[0].value, "Rest day");
  assert.equal(board.next, "Rest day");
  assert.deepEqual([board.complete, board.due], [1, 7]);
});

test("Weekboard distinguishes partial weeks, missing imports and untimed races", () => {
  const partial = { ...plan, days: { ...plan.days } };
  delete partial.days[today];
  const board = weekboardSummary(partial, today, null);
  assert.equal(board.complete, null);
  assert.equal(board.caption, "partial week");
  assert.equal(board.days[3].cells[0].value, "No plan");
  assert.equal(board.days[4].cells[0].value, "6 mi");
  assert.equal(weekboardSummary(plan, "2027-05-31", null), null);
  const race = weekboardSummary(plan, plan.race, null);
  assert.equal(race.caption, "+ race day");
  assert.equal(race.duration, "2h 49m");
  assert.equal(race.days[3].cells[0].value, "Rest day");
  assert.deepEqual(race.days[4].cells.map((c) => c.sport), ["travel", "run"]);
  assert.equal(weekboardSummary(plan, "2027-05-28", [{ date: "2027-05-28", sport: "run" }]).next, "All done today");
});

test("a run before a ride is not a completed brick; generic workouts are not lifts", () => {
  const log = activityLog([
    workout(1, "Running", "13", "08", { qty: 2.2, units: "km" }),
    workout(2, "Cycling", "13", "09", null, 6000),
    workout(3, "Workout", "13", "11"),
  ], today);
  const view = trainingSummary(plan, "2027-04-13", log);
  assert.equal(view.title, "Brick run");
  assert.equal(weekboardSummary(plan, "2027-04-13", log).days[1].cells[1].done, false);
  assert.match(view.bricks, /^0 of 2/);
  assert.equal(view.rows[3].actual, 0);
});

test("COROS Other matches only stairs on their scheduled day and adds no goal volume", () => {
  const date = "2026-12-28";
  const other = { ...workout(1, "Other", "15", "10"), start: `${date} 10:00:00 -0800` };
  const log = activityLog([other, { ...other, id: "2", source: "Strava" }], date);
  assert.equal(log.length, 1);
  const board = weekboardSummary(plan, date, log);
  assert.deepEqual(board.days[0].cells.map((s) => [s.value, s.done]), [["Full A", false], ["Stairs · 30m", true]]);
  assert.deepEqual([board.complete, board.due], [1, 2]);
  assert.deepEqual(trainingSummary(plan, date, log).rows.map((r) => r.actual), [0, 0, 0, 0]);

  const stairs = plan.days[date].sessions[1];
  const moved = applyEdits(plan, { [stairs.id]: { date: "2026-12-29" } }, {});
  const tomorrow = weekboardSummary(moved, "2026-12-29", log);
  assert.equal(tomorrow.complete, 0);
  const skiDay = "2027-01-02";
  const skiLog = activityLog([{ ...other, start: `${skiDay} 10:00:00 -0800` }], skiDay);
  assert.equal(weekboardSummary(plan, skiDay, skiLog).days[5].cells[0].done, false);
});

test("COROS source, local midnight, missing distances and invalid exports", () => {
  const a = workout(1, "Running", "14", "23", { qty: 1.609344, units: "km" });
  const other = [
    { ...a, id: "2", source: { name: "Strava" } },
    { ...a, id: "3", source: { name: "COROS", identifier: "another.app" } },
    { ...a, id: "4", source: null, heartRateData: [{ source: "COROS" }] },
    workout(5, "Cycling", "08", "09"),
  ];
  assert.throws(() => activityLog(other, today), /No supported COROS/);
  const log = activityLog([...other, a, { ...a, source: "COROS" }], today);
  assert.equal(log.length, 1);
  assert.equal(log[0].date, "2027-04-14");
  assert.equal(log[0].amount, 1);
  const missing = activityLog([{ ...a, distance: null }], today);
  assert.equal(trainingSummary(plan, today, missing).rows[2].actual, null);
  assert.throws(() => activityLog([{ ...a, start: "2027-02-30 12:00:00 -0700" }], today), /start/);
  assert.throws(() => activityLog([{ ...a, distance: { qty: 5, units: "laps" } }], today), /distance/);
});

test("synced changes shift targets and previews, never import website completions or notes", () => {
  const move = (fields) => ({ mapValue: { fields } });
  const [swim, ride] = plan.days[today].sessions;
  const edits = scheduleEdits({ fields: { sessions: move({
    [swim.id]: move({ dateKey: { stringValue: "2027-04-19" }, note: { stringValue: "private" } }),
    [ride.id]: move({ status: { stringValue: "done" } }),
    [plan.days["2027-04-16"].sessions[0].id]: move({ status: { stringValue: "skipped" } }),
  }) } }, "sessions");
  assert.deepEqual(Object.keys(edits).sort(), [swim.id, "2027-04-16-run"].sort());
  const edited = applyEdits(plan, {}, edits);
  const view = trainingSummary(edited, today, []);
  assert.equal(view.scene, "bike");
  assert.equal(view.rows[0].target, 8300);
  assert.doesNotMatch(view.tomorrow, /run/);
  assert.equal(edited.days["2027-04-19"].sessions[0].id, swim.id);
  const empty = applyEdits(plan, {}, { [swim.id]: { skipped: true }, [ride.id]: { skipped: true } });
  assert.equal(trainingSummary(empty, today, []).title, "Rest day");
  assert.equal(trainingSummary(plan, today, []).scene, "swim");
});

test("fall reschedules use the website's derived IDs and move window", () => {
  const edits = scheduleEdits({ fields: { data: { mapValue: { fields: {
    "w14-2026-12-26-1": { stringValue: "2026-12-27" },
    "w14-2026-12-26-2": { stringValue: "2026-12-30" },
  } } } } }, "data");
  const view = trainingSummary(applyEdits(plan, edits, {}), "2026-12-26", null);
  assert.equal(view.scene, "mobility");
  assert.match(view.tomorrow, /2,800 yd swim/);
});

test("the fall bridge week runs to Sun Jan 3, week one starts Jan 4 and missing data is not zero", () => {
  const bridge = trainingSummary(plan, "2027-01-03", []);
  assert.equal(bridge.scene, "mobility");
  assert.deepEqual(bridge.rows.map((r) => r.target), [6400, 90, 0, 2]);
  assert.match(bridge.tomorrow, /yd swim/);
  const ramp = trainingSummary(plan, "2027-01-04", null);
  assert.deepEqual(ramp.rows.map((r) => r.target), [8300, 225, 1.5, 2]);
  assert.ok(ramp.rows.every((r) => r.actual === null));
  assert.equal(trainingSummary(plan, "2027-01-09", []).scene, "rest");
  assert.equal(trainingSummary(plan, "2027-05-30", []).scene, "race");
  assert.equal(trainingSummary(plan, "2027-05-31", []), null);
});

test("a Shortcut updates today's values without double-counting, filling gaps or losing sleep", () => {
  const previous = mergeHealth({}, { "2027-04-08": 100, "2027-04-09": 0, "2027-04-14": 600 }, today);
  const partial = mergeHealth(previous, JSON.stringify([{ date: today, activeCalories: 800, sleepMinutes: 447 }]), today);
  const history = mergeHealth(partial, 1200, today);
  const view = healthSummary(history, today);
  assert.equal(view.sleepMinutes, 447);
  assert.equal(view.average, 600);
  assert.deepEqual(view.days.map((d) => d.calories), [0, undefined, undefined, undefined, undefined, 600, 1200]);
  assert.equal(healthSummary(history, "2027-04-16").calories, undefined);
  assert.throws(() => mergeHealth(history, { calories: -1 }, today), /Invalid calories/);
  assert.throws(() => mergeHealth(history, { date: "2027-02-30", kcal: 7 }, today), /local date/);
  assert.throws(() => mergeHealth(history, { other: 123 }, today), /No recent/);
});

test("cals.txt uses its modification date, preserves gaps, zero and other Health metrics", () => {
  const history = mergeCalories({ "2027-04-14": { sleepMinutes: 420 } }, "1,010\r\n\r\n0\r\n425\n", "2027-04-14");
  const view = healthSummary(history, today);
  assert.deepEqual(view.days.map((day) => day.calories), [undefined, undefined, 425, 0, undefined, 1010, undefined]);
  assert.equal(view.sleepDebtMinutes, 60);
  assert.equal(view.sleepNights, 1);
  assert.equal(view.count, 3);
  assert.throws(() => mergeCalories({}, "200\n-20", today), /Invalid/);
});

test("sleep debt rolls by wake date, never credits extra sleep or charges missing nights", () => {
  const history = mergeHealth({}, {
    "2027-04-09": { sleepMinutes: 390 },
    "2027-04-10": { sleepMinutes: 570 },
    "2027-04-14": { calories: 400 },
    [today]: { sleepMinutes: 450 },
  }, today);
  const view = healthSummary(history, today);
  assert.equal(view.sleepNights, 3);
  assert.equal(view.sleepDebtMinutes, 120);
  assert.equal(healthSummary(history, "2027-04-16").sleepDebtMinutes, 30);
  const corrected = mergeHealth(history, { sleepMinutes: 480 }, today);
  assert.equal(healthSummary(corrected, "2027-04-16").sleepDebtMinutes, 0);
  assert.equal(healthSummary(corrected, "2027-04-22").sleepDebtMinutes, null);
});

const metrics = [
  { name: "sleep_analysis", units: "hr", data: [{
    date: "2027-04-14 00:00:00 -0700", sleepStart: "2027-04-14 22:30:00 -0700",
    sleepEnd: "2027-04-15 07:00:00 -0700", totalSleep: 7.5, asleep: 0.5, core: 4, deep: 1, rem: 2, inBed: 8.5,
  }] },
  { name: "resting_heart_rate", units: "count/min", data: [{ date: today, qty: 53 }] },
  { name: "heart_rate_variability", units: "ms", data: [
    { date: "2027-04-15 23:23:00 -0700", qty: 62.4, source: "private" },
    { date: "2027-04-15 06:00:00 -0700", qty: 59 },
  ] },
];

test("Health Auto Export backfills sleep once per wake date and only today's resting HR", () => {
  const noise = [
    { name: "heart_rate", data: [{ date: today, Avg: 80 }] },
    { name: "recovery_hrv", data: [{ date: today, qty: 84 }] },
    { name: "resting_heart_rate", data: [{ date: "2027-04-14", qty: 49 }] },
    { name: "sleep_analysis", data: [
      { date: "2027-04-08", totalSleep: 6 }, { date: "2027-04-16", totalSleep: 6 },
      { date: "2027-04-13", totalSleep: 0 },
    ] },
  ];
  const sleep = { name: "sleep_analysis", data: [
    { date: "2027-04-09", totalSleep: 7.25 },
    { sleepEnd: "2027-04-15 06:00:00 -0700", totalSleep: 6 },
  ] };
  assert.deepEqual(dailyMetrics([...metrics, sleep, ...noise], today), {
    "2027-04-09": { sleepMinutes: 435 }, [today]: { sleepMinutes: 450, restingHR: 53 },
  });
  assert.deepEqual(dailyMetrics(noise, today), {});
  assert.deepEqual(dailyMetrics(metrics, "2027-04-16"), { [today]: { sleepMinutes: 450 } });
  assert.throws(() => dailyMetrics([{ ...metrics[0], data: [{ value: "In Bed", qty: 8 }] }], today), /Summarize Data/);
  assert.throws(() => dailyMetrics([{ ...metrics[0], units: "s" }], today), /units/);
});

test("the pasteable script imports locally, loads the website and survives failed refreshes", async () => {
  const { script } = JSON.parse(JSON.stringify(await buildWidget()));
  assert.doesNotMatch(script, /activities\.json|WIDGET_PLAN|2027-04-15-swim|plan-source\.md/);
  const files = new Map();
  const storage = {
    libraryDirectory: () => "local", documentsDirectory: () => "docs",
    joinPath: (dir, name) => `${dir}/${name}`, fileExists: (path) => files.has(path),
    readString: (path) => files.get(path), writeString: (path, text) => files.set(path, text),
  };
  const requests = [];
  let online = true;
  let rendered, result;
  let currentDay = today;
  const text = [];
  const noop = () => {};
  class Shape {
    addRoundedRect() {} addLines() {} closeSubpath() {} setPadding() {}
  }
  const cloud = {
    ...storage, fileExists: (path) => path === "docs/cals.txt",
    downloadFileFromiCloud: noop, modificationDate: () => new Date(`${today}T09:00:00`),
    readString: () => "532\n617\n", writeString: () => assert.fail("Unexpected iCloud write"),
  };
  const context = {
    Date: class extends Date { constructor(...args) { super(...(args.length ? args : [`${currentDay}T12:00:00`])); } },
    FileManager: { local: () => storage, iCloud: () => cloud },
    Request: class {
      constructor(url) { this.url = url; requests.push(this); }
      loadString() {
        this.response = { statusCode: 200 };
        if (this.url === `${site}widget-plan.json`) return online ? JSON.stringify(plan) : "{}";
        if (!online) throw new Error("offline");
        if (this.url.endsWith("mask.fieldPaths=data")) return JSON.stringify({ fields: { data: { mapValue: {} } } });
        return JSON.stringify({ fields: { sessions: { mapValue: { fields: {
          "2027-04-15-swim": { mapValue: { fields: { status: { stringValue: "skipped" } } } },
        } } } } });
      }
    },
    ListWidget: Shape, Color: Shape, Rect: Shape, Size: Shape, Path: Shape, Point: Shape,
    DrawContext: class {
      constructor() { return new Proxy(this, { get: (_, key) => key === "drawTextInRect" ? (s) => text.push(s) : noop }); }
    },
    Font: { boldSystemFont: noop, mediumSystemFont: noop },
    Script: { setShortcutOutput: (s) => { result = s; }, setWidget: (w) => { rendered = w; }, complete: noop },
    console: { warn: noop },
  };
  const run = (shortcutParameter, widgetFamily = "large", widgetParameter) => runInNewContext(`(async () => {${script}\n})()`, {
    ...context, args: { shortcutParameter, widgetParameter }, config: { runsInWidget: !shortcutParameter, widgetFamily },
  });
  await run({ restingHR: 54 });
  await run(null, "medium");
  assert.ok(text.includes("532") && text.includes("617") && text.includes("54 bpm"));
  assert.equal(requests.length, 0);
  online = false;
  await run();
  assert.ok(text.includes("Plan unavailable"));
  text.length = 0;
  await run(null, "extraLargePortrait");
  assert.ok(text.includes("Plan unavailable") && text.includes("532") && text.includes("54 bpm"));
  requests.length = 0;
  online = true;
  const ride = { ...workout(1, "Cycling", "15", "08"), route: [{ lat: 1 }], note: "private" };
  await run(JSON.stringify({ data: { workouts: [ride, ride] } }));
  const saved = files.get("local/Victoria-coros.json");
  assert.doesNotMatch(saved, /route|private|identifier/);
  assert.equal(JSON.parse(saved).log.length, 1);
  await assert.rejects(run({ workouts: [{ ...ride, source: "Strava" }] }), /No supported COROS/);
  await run(JSON.stringify({ data: { workouts: [], metrics: metrics.slice(0, 2) } }));
  assert.match(result, /Sleep debt: 30 min \(1\/7 nights\)/);
  assert.doesNotMatch(result, /Missing|HRV/);
  const health = files.get("docs/Victoria-health.json");
  assert.deepEqual(JSON.parse(health), { [today]: { sleepMinutes: 450, restingHR: 53 } });
  await run({ metrics: [metrics[0]] });
  assert.match(result, /Missing.*Resting HR\./);
  assert.equal(files.get("docs/Victoria-health.json"), health);
  text.length = 0;
  await run(null, "medium");
  assert.ok(["532", "7h 30m", "53 bpm", "Sleep debt · 1/7", "30 min"].every((label) => text.includes(label)));
  const week = { name: "sleep_analysis", units: "hr", data: [
    ...[8, 7, 9, 7.25, 8, 8].map((totalSleep, i) => ({ date: `2027-04-${String(i + 9).padStart(2, "0")}`, totalSleep })),
    ...metrics[0].data,
  ] };
  await run({ metrics: [week, ...metrics.slice(1)] });
  assert.match(result, /Sleep debt: 2h 15m \(7\/7 nights\)/);
  text.length = 0;
  await run(null, "medium");
  assert.ok(["532", "7h 30m", "53 bpm", "7-day sleep debt", "2h 15m"].every((label) => text.includes(label)));
  assert.ok(!text.includes("HRV"));
  files.set("docs/custom.json", JSON.stringify({ [today]: 750 }));
  storage.modificationDate = () => new Date(`${today}T09:00:00`);
  text.length = 0;
  await run(null, "medium", "custom.json");
  assert.ok(text.includes("750") && text.includes("2h 15m"));
  assert.equal(rendered.url, "shortcuts://run-shortcut?name=Open%20COROS");
  assert.equal(files.get("local/Victoria-coros.json"), saved);
  assert.equal(requests.length, 0);
  await run();
  assert.deepEqual(requests.map((r) => r.url), [
    `${site}widget-plan.json`,
    "https://firestore.googleapis.com/v1/projects/abid-workouts/databases/(default)/documents/users/abid-primary/blocks/victoria-2027?mask.fieldPaths=sessions",
  ]);
  assert.ok(requests.every((r) => !r.body && !r.method));
  assert.ok(text.includes("All done"));
  for (const style of [undefined, " Rings ", "bib"]) {
    text.length = 0;
    await run(null, "extraLargePortrait", style);
    assert.equal(rendered.url, "shortcuts://run-shortcut?name=Open%20COROS");
    for (const s of ["All done", "532", "7h 30m", "53 bpm", "2h 15m", "Tomorrow", "30 min / 6h 30m"]) {
      assert.ok(text.includes(s), `Missing ${s} in Harbour Dawn (${style ?? "default"})`);
    }
    assert.equal(text.includes("DAYS LEFT"), style === "bib");
  }
  text.length = 0;
  await run(null, "extraLargePortrait", "Weekboard");
  assert.equal(rendered.url, site);
  assert.ok(["Thu", "60 min", "1.5 mi brick", "1 of 7 completed", "12h 40m"].every((s) => text.includes(s)));
  assert.ok(!text.includes("1,500 yd opt.") && !text.includes("Active kcal"));
  text.length = 0;
  online = false;
  await run(null, "extraLargePortrait", "weekboard");
  assert.ok(text.includes("Cached 04-15") && text.includes("12h 40m"));
  text.length = 0;
  await run();
  assert.ok(text.includes("All done"));
  assert.ok(text.includes("Cached 04-15"));
  online = true;

  const checkProgress = async (expected) => {
    text.length = 0;
    await run(null, "extraLargePortrait", "weekboard");
    assert.ok(text.includes(expected), `Missing Weekboard footer: ${expected}`);
    assert.ok(!text.includes("Run COROS Shortcut"));
  };
  currentDay = "2026-12-27";
  const lift = { ...workout(2, "Strength", "12", "09"), start: `${currentDay} 09:00:00 -0800` };
  await run({ workouts: [lift] });
  currentDay = "2026-12-28";
  const readings = [{ name: "resting_heart_rate", data: [{ date: currentDay, qty: 54 }] }];
  await run({ data: { workouts: [], metrics: readings } });
  assert.match(result, /No workouts in this file/);
  await checkProgress("2 due · awaiting sync");
  await run({ workouts: [lift] });
  assert.match(result, /Today: 0/);
  await checkProgress("0 of 2 completed");
  const strength = { ...lift, name: "Traditional Strength Training", start: `${currentDay} 09:00:00 -0800` };
  await run({ workouts: [strength] });
  await assert.rejects(run({ workouts: [] }), /Empty export conflicts/);
  await checkProgress("1 of 2 completed");
  assert.ok(text.includes("StairMaster"));
  const stairs = { ...strength, id: "3", name: "Other", start: `${currentDay} 10:00:00 -0800` };
  await run(JSON.stringify({ data: { workouts: [strength, stairs], metrics: readings } }));
  assert.match(result, /2 COROS workouts in the last 7 days\nToday: 2 \(strength, other\)/);
  assert.match(result, /Missing from today's export: Sleep\./);
  await checkProgress("2 of 2 completed");
  assert.ok(text.includes("All done today"));
  text.length = 0;
  await run(null, "extraLargePortrait", "sport");
  assert.ok(["All done", "✓  Strength A + StairMaster", "2 of 2 sessions through today", "54 bpm"].every((s) => text.includes(s)));

  currentDay = "2026-12-31";
  await run();
  assert.equal(rendered.url, `${site}fall-2026/`);
  currentDay = "2027-01-03";
  text.length = 0;
  await run(null, "extraLargePortrait", "weekboard");
  assert.equal(rendered.url, `${site}fall-2026/`);
  assert.ok(text.includes("Mobility · 30m") && !text.includes("No plan"));
  text.length = 0;
  await run(null, "extraLargePortrait", "sport");
  assert.ok(text.includes("Mobility") && text.includes("2,400 yd swim + 45 min lift"));
  currentDay = "2027-01-04";
  await run();
  assert.equal(rendered.url, site);
  await checkProgress("2 due · awaiting sync");
  await run({ data: { workouts: [] } });
  await checkProgress("0 of 2 completed");
  assert.equal(rendered.url, site);
});
