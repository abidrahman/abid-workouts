import { activityLog, healthSummary, localDay, mergeCalories, mergeHealth, shift, trainingSummary, weekStart } from "./model.js";
import { applyEdits, checkPlan, scheduleEdits, site } from "./schedule.js";
import { drawHealth, drawTraining } from "./draw.js";

const fm = FileManager.local();
const healthPath = fm.joinPath(fm.documentsDirectory(), "Victoria-health.json");
const workoutPath = fm.joinPath(fm.libraryDirectory(), "Victoria-coros.json");
const today = localDay(new Date());
const calendar = `https://firestore.googleapis.com/v1/projects/abid-workouts/databases/(default)/documents/users/${SITE_USER}/`;

function readLocal(path) {
  return fm.fileExists(path) ? JSON.parse(fm.readString(path)) : null;
}

function importShortcut(parameter) {
  const input = typeof parameter === "string" ? JSON.parse(parameter) : parameter;
  const workouts = input?.data?.workouts ?? input?.workouts ??
    (Array.isArray(input) && input.some((a) => a?.start) ? input : null);
  if (workouts != null) {
    const log = activityLog(workouts, today);
    fm.writeString(workoutPath, JSON.stringify({ date: today, log }));
    return `Victoria: ${log.length} COROS workout${log.length === 1 ? "" : "s"} in the last 7 days`;
  }
  const history = mergeHealth(readLocal(healthPath) ?? {}, input, today);
  fm.writeString(healthPath, JSON.stringify(history));
  return "Victoria: Health updated";
}

async function loadCalendar(name, url, field) {
  const path = fm.joinPath(fm.libraryDirectory(), `Victoria-${name}.json`);
  let data;
  try {
    const request = new Request(url);
    request.timeoutInterval = 4;
    request.headers = { "Cache-Control": "no-cache" };
    const body = await request.loadString();
    const status = request.response.statusCode;
    if (field && status === 404 && JSON.parse(body).error?.status === "NOT_FOUND") {
      data = {}; // New block with no synced edits yet.
    } else {
      if (status !== 200) throw new Error(`HTTP ${status}`);
      data = field ? scheduleEdits(JSON.parse(body), field) : checkPlan(JSON.parse(body));
    }
  } catch (error) {
    console.warn(`Victoria ${name}: ${error.message}`);
    const cached = readLocal(path);
    if (cached) return { data: cached.data, warning: `Cached ${cached.date.slice(5)}` };
    return { data: field ? {} : null, warning: field ? "Edits offline" : "Plan unavailable" };
  }
  fm.writeString(path, JSON.stringify({ date: today, data }));
  return { data, warning: "" };
}

async function trainingImage(view) {
  view.url = site;
  const base = await loadCalendar("plan", `${site}widget-plan.json`);
  const plan = base.data;
  if (!plan?.days[today]) return drawTraining(null, base.warning);
  if (today < plan.start) view.url = `${site}fall-2026/`;
  const noEdits = { data: {}, warning: "" };
  const [fall, victoria] = await Promise.all([
    today < plan.start ? loadCalendar("fall", `${calendar}calendarState/reschedules?mask.fieldPaths=data`, "data") : noEdits,
    shift(today, 1) >= plan.start ? loadCalendar("moves", `${calendar}blocks/${SITE_BLOCK}?mask.fieldPaths=sessions`, "sessions") : noEdits,
  ]);
  const schedule = applyEdits(plan, fall.data, victoria.data);
  const snapshot = readLocal(workoutPath);
  const log = snapshot && snapshot.date >= weekStart(plan, today) && snapshot.date <= today ? snapshot.log : null;
  const stale = log && snapshot.date !== today ? `COROS ${snapshot.date.slice(5)}` : "";
  return drawTraining(trainingSummary(schedule, today, log), base.warning || fall.warning || victoria.warning || stale);
}

async function healthImage() {
  const file = args.widgetParameter?.trim();
  if (file) {
    if (!/^[^/\\]+\.json$/i.test(file)) throw new Error("Use a local JSON filename, not a path.");
    const path = fm.joinPath(fm.documentsDirectory(), file);
    if (!fm.fileExists(path)) throw new Error(`Scriptable local file not found: ${file}`);
    const changed = fm.modificationDate(path);
    if (!changed) throw new Error(`Cannot determine the date of ${file}.`);
    return drawHealth(healthSummary(mergeHealth({}, fm.readString(path), localDay(changed)), today));
  }
  let history = readLocal(healthPath) ?? {};
  let warning = "";
  try {
    const cloud = FileManager.iCloud();
    const path = cloud.joinPath(cloud.documentsDirectory(), "cals.txt");
    if (cloud.fileExists(path)) {
      await cloud.downloadFileFromiCloud(path);
      const changed = cloud.modificationDate(path);
      if (!changed) throw new Error("Cannot date cals.txt.");
      history = mergeCalories(history, cloud.readString(path), localDay(changed));
    }
  } catch (error) {
    console.warn(`Victoria calories: ${error.message}`);
    warning = "Check cals.txt";
  }
  return drawHealth(healthSummary(history, today), warning);
}

async function widget(family) {
  const view = new ListWidget();
  view.setPadding(0, 0, 0, 0);
  view.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
  if (family === "large") {
    view.backgroundImage = await trainingImage(view);
  } else if (family === "medium") {
    view.backgroundImage = await healthImage();
  } else {
    view.addText("Victoria needs a large or medium widget.");
  }
  return view;
}

if (config.runsInWidget) {
  Script.setWidget(await widget(config.widgetFamily));
} else if (args.shortcutParameter != null) {
  Script.setShortcutOutput(importShortcut(args.shortcutParameter));
} else if (config.runsInApp) {
  await (await widget("large")).presentLarge();
  await (await widget("medium")).presentMedium();
} else {
  throw new Error("Pass Export Workouts JSON or health data as the Run Script parameter.");
}
Script.complete();
