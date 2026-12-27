import { plannedSessionsByDate } from "../plan.js";

function fallSession(s) {
  const [sport] = s.categories;
  const duration = s.duration.match(/([\d.]+)\s*(min|hr)/);
  const minutes = duration ? Number(duration[1]) * (duration[2] === "hr" ? 60 : 1) : 0;
  const km = s.title.match(/([\d.]+) km/);
  return {
    ...compactSession({
      id: s.id, category: sport, title: s.title, details: s.note,
      parts: [{ cat: sport, minutes, yards: s.yards, miles: km && Number(km[1]) / 1.609344 }],
    }),
    moveDays: (s.rescheduleLocked ?? s.locked) ? 0 : s.rescheduleWindowDays ?? 3,
  };
}

function compactSession({ id, category, title, details, parts, flags = {} }) {
  const volumes = {};
  for (const p of parts) {
    if (p.cat === "swim") volumes.swim = p.yards;
    if (p.cat === "bike") volumes.bike = p.minutes;
    if (p.cat === "run") volumes.run = p.miles;
    if (p.cat === "strength") volumes.strength = 1;
  }
  const power = category === "bike" && !/tempo|test/i.test(title)
    ? details.match(/Z2\s+([\d–-]+ W)/i)?.[1] : undefined;
  return {
    id, sport: category, title, volumes, minutes: parts[0]?.minutes, power,
    raceDetail: category === "race" ? details.split(". ")[0] : undefined,
    optional: flags.optional || undefined, brick: flags.brick || undefined,
  };
}

export function makeWidgetPlan(data) {
  const days = {};
  for (const [key, sessions] of Object.entries(plannedSessionsByDate)) {
    days[key] = {
      week: `Week ${sessions[0].week} · Fall base`,
      sessions: sessions.map(fallSession),
    };
  }
  for (const s of data.sessions) {
    const phase = data.weeks.find((w) => w.n === s.week).phase.split(/ \/ | \(/)[0];
    const day = days[s.dateKey] ??= { week: `Week ${s.week} · ${phase}`, sessions: [] };
    day.sessions.push(compactSession(s));
  }
  return { version: 1, days, start: data.startKey, race: data.raceKey };
}
