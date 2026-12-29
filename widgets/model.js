export const sports = ["swim", "bike", "run", "strength"];
const names = {
  swim: "Swim", bike: "Ride", run: "Run", strength: "Lift", mobility: "Mobility",
  cardio: "Cardio", race: "Victoria 70.3", rest: "Rest day", travel: "Travel day", ski: "Ski day",
};
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const sleepGoalMinutes = 8 * 60;
const dateOf = (key) => new Date(`${key}T12:00:00`);
const pad = (n) => String(n).padStart(2, "0");
export const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isDay = (key) => /^\d{4}-\d{2}-\d{2}$/.test(key) && localDay(dateOf(key)) === key;
export const integer = (n) => Math.round(n).toLocaleString("en-US");

export function shift(key, days) {
  const date = dateOf(key);
  date.setDate(date.getDate() + days);
  return localDay(date);
}

export function mondayOf(today) {
  return shift(today, -((dateOf(today).getDay() + 6) % 7));
}

export function weekStart(plan, today) {
  const monday = mondayOf(today);
  return today >= plan.start && monday < plan.start ? plan.start : monday;
}

function valueOf(raw, field) {
  if (raw == null || raw === "") return undefined;
  const n = typeof raw === "string" && raw.trim() ? Number(raw.replace(/,/g, "")) : raw;
  if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid ${field}: use a non-negative number.`);
  return n;
}

// Shortcuts may send a single total, a dated record, a list or a date-keyed dictionary.
export function mergeHealth(previous, input, today) {
  const parsed = typeof input === "string" ? JSON.parse(input) : input;
  const data = parsed?.days ?? parsed;
  let entries;
  if (Array.isArray(data)) entries = data;
  else if (data && typeof data === "object" && Object.keys(data).some((k) => /^\d{4}-/.test(k))) {
    entries = Object.entries(data).map(([date, v]) =>
      v && typeof v === "object" ? { ...v, date } : { date, calories: v });
  } else {
    const item = data && typeof data === "object" ? data : { calories: data };
    entries = [{ date: today, ...item }];
  }

  const first = shift(today, -6);
  const result = Object.fromEntries(Object.entries(previous).filter(([d]) => d >= first && d <= today));
  let updated = false;
  for (const entry of entries) {
    const date = entry?.date;
    if (!isDay(date)) {
      throw new Error("Each health entry needs a local date formatted yyyy-MM-dd.");
    }
    if (date < first || date > today) continue;
    const fields = {
      calories: entry.calories ?? entry.activeCalories ?? entry.kcal,
      sleepMinutes: entry.sleepMinutes, restingHR: entry.restingHR, hrv: entry.hrv,
    };
    const record = { ...result[date] };
    for (const [field, raw] of Object.entries(fields)) {
      const n = valueOf(raw, field);
      if (n != null) {
        record[field] = n;
        updated = true;
      }
    }
    result[date] = record;
  }
  if (!updated) throw new Error("No recent health data. Pass today's active kcal or a dated health dictionary.");
  return result;
}

// The existing Calories Shortcut writes newest first, without dates.
export function mergeCalories(history, text, modified) {
  const result = { ...history };
  text.split(/\r?\n/).slice(0, 7).forEach((line, i) => {
    const calories = valueOf(line.trim(), "cals.txt entry");
    const date = shift(modified, -i);
    if (calories != null) result[date] = { ...result[date], calories };
  });
  return result;
}

export function healthSummary(history, today) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shift(today, i - 6);
    const { calories, sleepMinutes } = history[date] ?? {};
    return { label: weekdays[dateOf(date).getDay()], calories, sleepMinutes };
  });
  const values = days.map((day) => day.calories).filter(Number.isFinite);
  const average = values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : null;
  const nights = days.map((day) => day.sleepMinutes).filter(Number.isFinite);
  const sleepDebtMinutes = nights.length
    ? nights.reduce((sum, minutes) => sum + Math.max(0, sleepGoalMinutes - minutes), 0)
    : null;
  return { ...history[today], days, count: values.length, average, sleepDebtMinutes, sleepNights: nights.length };
}

function exportTime(start, field) {
  // Health Auto Export v2 uses a wall time plus an offset, not ISO 8601.
  const stamp = String(start).replace(" ", "T").replace(/ ([+-]\d\d)(\d\d)$/, "$1:$2");
  const time = Date.parse(stamp);
  if (!isDay(stamp.slice(0, 10)) || !/T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(stamp) ||
      !Number.isFinite(time)) throw new Error(`Invalid ${field}. Use JSON v2 with time zones.`);
  return { time, date: stamp.endsWith("Z") ? localDay(new Date(time)) : stamp.slice(0, 10) };
}

// Keep one sleep summary per wake date and only today's resting HR.
export function dailyMetrics(metrics, today) {
  if (!Array.isArray(metrics)) throw new Error("Expected Health Auto Export metrics in JSON format.");
  const first = shift(today, -6);
  const readings = {};
  const latest = {};
  for (const metric of metrics) {
    const sleep = metric?.name === "sleep_analysis";
    if (!sleep && metric?.name !== "resting_heart_rate") continue;
    if (!Array.isArray(metric.data)) throw new Error(`Invalid ${metric.name} data.`);
    const field = sleep ? "sleepMinutes" : "restingHR";
    const units = sleep ? ["hr", "h"] : ["count/min", "bpm"];
    if (metric.units && !units.includes(metric.units)) {
      throw new Error(`Unexpected units for ${metric.name}. Turn off Localize Units.`);
    }
    for (const sample of metric.data) {
      if (sleep && sample.value != null && sample.totalSleep == null) {
        throw new Error("For Sleep Analysis, turn on Summarize Data and group by Days.");
      }
      const value = valueOf(sleep ? sample.totalSleep : sample.qty, metric.name);
      if (!value) continue;
      const stamp = sleep ? sample.sleepEnd || sample.date : sample.date;
      const { date, time } = isDay(stamp) ? { date: stamp, time: Date.parse(stamp) } : exportTime(stamp, metric.name);
      if (date < (sleep ? first : today) || date > today) continue;
      const key = `${date}:${field}`;
      if (latest[key] != null && time <= latest[key]) continue;
      latest[key] = time;
      readings[date] ??= {};
      readings[date][field] = sleep ? Math.round(value * 60) : value;
    }
  }
  return readings;
}

function workoutDistance(distance, sport) {
  if (distance == null) return null;
  const scale = { m: 1, km: 1000, mi: 1609.344, yd: 0.9144, ft: 0.3048 }[distance.units];
  if (!Number.isFinite(scale) || !Number.isFinite(distance.qty) || distance.qty < 0) {
    throw new Error("Invalid workout distance. Use m, km, mi, yd or ft and turn off Localize Units.");
  }
  return distance.qty * scale / (sport === "swim" ? 0.9144 : 1609.344);
}

export function activityLog(workouts, today) {
  if (!Array.isArray(workouts)) throw new Error("Expected Export Workouts JSON v2.");
  const first = shift(today, -6);
  const log = [];
  const seen = new Set();
  for (const a of workouts) {
    const source = a?.source;
    const coros = source?.identifier ? source.identifier === "com.coros.coros"
      : /^coros$/i.test(String(source?.name ?? source ?? "").trim());
    if (!coros) continue;
    const type = a.name;
    let sport;
    if (/\bswim(ming)?\b/i.test(type)) sport = "swim";
    else if (/\b(ride|cycling|bike|biking)\b/i.test(type)) sport = "bike";
    else if (/\brun(ning)?\b/i.test(type)) sport = "run";
    else if (/\b(strength|weight training|weightlifting)\b/i.test(type)) sport = "strength";
    else if (/stair|elliptical|gym cardio/i.test(type)) sport = "cardio";
    else if (/^other$/i.test(type)) sport = "other";
    else if (/ski|snowboard/i.test(type)) sport = "ski";
    else continue;
    const { date, time } = exportTime(a.start, "workout start");
    if (date < first || date > today || seen.has(a.id)) continue;
    if (!a.id || !Number.isFinite(a.duration) || a.duration <= 0) {
      throw new Error("Expected a workout ID and duration in seconds. Use JSON v2.");
    }
    seen.add(a.id);
    const amount = sport === "swim" || sport === "run" ? workoutDistance(a.distance, sport)
      : sport === "bike" ? a.duration / 60 : 1;
    log.push({ date, time, sport, amount });
  }
  if (workouts.length && !log.length) throw new Error("No supported COROS workouts in the last seven days. Check Health → Workouts and the export source.");
  return log.sort((a, b) => a.time - b.time);
}

export function formatVolume(sport, amount) {
  if (amount == null) return "—";
  if (sport === "swim") return `${integer(amount)} yd`;
  if (sport === "run") return `${+amount.toFixed(1)} mi`;
  if (sport === "strength") return `${amount} ${amount === 1 ? "lift" : "lifts"}`;
  return formatMinutes(amount);
}

export function formatMinutes(minutes) {
  const m = Math.round(minutes);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
}

function label(s) {
  const { sport, title } = s;
  if (sport === "swim") {
    if (/^OWS/.test(title)) return "Open water";
    if (/CSS test/i.test(title)) return "CSS test";
    if (/pyramid/i.test(title)) return "CSS pyramid";
    if (/threshold/i.test(title)) return "Threshold swim";
    if (/technique/i.test(title)) return "Technique swim";
    if (/long/i.test(title)) return "Long swim";
    if (/50s|speed/i.test(title)) return "Swim intervals";
    return title.replace(/^Swim — /, "").replace(/ [\d,]+ yd$/, "");
  }
  if (sport === "bike") {
    if (/test/i.test(title)) return "FTP test";
    if (/tempo|sweet spot/i.test(title)) return "Tempo ride";
    if (/long/i.test(title)) return "Long ride";
    return /easy/i.test(title) ? "Easy ride" : title;
  }
  if (sport === "run") {
    if (s.brick) return "Brick run";
    if (/walk\/run/i.test(title)) return "Walk/run";
    if (/long/i.test(title)) return "Long run";
    return /easy/i.test(title) ? "Easy run" : title;
  }
  if (sport === "strength") {
    const variant = title.match(/(?:FULL-|body )([AB])/)?.[1];
    return variant ? `Strength ${variant}` : "Strength";
  }
  if (isStairSession(s)) return "StairMaster";
  return sport === "cardio" ? title : names[sport] ?? title;
}

function isStairSession(s) {
  return s.sport === "cardio" && /stair/i.test(s.title);
}

function brief(s) {
  const { sport, volumes } = s;
  if (sport === "race" || !s.minutes) return names[sport] ?? s.title;
  if (s.done && (sport === "strength" || isStairSession(s))) return label(s);
  if (isStairSession(s)) return `${s.minutes} min ${label(s)}`;
  const quantity = sport === "strength" || !Object.keys(volumes).length ? `${s.minutes} min`
    : formatVolume(sport, s.done ? s.logged : volumes[sport]);
  return `${quantity} ${s.brick ? "brick" : (names[sport] ?? sport).toLowerCase()}${s.optional ? " (opt.)" : ""}`;
}

function details(s) {
  if (s.sport === "race") return s.raceDetail || s.title;
  if (s.sport === "bike") return `${s.minutes} min${s.power ? ` · Zone 2 · ${s.power}` : ""}`;
  if (s.sport === "swim" || s.sport === "run") {
    return `${formatVolume(s.sport, s.volumes[s.sport])} · ~${s.minutes} min`;
  }
  return s.minutes ? `${s.minutes} min` : "No structured training";
}

function matchSessions(sessions, acts) {
  const available = [...acts];
  return sessions.map((s) => {
    const required = s.sport === "race" ? ["swim", "bike", "run"] : [s.sport];
    const matches = required.map((sport) => {
      let i = available.findIndex((a) => a.sport === sport && (!s.brick ||
        acts.some((ride) => ride.sport === "bike" && ride.time < a.time)));
      // COROS Gym Cardio can reach Apple Health as "Other". Only infer stairs on a planned stair day.
      if (i < 0 && isStairSession(s)) i = available.findIndex((a) => a.sport === "other");
      return i < 0 ? null : available.splice(i, 1)[0];
    });
    return { ...s, done: matches.every(Boolean), logged: matches[0]?.amount };
  });
}

function scheduled(sessions, keepTravel = false) {
  const active = sessions?.filter((s) => s.sport !== "rest" && (keepTravel || s.sport !== "travel"));
  return active?.length ? active : sessions;
}

function calendarWeek(plan, today, log) {
  const monday = mondayOf(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = shift(monday, i);
    const day = plan.days[date];
    const activities = date <= today ? (log ?? []).filter((a) => a.date === date) : [];
    const sessions = matchSessions(day?.sessions ?? [], activities);
    return { date, week: day?.week, activities, sessions };
  });
}

function dueSessions(calendar, today) {
  return calendar.filter((day) => day.date <= today).flatMap((day) => day.sessions)
    .filter((s) => Object.keys(s.volumes).length || isStairSession(s));
}

// Fall's calendar marks optional workouts in the title rather than with a flag.
function optionalWorkout(s) {
  return s.optional || (s.minutes && /\boptional\b/i.test(s.title));
}

function boardLabel(s) {
  let value;
  if (s.sport === "strength") value = label(s).replace("Strength ", "Full ") + (/lite/i.test(s.title) ? " · lite" : "");
  else if (s.sport === "bike") value = s.volumes.bike >= 120 ? formatMinutes(s.volumes.bike) : `${s.volumes.bike} min`;
  else if (s.sport === "swim" || s.sport === "run") value = formatVolume(s.sport, s.volumes[s.sport]);
  else if (s.sport === "rest" && /hike or ski/i.test(s.title)) value = "Rest / optional hike or ski";
  else if (s.sport === "cardio") value = isStairSession(s) ? "Stairs" : "Cardio";
  else value = names[s.sport] ?? s.title;
  if (s.minutes && ["cardio", "mobility"].includes(s.sport)) value += ` · ${s.minutes}m`;
  return value + (s.brick ? " brick" : "") + (optionalWorkout(s) ? " opt." : "");
}

function boardNext(day) {
  const next = scheduled(day.sessions).find((s) => !s.done);
  if (!next) {
    if (!day.week) return "No plan today";
    return day.sessions.length ? "All done today" : "Rest day";
  }
  if (next.sport === "run" && /^race\b/i.test(next.title)) return `Race · ${boardLabel(next)}`;
  if (next.sport === "run" && /shakeout/i.test(next.title)) return "Shakeout run";
  return label(next).replace(/^(?:Weekend [^—]+ — |Optional )/i, "");
}

export function weekboardSummary(plan, today, log) {
  const calendar = calendarWeek(plan, today, log);
  const planned = calendar.filter((d) => d.week != null);
  if (!planned.length) return null;
  const days = calendar.map(({ date, week, sessions }) => ({
    date, weekday: weekdays[dateOf(date).getDay()], today: date === today,
    cells: sessions.length ? scheduled(sessions, true).map((s) => ({ sport: s.sport, value: boardLabel(s), done: s.done }))
      : [{ sport: "rest", value: week == null ? "No plan" : "Rest day", done: false }],
  }));
  const sessions = calendar.flatMap((d) => d.sessions);
  // The feed gives only the first leg's minutes for a race. Count it separately.
  const timed = sessions.filter((s) => s.sport !== "race" && s.minutes);
  const minutes = timed.reduce((sum, s) => sum + s.minutes, 0);
  const due = dueSessions(calendar, today);
  const current = calendar.find((d) => d.date === today);
  const first = planned[0], last = planned[planned.length - 1];
  const stamp = (d) => dateOf(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const [week, phase] = first.week.split(" · ");
  const crossover = first.date < plan.start && last.date >= plan.start;
  const race = sessions.some((s) => s.sport === "race");
  const caption = planned.length < calendar.length ? "partial week"
    : timed.some(optionalWorkout) ? "incl. optional" : "timed plan";
  return {
    days, range: `${stamp(calendar[0])} – ${stamp(calendar[6])}`,
    week: crossover ? `${week} → ${last.week.split(" · ")[0].replace("Week ", "")}` : week,
    phase: crossover ? "Fall → Victoria" : phase ?? "",
    duration: minutes ? formatMinutes(minutes) : "Untimed",
    caption: race ? "+ race day" : minutes ? caption : "no timed sessions",
    complete: log ? due.filter((s) => s.done).length : null, due: due.length,
    next: boardNext(current),
  };
}

export function trainingSummary(plan, today, log, showPartialWeek = false) {
  const day = plan.days[today];
  if (!day && !showPartialWeek) return null;
  const date = dateOf(today);
  const calendar = calendarWeek(plan, today, log)
    .filter((d) => (d.week != null || showPartialWeek) && (d.date >= plan.start) === (today >= plan.start));
  const weekName = day?.week ?? calendar.find((d) => d.week)?.week;
  if (!weekName) return null;
  const activities = calendar.flatMap((d) => d.activities);
  const week = calendar.flatMap((d) => d.sessions);
  const due = dueSessions(calendar, today);
  const bricks = week.filter((s) => s.brick);
  const rows = sports.map((sport) => {
    const sum = (list) => list.reduce((n, s) => n + (s.volumes[sport] ?? 0), 0);
    const records = activities.filter((a) => a.sport === sport);
    const actual = log && records.every((a) => a.amount != null)
      ? records.reduce((n, a) => n + a.amount, 0) : null;
    return { sport, actual, target: sum(week), planned: sum(due) };
  });
  const current = scheduled(calendar.find((d) => d.date === today).sessions);
  const next = current.find((s) => !s.done);
  const done = current.filter((s) => s.done);
  const later = current.filter((s) => !s.done && s !== next);
  const tomorrow = scheduled(plan.days[shift(today, 1)]?.sessions);
  const rest = !next || ["rest", "travel"].includes(next.sport);
  const stamp = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const daysLeft = (Date.parse(plan.race) - Date.parse(today)) / 86400000;
  const status = [];
  if (done.length) status.push(`✓  ${done.map(brief).join(" + ")}`);
  if (later.length) status.push(`Then  ${later.map(brief).join(" + ")}`);
  const progress = due.length ? `${due.filter((s) => s.done).length} of ${due.length} sessions through today`
    : "No sessions due yet";
  return {
    date: stamp.toUpperCase(), daysLeft,
    countdown: daysLeft ? `Victoria 70.3 · ${daysLeft} ${daysLeft === 1 ? "day" : "days"}` : "Victoria · Race day",
    scene: next?.sport ?? "rest", kicker: rest ? "TODAY" : !log ? "PLANNED" : next.optional ? "OPTIONAL" : "UP NEXT",
    title: !day ? "No plan today" : next ? label(next) : done.length ? "All done" : "Rest day",
    detail: next ? details(next) : done.length ? "Today's plan is complete" : "No structured training",
    status: !day ? "Partial training week" : status.join("  ·  ") || (rest ? "Recovery day" : "One session planned"),
    tomorrow: tomorrow ? tomorrow.map(brief).join(" + ") || "Rest day" : "No plan",
    week: weekName, rows,
    progress: log ? progress : "Run COROS Shortcut",
    bricks: log && bricks.length ? `${bricks.filter((s) => s.done).length} of ${bricks.length} bricks` : "",
  };
}
