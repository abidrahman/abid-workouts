// Prints the planned training around a date for the local AI coach (/coach).
// Usage: node scripts/coach-context.mjs [YYYY-MM-DD] [--back N] [--ahead N]
// Reads the fall block (plan.js, through Sun Jan 3 2027) and the Victoria block
// (victoria-prep/plan-data.js, from Mon Jan 4 2027). Output is markdown for the agent.

const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const localKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const anchor = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) ?? localKey(new Date());
const back = flag("--back", 7);
const ahead = flag("--ahead", 7);

const shift = (key, n) => {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() + n);
  return localKey(d);
};
const dow = (key) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" });

const fall = await import("../plan.js");
const { planData: vic } = await import("../victoria-prep/plan-data.js");

const vicByDate = {};
for (const s of vic.sessions) (vicByDate[s.dateKey] ??= []).push(s);

function sessionsFor(key) {
  if (key >= vic.startKey) {
    return (vicByDate[key] ?? []).map((s) => {
      const yards = s.parts?.reduce((t, p) => t + (p.yards ?? 0), 0) || undefined;
      const minutes = s.parts?.reduce((t, p) => t + (p.minutes ?? 0), 0) || undefined;
      const miles = s.parts?.reduce((t, p) => t + (p.miles ?? 0), 0) || undefined;
      const flags = Object.entries(s.flags ?? {}).filter(([, v]) => v).map(([k]) => k);
      return { sport: s.category, title: s.title, yards, minutes, miles, details: s.details, flags };
    });
  }
  return (fall.plannedSessionsByDate[key] ?? []).map((s) => ({
    sport: s.categories?.join("+"),
    title: s.title,
    yards: s.yards,
    duration: s.duration,
    details: s.note,
  }));
}

function weekFor(key) {
  if (key >= vic.startKey) {
    const w = vic.weeks.find((x) => key >= x.startKey && key <= x.endKey);
    return w && { block: "Victoria 70.3 (Jan 4 – May 30, 2027)", label: `Wk ${w.n} · ${w.phase}`, start: w.startKey, target: w.target };
  }
  const w = fall.weekByDateKey[key];
  return w && {
    block: `${fall.blockMeta.name} (${fall.blockMeta.startDateKey} → ${fall.blockMeta.endDateKey})`,
    label: `Wk ${w.week} · ${w.phase} · ${w.theme}`,
    start: w.start,
    focus: w.focus,
    travel: w.travel,
    relaxed: w.relaxed,
    plannedSwimYards: Object.values(w.days ?? {}).flat().reduce((t, s) => t + (s.yards ?? 0), 0),
  };
}

const fmt = (s) => {
  const bits = [!s.duration && s.yards && `${s.yards} yd`, s.miles && `${s.miles} mi`, s.minutes && `${s.minutes} min`, s.duration]
    .filter(Boolean)
    .join(" · ");
  const flags = s.flags?.length ? ` [${s.flags.join(", ")}]` : "";
  return `- **${s.sport}** — ${s.title}${bits ? ` (${bits})` : ""}${flags}\n  ${s.details ?? ""}`.trimEnd();
};

const out = [`# Coach context — anchor ${anchor} (${dow(anchor)})`, ""];
const seenWeeks = new Set();
for (let i = -back; i <= ahead; i++) {
  const key = shift(anchor, i);
  const w = weekFor(key);
  if (w && !seenWeeks.has(w.label)) {
    seenWeeks.add(w.label);
    out.push(`## ${w.block} — ${w.label} (starts ${w.start})`);
    if (w.focus) out.push(`Focus: ${w.focus}`);
    if (w.travel) out.push(`Travel: ${w.travel}`);
    if (w.relaxed?.length) out.push(`Relaxed this week: ${w.relaxed.join(", ")}`);
    if (w.plannedSwimYards) out.push(`Planned swim this week: ${w.plannedSwimYards} yd`);
    if (w.target) out.push(`Targets: ${JSON.stringify(w.target)}`);
    out.push("");
  }
  const tag = i === 0 ? " ← TODAY" : i === 1 ? " ← TOMORROW" : i < 0 ? " (past)" : "";
  const sessions = sessionsFor(key);
  out.push(`### ${dow(key)} ${key}${tag}`);
  out.push(sessions.length ? sessions.map(fmt).join("\n") : "- Rest / nothing planned");
  out.push("");
}
console.log(out.join("\n"));
