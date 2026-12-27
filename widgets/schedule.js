import { isDay, sports } from "./model.js";

export const site = "https://abidrahman.github.io/abid-workouts/";

// Reject bad responses before they can displace a usable offline copy.
export function checkPlan(plan) {
  if (plan?.version !== 1 || !isDay(plan.start) || !isDay(plan.race) ||
      !plan.days?.[plan.start] || !plan.days[plan.race]) throw new Error("Invalid website plan.");
  const ids = new Set();
  for (const [date, day] of Object.entries(plan.days)) {
    if (!isDay(date) || typeof day?.week !== "string" || !Array.isArray(day.sessions)) {
      throw new Error("Invalid website calendar day.");
    }
    for (const s of day.sessions) {
      if (!s?.id || ids.has(s.id) || typeof s.title !== "string" || !s.sport ||
          !s.volumes || (sports.includes(s.sport) && !Number.isFinite(s.volumes[s.sport])) ||
          Object.values(s.volumes).some((v) => !Number.isFinite(v) || v < 0)) {
        throw new Error("Invalid website session.");
      }
      ids.add(s.id);
    }
  }
  return plan;
}

// The fall calendar stores id -> date; Victoria stores per-session date/status.
// Discard notes and completion flags: only the phone can supply actuals.
export function scheduleEdits(doc, field) {
  const map = doc.fields?.[field]?.mapValue;
  if (!map) throw new Error("Invalid calendar response.");
  const edits = {};
  for (const [id, value] of Object.entries(map.fields ?? {})) {
    const session = value.mapValue?.fields;
    const date = field === "data" ? value.stringValue : session?.dateKey?.stringValue;
    if (date != null && !isDay(date)) throw new Error("Invalid calendar move.");
    if (session?.status?.stringValue === "skipped") edits[id] = { skipped: true };
    else if (date) edits[id] = { date };
  }
  return edits;
}

export function applyEdits(plan, fall, victoria) {
  const days = {};
  for (const [key, day] of Object.entries(plan.days)) days[key] = { week: day.week, sessions: [] };
  for (const [key, day] of Object.entries(plan.days)) {
    const archive = key < plan.start;
    for (const session of day.sessions) {
      const edit = (archive ? fall : victoria)[session.id];
      if (edit?.skipped) continue;
      const to = edit?.date;
      const allowed = days[to] && (to < plan.start) === archive &&
        (!archive || Math.abs(Date.parse(to) - Date.parse(key)) <= session.moveDays * 86400000);
      days[allowed ? to : key].sessions.push(session);
    }
  }
  return { ...plan, days };
}
