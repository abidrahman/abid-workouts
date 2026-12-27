import api from '../app-api.js';
import { planData } from './plan-data.js';
import { blockConfig } from './config.js';
import { RACE, ZONES, KEY_DATES, WEEKLY_SHAPE, GUARDRAILS, STRENGTH, WORKOUT_TYPES, GEAR, OUTDOOR_RIDE_GOAL, OUTDOOR_WINDOW_START, PLAN_BASIS, TEST_HISTORY } from './content.js';

// ── Setup ────────────────────────────────────────────────────────────────────

const params = new URLSearchParams(location.search);
const DEBUG = params.get('debug') === '1';
const READ_ONLY = blockConfig.status === 'archived' || params.get('archive') === '1';
const CLOUD = !DEBUG;
const STORAGE_KEY = DEBUG ? `vic27:debug-state` : `vic27:state`;

const SWIM_YD_PER_HOUR = 2500;
const RUN_MI_PER_HOUR = 6;
const BIKE_MPH = 16;
const M_PER_YD = 0.9144;
const M_PER_MI = 1609.344;

const CAT_LABEL = { swim: 'Swim', bike: 'Bike', run: 'Run', strength: 'Strength', other: 'Other', ski: 'Ski', hike: 'Hike', rest: 'Rest', travel: 'Travel', race: 'Race' };
const ADD_CATS = ['swim', 'bike', 'run', 'strength', 'ski', 'hike', 'other'];
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const fmt1 = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });

// ── Dates ────────────────────────────────────────────────────────────────────

const pad = (n) => String(n).padStart(2, '0');
const keyToDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dateToKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (k, n) => { const d = keyToDate(k); d.setDate(d.getDate() + n); return dateToKey(d); };
const diffDays = (a, b) => Math.round((keyToDate(b) - keyToDate(a)) / 86400000);
const dowIndex = (k) => (keyToDate(k).getDay() + 6) % 7;
const mondayOf = (k) => addDays(k, -dowIndex(k));
const fmtDay = (k) => { const d = keyToDate(k); return `${DOW[dowIndex(k)]} ${MON[d.getMonth()]} ${d.getDate()}`; };
const fmtDur = (min) => { const m = Math.round(min); return m >= 60 ? `${Math.floor(m / 60)}:${pad(m % 60)}` : `${m} min`; };
const clampKey = (k) => (k < blockConfig.startKey ? blockConfig.startKey : k > blockConfig.raceKey ? blockConfig.raceKey : k);

let todayKey = (DEBUG && params.get('today')) || dateToKey(new Date());

// ── State ────────────────────────────────────────────────────────────────────

function emptyState() {
  return { updatedAt: 0, sessions: {}, extras: {}, activities: {}, gear: {}, customGear: [], gearHidden: {}, tests: [], ui: { progressMode: 'count' } };
}
function normalizeState(s) {
  const base = emptyState();
  if (!s || typeof s !== 'object') return base;
  return {
    ...base, ...s,
    sessions: s.sessions || {}, extras: s.extras || {}, activities: s.activities || {},
    gear: s.gear || {}, customGear: Array.isArray(s.customGear) ? s.customGear : [], gearHidden: s.gearHidden || {},
    tests: Array.isArray(s.tests) ? s.tests : [],
    ui: { ...base.ui, ...(s.ui || {}) },
  };
}
function readLocal() {
  try { return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); } catch { return emptyState(); }
}

let state = readLocal();
let liveActivities = new Map();
let activitiesLoaded = false;

function commit({ render = true } = {}) {
  if (READ_ONLY) return;
  state.updatedAt = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  scheduleCloudSave();
  if (render) renderAll();
}

// ── Cloud sync (last writer wins on updatedAt) ───────────────────────────────

let cloudTimer = null;
function setSync(text) { const pill = $('#sync-pill'); if (pill) { pill.textContent = text; pill.dataset.state = text; } }

function scheduleCloudSave() {
  if (!CLOUD || READ_ONLY) return;
  setSync('saving…');
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(async () => {
    const r = await api.saveBlockState(blockConfig.id, state);
    setSync(r.success ? 'synced' : 'offline');
  }, 1200);
}

async function pullCloud() {
  if (!CLOUD) { setSync(DEBUG ? 'debug · local only' : 'local'); return; }
  const r = await api.loadBlockState(blockConfig.id);
  if (!r.ok) { setSync('offline'); return; }
  const cloudAt = r.state?.updatedAt || 0;
  if (r.state && cloudAt > state.updatedAt) {
    state = normalizeState(r.state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    renderAll();
  } else if (state.updatedAt > cloudAt && !READ_ONLY) {
    scheduleCloudSave();
    return;
  }
  setSync('synced');
}

// ── Strava activities ────────────────────────────────────────────────────────

function activityCategory(a) {
  const t = String(a.sportType || a.type || '').toLowerCase();
  if (t.includes('swim')) return 'swim';
  if (/ski|snowboard/.test(t)) return 'ski';
  if (/ride|cycl|bike|velomobile|handcycle/.test(t)) return 'bike';
  if (/run/.test(t)) return 'run';
  if (/hike|walk/.test(t)) return 'hike';
  if (/weight|workout|crossfit|yoga|pilates|hiit|training/.test(t)) return 'strength';
  return 'other';
}

function normalizeActivity(a) {
  const startTime = String(a.startTime || a.start_date_local || '');
  return {
    id: String(a.id),
    name: a.name || 'Activity',
    type: a.sportType || a.type || 'Workout',
    category: activityCategory(a),
    startTime,
    dateKey: startTime.slice(0, 10),
    duration: Number(a.duration) || 0,
    elapsed: Number(a.elapsed) || null,
    distance: Number(a.distance) || 0,
    elevationGain: Number(a.elevationGain) || 0,
    avgHr: a.avgHr ?? null, maxHr: a.maxHr ?? null,
    avgWatts: a.avgWatts ?? null, weightedWatts: a.weightedWatts ?? null,
    avgSpeed: a.avgSpeed ?? null, cadence: a.cadence ?? null,
    calories: a.calories ?? null, kudos: a.kudosCount ?? null, comments: a.commentCount ?? null,
    trainer: !!a.trainer, deviceName: a.deviceName || '', description: a.description || '',
  };
}

async function loadActivities() {
  try {
    const res = await fetch(`${blockConfig.activitiesUrl}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : raw.activities || [];
    for (const a of list) {
      const act = normalizeActivity(a);
      if (act.dateKey >= blockConfig.startKey && act.dateKey <= blockConfig.endKey) liveActivities.set(act.id, act);
    }
  } catch (e) {
    console.warn('[victoria] activities fetch failed', e);
  }
  activitiesLoaded = true;
}

const getActivity = (aid) => liveActivities.get(aid) || state.activities[aid]?.snapshot || null;

/** Keep linked snapshots fresh (e.g. a description added later on Strava). */
function refreshSnapshots() {
  let changed = false;
  for (const [aid, entry] of Object.entries(state.activities)) {
    const live = liveActivities.get(aid);
    if (!live || !entry.snapshot) continue;
    if (JSON.stringify(live) !== JSON.stringify(entry.snapshot)) { entry.snapshot = live; changed = true; }
  }
  return changed;
}

// ── Sessions model ───────────────────────────────────────────────────────────

function partsForExtra(x) {
  const minutes = Number(x.minutes) || 0;
  if (x.cat === 'swim') return [{ cat: 'swim', yards: Number(x.yards) || 0, minutes }];
  if (x.cat === 'bike' || x.cat === 'run') return [{ cat: x.cat, miles: Number(x.miles) || 0, minutes }];
  if (x.cat === 'strength') return [{ cat: 'strength', minutes }];
  return [{ cat: 'other', minutes }];
}

let model = null;
function buildModel() {
  const links = {};
  for (const [aid, e] of Object.entries(state.activities)) {
    if (e.status === 'linked' && e.sessionId) (links[e.sessionId] ||= []).push(aid);
  }
  const planned = planData.sessions.map((s, order) => {
    const st = state.sessions[s.id] || {};
    const dateKey = st.dateKey || s.dateKey;
    const linked = links[s.id] || [];
    const status = st.status === 'skipped' ? 'skipped' : st.status === 'done' || linked.length ? 'done' : null;
    return { ...s, order, origKey: s.dateKey, dateKey, moved: dateKey !== s.dateKey, status, note: st.note || '', linked, outdoorSet: st.outdoor };
  });
  const extras = Object.entries(state.extras).map(([id, x], i) => ({
    id, extra: true, order: 10000 + i, dateKey: x.dateKey, origKey: x.dateKey, category: x.cat, title: x.title || CAT_LABEL[x.cat],
    label: x.title || CAT_LABEL[x.cat], details: '', note: x.note || '', parts: partsForExtra(x), flags: {}, status: 'done',
    linked: x.activityId ? [x.activityId] : [], activityId: x.activityId || null, outdoorSet: x.outdoor,
  }));
  const all = [...planned, ...extras];
  const byDay = {};
  for (const s of all) (byDay[s.dateKey] ||= []).push(s);
  Object.values(byDay).forEach((list) => list.sort((a, b) => a.order - b.order));
  model = { planned, extras, all, byDay, byId: Object.fromEntries(all.map((s) => [s.id, s])) };
  return model;
}

const isTrainable = (s) => s.parts.length > 0 || s.category === 'ski';
const isMissed = (s) => !s.extra && isTrainable(s) && !s.status && s.dateKey < todayKey;

// ── Outdoor rides ────────────────────────────────────────────────────────────

const isOutdoorActivity = (a) => a.category === 'bike' && !a.trainer && !/virtual/i.test(a.type);
const isRide = (s) => s.category === 'bike';
/** Done ride that happened outside: manual toggle wins, else any linked outdoor Strava ride. */
function rodeOutside(s) {
  if (!isRide(s) || s.status !== 'done') return false;
  if (typeof s.outdoorSet === 'boolean') return s.outdoorSet;
  return s.linked.map(getActivity).some((a) => a && isOutdoorActivity(a));
}
const outdoorCandidate = (s) => !s.extra && s.flags?.outdoorOk && !s.status && s.dateKey >= OUTDOOR_WINDOW_START && s.dateKey >= todayKey;

function setOutdoor(id, value) {
  if (state.extras[id]) state.extras[id].outdoor = value; else sessionState(id).outdoor = value;
  commit();
}

function activityPart(act, plannedParts) {
  const minutes = act.duration / 60;
  const plannedOf = (cat) => plannedParts.find((p) => p.cat === cat);
  switch (act.category) {
    case 'swim': return { cat: 'swim', yards: act.distance ? act.distance / M_PER_YD : plannedOf('swim')?.yards || 0, minutes };
    case 'bike': return { cat: 'bike', miles: act.distance ? act.distance / M_PER_MI : plannedOf('bike')?.miles || (minutes / 60) * BIKE_MPH, minutes };
    case 'run': return { cat: 'run', miles: act.distance ? act.distance / M_PER_MI : plannedOf('run')?.miles || (minutes / 60) * RUN_MI_PER_HOUR, minutes };
    case 'strength': return { cat: 'strength', minutes };
    default: return { cat: 'other', minutes };
  }
}

/** Parts actually completed for a session (Strava data wins over the plan). */
function actualParts(s) {
  if (s.status !== 'done') return [];
  const acts = s.linked.map(getActivity).filter(Boolean);
  if (acts.length) return acts.map((a) => activityPart(a, s.parts));
  if (s.category === 'ski' && !s.parts.length) return [{ cat: 'other', minutes: 0 }];
  return s.parts;
}

// ── Matching ─────────────────────────────────────────────────────────────────

function sessionCats(s) { return s.category === 'ski' ? ['ski'] : s.parts.map((p) => p.cat); }

function scoreMatch(act, s) {
  if (s.extra || !isTrainable(s) || s.status === 'skipped') return 0;
  const dd = Math.abs(diffDays(act.dateKey, s.dateKey));
  if (dd > 3) return 0;
  const catHit = sessionCats(s).includes(act.category);
  let score = catHit ? 60 : 0;
  score += [30, 15, 6, 0][dd];
  const planMin = s.parts.filter((p) => p.cat === act.category).reduce((a, p) => a + (p.minutes || 0), 0);
  if (catHit && planMin && act.duration) {
    const diff = Math.abs(act.duration / 60 - planMin);
    score += diff <= 10 ? 12 : diff <= 25 ? 6 : 0;
  }
  if (s.linked.length && s.category !== 'race') score -= 40;
  return Math.max(score, 1);
}

function rankCandidates(act) {
  return model.planned
    .map((s) => ({ s, score: scoreMatch(act, s) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || Math.abs(diffDays(act.dateKey, a.s.dateKey)) - Math.abs(diffDays(act.dateKey, b.s.dateKey)));
}

function autoMatch() {
  if (READ_ONLY) return false;
  let changed = false;
  const fresh = [...liveActivities.values()].filter((a) => !state.activities[a.id]).sort((a, b) => a.startTime.localeCompare(b.startTime));
  for (const act of fresh) {
    buildModel();
    const best = rankCandidates(act)[0];
    if (best && best.score >= 90 && sessionCats(best.s).includes(act.category)) {
      linkActivity(act.id, best.s.id, { auto: true, silent: true });
      changed = true;
    }
  }
  return changed;
}

function linkActivity(aid, sid, { auto = false } = {}) {
  const act = getActivity(aid);
  state.activities[aid] = { status: 'linked', sessionId: sid, auto, snapshot: act };
  const st = state.sessions[sid];
  if (st?.status === 'skipped') delete st.status;
}

function unlinkActivity(aid) {
  const entry = state.activities[aid];
  if (entry?.status === 'extra' && entry.extraId) delete state.extras[entry.extraId];
  state.activities[aid] = { status: 'manual', snapshot: entry?.snapshot || getActivity(aid) };
}

function inboxActivities() {
  return [...liveActivities.values()]
    .filter((a) => !state.activities[a.id] || state.activities[a.id].status === 'manual')
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
}

// ── Mutations ────────────────────────────────────────────────────────────────

function sessionState(id) { return (state.sessions[id] ||= {}); }

function moveSession(id, toKey) {
  const s = model.byId[id];
  if (!s || s.flags?.locked || READ_ONLY) return;
  const key = clampKey(toKey);
  if (key === s.dateKey) return;
  const from = s.dateKey;
  if (s.extra) state.extras[id].dateKey = key;
  else {
    const st = sessionState(id);
    if (key === s.origKey) delete st.dateKey; else st.dateKey = key;
  }
  commit();
  toast(`Moved ${s.label} → ${fmtDay(key)}`, { label: 'Undo', run: () => moveSession(id, from) });
}

function setStatus(id, status) {
  const st = sessionState(id);
  if (status) st.status = status; else delete st.status;
  if (!status) {
    for (const [aid, e] of Object.entries(state.activities)) if (e.sessionId === id && e.status === 'linked') unlinkActivity(aid);
  }
  commit();
}

function suggestMoveDay(s, fromKey) {
  for (let n = 1; n <= 6; n++) {
    const k = addDays(fromKey, n);
    if (k >= blockConfig.raceKey) break;
    if (k < todayKey) continue;
    const day = model.byDay[k] || [];
    if (day.some((o) => o.id !== s.id && o.category === s.category && o.status !== 'skipped')) continue;
    if (day.some((o) => o.category === 'ski' || o.category === 'travel')) continue;
    return k;
  }
  return null;
}

// ── Totals ───────────────────────────────────────────────────────────────────

const PROGRESS_CATS = ['swim', 'bike', 'run', 'strength', 'other'];

function emptyTotals() {
  const t = {};
  for (const c of PROGRESS_CATS) t[c] = { count: 0, volume: 0, hours: 0 };
  return t;
}
function addParts(totals, parts) {
  const seen = new Set();
  for (const p of parts) {
    const t = totals[p.cat];
    if (!t) continue;
    if (!seen.has(p.cat)) { t.count += 1; seen.add(p.cat); }
    t.volume += p.cat === 'swim' ? p.yards || 0 : p.cat === 'bike' || p.cat === 'run' ? p.miles || 0 : p.cat === 'strength' ? 1 : (p.minutes || 0) / 60;
    t.hours += (p.minutes || 0) / 60;
  }
}
function computeTotals(filter = () => true) {
  const planned = emptyTotals(), plannedToDate = emptyTotals(), done = emptyTotals();
  for (const s of model.all) {
    if (!filter(s)) continue;
    if (!s.extra && s.status !== 'skipped') {
      addParts(planned, s.parts);
      if (s.dateKey <= todayKey) addParts(plannedToDate, s.parts);
    }
    addParts(done, actualParts(s));
  }
  return { planned, plannedToDate, done };
}

const VOLUME_UNIT = { swim: 'yd', bike: 'mi', run: 'mi', strength: 'sessions', other: 'h' };
function fmtMetric(cat, mode, v) {
  if (mode === 'count') return fmtInt(v);
  if (mode === 'hours') return fmt1(v);
  return cat === 'swim' ? fmtInt(v) : cat === 'strength' ? fmtInt(v) : fmt1(v);
}
const unitFor = (cat, mode) => (mode === 'count' ? 'sessions' : mode === 'hours' ? 'h' : VOLUME_UNIT[cat]);

// ── Render: header + progress ────────────────────────────────────────────────

function currentWeek() {
  return planData.weeks.find((w) => todayKey >= w.startKey && todayKey <= w.endKey) || null;
}

function renderHeader() {
  const days = diffDays(todayKey, blockConfig.raceKey);
  const wk = currentWeek();
  let text;
  if (days < 0) text = `<b>Race done</b><span>${fmtDay(blockConfig.raceKey)}, 2027</span>`;
  else if (days === 0) text = `<b>RACE DAY</b><span>Go get it</span>`;
  else text = `<b>${days}</b><span>days to race${wk ? ` · Wk ${wk.n} ${esc(wk.phase)}` : todayKey < blockConfig.startKey ? ' · starts Jan 1' : ''}</span>`;
  $('#countdown').innerHTML = text;
  $('#archive-banner').hidden = !READ_ONLY;
  document.body.classList.toggle('is-archived', READ_ONLY);
}

function renderProgress() {
  const mode = state.ui.progressMode || 'count';
  const { planned, plannedToDate, done } = computeTotals();
  const rows = PROGRESS_CATS.map((cat) => {
    const goal = planned[cat][mode];
    const got = done[cat][mode];
    const due = plannedToDate[cat][mode];
    if (cat === 'other') {
      if (!got) return '';
      return `<div class="prog prog--other"><span class="prog__label">Other</span><div class="prog__bar"><i style="width:100%"></i></div>
        <span class="prog__num"><b>${fmtMetric(cat, mode, got)}</b> ${mode === 'count' && got === 1 ? 'session' : unitFor(cat, mode)} · ski / hikes / extras</span></div>`;
    }
    const pct = goal ? Math.min(100, (got / goal) * 100) : 0;
    const duePct = goal ? Math.min(100, (due / goal) * 100) : 0;
    return `<div class="prog prog--${cat}">
      <span class="prog__label">${CAT_LABEL[cat]}</span>
      <div class="prog__bar" title="Due by today: ${fmtMetric(cat, mode, due)}"><i style="width:${pct}%"></i>${duePct > 0 && duePct < 100 ? `<s style="left:${duePct}%"></s>` : ''}</div>
      <span class="prog__num"><b>${fmtMetric(cat, mode, got)}</b> / ${fmtMetric(cat, mode, goal)} ${unitFor(cat, mode)}</span>
    </div>`;
  }).join('');
  const outsideDone = model.all.filter(rodeOutside).length;
  const outsideLeft = model.all.filter(outdoorCandidate).length;
  const outsidePct = Math.min(100, (outsideDone / OUTDOOR_RIDE_GOAL) * 100);
  const outdoorRow = `<div class="prog prog--bike prog--outdoor">
      <span class="prog__label">Outside</span>
      <div class="prog__bar" title="Outdoor rides — goal ${OUTDOOR_RIDE_GOAL} by race day"><i style="width:${outsidePct}%"></i></div>
      <span class="prog__num"><b>${outsideDone}</b> / ${OUTDOOR_RIDE_GOAL} rides${outsideDone >= OUTDOOR_RIDE_GOAL ? ' ✓' : ''}</span>
    </div>`;
  const modes = [['count', 'Workouts'], ['volume', 'Volume'], ['hours', 'Hours']];
  $('#progress').innerHTML = `
    <div class="panel__head">
      <h2>Prep progress</h2>
      <div class="seg" role="group" aria-label="Progress units">
        ${modes.map(([m, l]) => `<button type="button" data-progress-mode="${m}" class="${m === mode ? 'is-on' : ''}">${l}</button>`).join('')}
      </div>
    </div>
    <div class="prog-list">${rows}${outdoorRow}</div>
    <p class="fine">Tick = where you should be by today. ${mode === 'hours' ? `Hours use Strava moving time when linked, else ${fmtInt(SWIM_YD_PER_HOUR)} yd swim / ${RUN_MI_PER_HOUR} mi run / planned bike time per hour.` : mode === 'volume' ? 'Indoor rides without distance count at 16 mph.' : 'Race day counts once in each discipline.'} Outside = done rides ridden outdoors${outsideLeft ? ` · ${outsideLeft} long/easy rides left that can go outside` : ''}.</p>`;
}

// ── Render: today ────────────────────────────────────────────────────────────

function renderToday() {
  const el = $('#today');
  if (todayKey > blockConfig.raceKey) { el.hidden = true; return; }
  el.hidden = false;
  const before = todayKey < blockConfig.startKey;
  const key = before ? blockConfig.startKey : todayKey;
  const list = (model.byDay[key] || []);
  const trainable = list.filter(isTrainable);
  const done = trainable.filter((s) => s.status === 'done').length;
  el.innerHTML = `
    <div class="panel__head">
      <div><h2>${before ? 'First workouts' : 'Today’s workouts'}</h2>
      <p class="muted">${fmtDay(key)}${trainable.length ? ` · ${done}/${trainable.length} complete` : ''}</p></div>
    </div>
    ${list.length ? `<div class="today-list">${list.map((s) => {
      const can = !READ_ONLY && isTrainable(s) && !s.extra && !before;
      const meta = chipMeta(s);
      return `<article class="today-card today-card--${s.category} ${s.status === 'done' ? 'is-done' : ''} ${s.status === 'skipped' ? 'is-skipped' : ''}">
        <div class="today-card__top">
          <span class="badge badge--${s.category}">${CAT_LABEL[s.category] || s.category}${s.flags?.optional ? ' · optional' : ''}</span>
          ${meta ? `<span class="pill">${meta}</span>` : ''}
          ${s.status === 'done' ? '<span class="tag tag--ok">Done</span>' : s.status === 'skipped' ? '<span class="tag">Skipped</span>' : ''}
        </div>
        <h3>${esc(s.title)}</h3>
        ${s.details ? `<p class="today-card__details">${esc(s.details)}</p>` : ''}
        ${s.note ? `<p class="today-card__note">“${esc(s.note)}”</p>` : ''}
        ${outdoorCandidate(s) ? `<p class="outdoor-hint">☀ Can go outside — counts toward your ${OUTDOOR_RIDE_GOAL} outdoor rides</p>` : ''}
        <div class="btn-row">
          ${can ? `<button type="button" class="btn ${s.status === 'done' ? 'btn--go' : ''}" data-action="today-status" data-id="${esc(s.id)}" data-status="${s.status === 'done' ? '' : 'done'}">${s.status === 'done' ? '✓ Done' : 'Mark done'}</button>
          ${s.status !== 'done' ? `<button type="button" class="btn btn--ghost" data-action="today-status" data-id="${esc(s.id)}" data-status="${s.status === 'skipped' ? '' : 'skipped'}">${s.status === 'skipped' ? 'Undo skip' : 'Skip'}</button>` : ''}` : ''}
          ${!READ_ONLY && isRide(s) && s.status === 'done' && !s.flags?.locked ? `<button type="button" class="btn ${rodeOutside(s) ? 'btn--go' : 'btn--ghost'}" data-action="today-outdoor" data-id="${esc(s.id)}" data-val="${rodeOutside(s) ? '0' : '1'}">${rodeOutside(s) ? '☀ Outside' : 'Rode outside?'}</button>` : ''}
          <button type="button" class="btn btn--ghost" data-sid="${esc(s.id)}">Details</button>
        </div>
      </article>`;
    }).join('')}</div>` : '<p class="fine">No planned workouts — rest up.</p>'}`;
}

// ── Render: inbox ────────────────────────────────────────────────────────────

function actSummary(a) {
  const bits = [];
  if (a.distance) bits.push(a.category === 'swim' ? `${fmtInt(a.distance / M_PER_YD)} yd` : `${fmt1(a.distance / M_PER_MI)} mi`);
  if (a.duration) bits.push(fmtDur(a.duration / 60));
  if (a.avgHr) bits.push(`${Math.round(a.avgHr)} bpm`);
  return bits.join(' · ');
}
const shortSession = (s) => `${fmtDay(s.dateKey)} · ${s.label}`;

function renderInbox() {
  const el = $('#inbox');
  const items = inboxActivities();
  const ignored = Object.entries(state.activities).filter(([, e]) => e.status === 'ignored');
  if (!activitiesLoaded) { el.innerHTML = `<div class="panel__head"><h2>Strava inbox</h2></div><p class="fine">Loading activities…</p>`; return; }
  if (!items.length) {
    const before = todayKey < blockConfig.startKey;
    el.innerHTML = `<div class="panel__head"><h2>Strava inbox</h2><span class="tag tag--ok">All matched</span></div>
      <p class="fine">${before ? 'Activities from Jan 1 show up here (Strava syncs hourly). Matches are automatic when the sport, day and duration line up.' : 'Everything from Strava is matched. New activities sync hourly.'}
      ${ignored.length ? `<button type="button" class="linkish" data-action="unignore-all">Restore ${ignored.length} ignored</button>` : ''}</p>`;
    return;
  }
  el.innerHTML = `<div class="panel__head"><h2>Strava inbox</h2><span class="tag tag--warn">${items.length} to sort</span></div>
    <ul class="inbox-list">${items.map((a) => {
      const cands = rankCandidates(a);
      const best = cands[0] && cands[0].score >= 60 ? cands[0].s : null;
      const others = cands.filter((c) => c.s !== best).slice(0, 12);
      return `<li class="inbox-item cat-${a.category}">
        <div class="inbox-item__info">
          <span class="badge badge--${a.category}">${CAT_LABEL[a.category]}</span>
          <b>${esc(a.name)}</b>
          <span class="muted">${fmtDay(a.dateKey)} · ${actSummary(a)}</span>
        </div>
        <div class="inbox-item__actions" ${READ_ONLY ? 'hidden' : ''}>
          ${best ? `<button type="button" class="btn btn--go" data-action="link" data-aid="${a.id}" data-sid="${best.id}">✓ That’s ${esc(shortSession(best))}</button>` : ''}
          ${others.length ? `<select data-action="link-select" data-aid="${a.id}" aria-label="Match to another workout">
            <option value="">${best ? 'Something else…' : 'Match to planned…'}</option>
            ${others.map((c) => `<option value="${c.s.id}">${esc(shortSession(c.s))}</option>`).join('')}
          </select>` : ''}
          <button type="button" class="btn" data-action="add-from-activity" data-aid="${a.id}">+ Unplanned</button>
          <button type="button" class="btn btn--ghost" data-action="ignore" data-aid="${a.id}">Ignore</button>
        </div>
      </li>`;
    }).join('')}</ul>`;
}

// ── Render: calendar ─────────────────────────────────────────────────────────

function chipMeta(s) {
  const parts = s.status === 'done' && s.linked.length ? actualParts(s) : s.parts;
  if (s.category === 'race') return '70.3';
  const p = parts[0];
  if (!p) return '';
  if (p.cat === 'swim') return `${fmtInt(p.yards)} yd`;
  if (p.cat === 'run') return `${fmt1(p.miles)} mi`;
  if (p.cat === 'bike') return fmtDur(p.minutes);
  if (p.minutes) return fmtDur(p.minutes);
  return '';
}

function chip(s) {
  const cat = s.category;
  const cls = ['chip', `chip--${cat}`];
  if (s.status === 'done') cls.push('is-done');
  if (s.status === 'skipped') cls.push('is-skipped');
  if (isMissed(s)) cls.push('is-missed');
  if (s.flags?.optional) cls.push('is-optional');
  if (s.extra) cls.push('is-extra');
  if (s.moved) cls.push('is-moved');
  const icon = s.status === 'done' ? '✓' : s.status === 'skipped' ? '⤼' : isMissed(s) ? '!' : '';
  const draggable = !READ_ONLY && !s.flags?.locked;
  return `<button type="button" class="${cls.join(' ')}" data-sid="${esc(s.id)}" ${draggable ? 'draggable="true"' : ''}>
    <span class="chip__label">${icon ? `<i>${icon}</i>` : ''}${esc(s.label)}</span>
    <span class="chip__meta">${chipMeta(s)}${rodeOutside(s) ? ' <em class="em-out">OUTSIDE</em>' : outdoorCandidate(s) ? ' <span class="chip__sun" title="Can go outside">☀</span>' : ''}${s.linked.length ? ' <em>STRAVA</em>' : ''}${s.extra ? ' <em>UNPLANNED</em>' : ''}${s.moved ? ' <em>MOVED</em>' : ''}${s.note ? ' <em>NOTE</em>' : ''}</span>
  </button>`;
}

function weekStats(mon) {
  const sun = addDays(mon, 6);
  const inWeek = (s) => s.dateKey >= mon && s.dateKey <= sun;
  const { planned, done } = computeTotals(inWeek);
  const week = planData.weeks.find((w) => w.endKey >= mon && w.startKey <= sun);
  const extras = model.extras.filter(inWeek);
  const row = (cat, label, f) => `<li class="st st--${cat}"><span>${label}</span><b>${f(done[cat])}</b><small>/ ${f(planned[cat])}</small></li>`;
  return `<aside class="wstats">
    <div class="wstats__head"><b>WK ${week?.n ?? '–'}</b><span>${esc(week?.phase || '')}</span></div>
    <ul>
      ${row('swim', 'Swim yd', (t) => fmtInt(t.volume))}
      ${row('bike', 'Bike h', (t) => fmt1(t.hours))}
      ${row('run', 'Run mi', (t) => fmt1(t.volume))}
      ${row('strength', 'Lift', (t) => fmtInt(t.count))}
    </ul>
    ${week?.target ? `<p class="wstats__long">Long run <b>${esc(week.target.longRun)}</b> · Long ride <b>${esc(week.target.longRide)}</b></p>` : ''}
    ${extras.length ? `<p class="wstats__extra">+ ${extras.map((x) => esc(x.label)).join(', ')}</p>` : ''}
    ${week?.target?.notes ? `<p class="wstats__notes">${esc(week.target.notes)}</p>` : ''}
  </aside>`;
}

let showPastWeeks = false;

function renderCalendar() {
  const first = mondayOf(blockConfig.startKey);
  const last = blockConfig.raceKey;
  // Collapse weeks older than last week so the page opens on what matters now.
  const cutoff = READ_ONLY || todayKey > blockConfig.raceKey || showPastWeeks ? first : addDays(mondayOf(clampKey(todayKey)), -7);
  let html = '';
  let hidden = 0;
  for (let mon = first; mon <= last; mon = addDays(mon, 7)) {
    if (mon < cutoff) { hidden++; continue; }
    const days = [];
    for (let i = 0; i < 7; i++) {
      const k = addDays(mon, i);
      const out = k < blockConfig.startKey || k > blockConfig.endKey;
      const d = keyToDate(k);
      const list = model.byDay[k] || [];
      const cls = ['day'];
      if (out) cls.push('day--out');
      if (k === todayKey) cls.push('is-today');
      if (k < todayKey) cls.push('is-past');
      if (k === blockConfig.raceKey) cls.push('is-race');
      days.push(`<div class="${cls.join(' ')}" data-key="${k}">
        <div class="day__head">
          <span class="day__dow">${DOW[i]}</span>
          <span class="day__num">${d.getDate() === 1 || k === first ? `${MON[d.getMonth()]} ` : ''}${d.getDate()}</span>
          ${!out && !READ_ONLY ? `<button type="button" class="day__add" data-action="add" data-key="${k}" aria-label="Add workout on ${fmtDay(k)}">+</button>` : ''}
        </div>
        <div class="day__body">${out ? '<span class="day__fall">fall block</span>' : list.map(chip).join('')}</div>
      </div>`);
    }
    const isCurrent = todayKey >= mon && todayKey <= addDays(mon, 6);
    html += `<section class="week ${isCurrent ? 'is-current' : ''}" data-week="${mon}">
      <div class="week__days">${days.join('')}</div>
      ${weekStats(mon)}
    </section>`;
  }
  const toggle = hidden ? `<button type="button" class="btn btn--ghost show-past" data-action="show-past">Show ${hidden} earlier week${hidden === 1 ? '' : 's'}</button>` : '';
  $('#calendar').innerHTML = toggle + html;
}

// ── Render: info + gear ──────────────────────────────────────────────────────

function phaseRuns() {
  const runs = [];
  for (const w of planData.weeks) {
    const phase = w.phase.split(' / ')[0];
    const lastRun = runs.at(-1);
    if (lastRun && lastRun.phase === phase) { lastRun.end = w.endKey; lastRun.weeks.push(w.n); }
    else runs.push({ phase, start: w.startKey, end: w.endKey, weeks: [w.n] });
  }
  return runs;
}

// ── Test log & derived zones ─────────────────────────────────────────────────

const toSec = (v) => { const m = String(v ?? '').trim().match(/^(\d{1,2}):([0-5]\d(?:\.\d+)?)$/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const mmss = (sec) => { const r = Math.round(sec); return `${Math.floor(r / 60)}:${pad(r % 60)}`; };

function allTests(kind) {
  return [...TEST_HISTORY.map((t) => ({ ...t, seeded: true })), ...state.tests]
    .filter((t) => t.kind === kind)
    .sort((a, b) => a.date.localeCompare(b.date));
}
function currentCss() { const test = allTests('css').at(-1); return { sec: toSec(test?.css) ?? toSec(PLAN_BASIS.css), test }; }
function currentFtp() { const test = allTests('ftp').at(-1); return { w: Number(test?.ftp) || PLAN_BASIS.ftp, test }; }

const paceRange = (css, lo, hi) => `${mmss(css + lo)}–${mmss(css + hi)} / 100 yd`;
const wattRange = (ftp, lo, hi, step = 1) => { const r = (x) => Math.round((ftp * x) / step) * step; return `${r(lo)}–${r(hi)} W`; };

function derivedZoneRows(cat) {
  if (cat === 'swim') {
    const { sec, test } = currentCss();
    return [
      ['CSS', `${mmss(sec)} / 100 yd${test ? ` · ${fmtDay(test.date)}` : ''}`],
      ['Threshold reps', paceRange(sec, -2, 2)],
      ['Fast 50s', paceRange(sec, -8, -5)],
      ['Long continuous', paceRange(sec, 10, 15)],
      ['Easy · WU · CD', paceRange(sec, 18, 25)],
    ];
  }
  if (cat === 'bike') {
    const { w, test } = currentFtp();
    return [
      ['FTP', `${w} W${test ? ` · ${fmtDay(test.date)}` : ''}`],
      ['Z2', wattRange(w, 0.56, 0.75)],
      ['Sweet spot', wattRange(w, 0.88, 0.93)],
      ['Threshold', wattRange(w, 0.95, 1.05)],
      ['Race power', wattRange(w, 0.8, 0.86, 5)],
    ];
  }
  return [];
}

// Workouts quote paces/watts cut from PLAN_BASIS; tell the athlete how to shift them.
function zoneHint(s) {
  if (s.extra) return '';
  const text = s.details || '';
  if (s.category === 'swim' && /\d:\d\d\s*[–-]\s*\d:\d\d/.test(text)) {
    const { sec } = currentCss();
    const d = Math.round(sec - toSec(PLAN_BASIS.css));
    if (d) return `Paces here assume CSS ${PLAN_BASIS.css}. At your current CSS of ${mmss(sec)}, swim them ${Math.abs(d)} s/100 ${d > 0 ? 'slower' : 'faster'}.`;
  }
  if (s.category === 'bike' && /\d+\s*W\b/.test(text)) {
    const { w } = currentFtp();
    if (w !== PLAN_BASIS.ftp) {
      const pct = Math.round((w / PLAN_BASIS.ftp - 1) * 100);
      return `Watts here assume FTP ${PLAN_BASIS.ftp} W. At your current FTP of ${w} W, ride them ${Math.abs(pct)}% ${pct > 0 ? 'higher' : 'lower'}.`;
    }
  }
  return '';
}

const testKindOf = (s) => (s.extra ? null : /FTP test/i.test(s.label) ? 'ftp' : /CSS test/i.test(s.label) ? 'css' : null);

function testList(kind) {
  return `<ol class="tests">${allTests(kind).reverse().map((t, i) => {
    const main = kind === 'css' ? `${t.css} / 100 yd` : `${t.ftp} W`;
    const sub = kind === 'css' ? [t.t400 && `400 in ${t.t400}`, t.t200 && `200 in ${t.t200}`].filter(Boolean).join(' · ') : t.avg20 ? `20-min avg ${t.avg20} W` : '';
    return `<li class="${i === 0 ? 'is-current' : ''}">
      <time>${fmtDay(t.date)}${t.date.slice(0, 4) !== blockConfig.startKey.slice(0, 4) ? ` ’${t.date.slice(2, 4)}` : ''}</time>
      <div><b>${esc(main)}</b>${sub ? ` <span class="muted">${esc(sub)}</span>` : ''}${t.note ? `<small>${esc(t.note)}</small>` : ''}</div>
      ${!t.seeded && !READ_ONLY ? `<button type="button" class="gear-x" data-action="test-remove" data-id="${esc(t.id)}" aria-label="Remove test" title="Remove">×</button>` : ''}
    </li>`;
  }).join('')}</ol>`;
}

function testForm(kind) {
  if (READ_ONLY) return '';
  const time = 'pattern="\\d{1,2}:\\d{2}" inputmode="numeric"';
  const fields = kind === 'css'
    ? `<div class="field-row">
        <label class="field"><span>400 yd TT</span><input name="t400" placeholder="6:40" ${time} /></label>
        <label class="field"><span>200 yd TT</span><input name="t200" placeholder="3:12" ${time} /></label>
      </div>
      <label class="field"><span>Working CSS override <small>(blank = (400 − 200) ÷ 2)</small></span><input name="css" placeholder="1:48" ${time} /></label>`
    : `<div class="field-row">
        <label class="field"><span>20-min avg (W)</span><input name="avg20" type="number" min="50" max="600" placeholder="200" /></label>
        <label class="field"><span>FTP override (W)</span><input name="ftp" type="number" min="50" max="600" placeholder="95% of avg" /></label>
      </div>`;
  return `<details class="test-form" id="test-form-${kind}">
    <summary>Log a ${kind === 'css' ? 'CSS' : 'FTP'} test</summary>
    <form class="form" data-form="test" data-kind="${kind}">
      <label class="field"><span>Date</span><input type="date" name="date" value="${todayKey}" required /></label>
      ${fields}
      <label class="field"><span>Note</span><input name="note" maxlength="160" placeholder="How it felt, pacing, bike…" /></label>
      <div class="btn-row"><button class="btn btn--go" type="submit">Save test</button></div>
    </form>
  </details>`;
}

function saveTest(form) {
  const f = new FormData(form);
  const kind = form.dataset.kind;
  const date = String(f.get('date') || todayKey);
  const note = String(f.get('note') || '').trim();
  const entry = { id: `t-${Date.now().toString(36)}`, kind, date, ...(note ? { note } : {}) };
  if (kind === 'css') {
    const t400 = toSec(f.get('t400')), t200 = toSec(f.get('t200')), override = toSec(f.get('css'));
    let css = override;
    if (css == null) {
      if (t400 == null || t200 == null || t400 <= t200) { toast('Enter both TT times (m:ss), or a working CSS'); return; }
      css = (t400 - t200) / 2;
    }
    Object.assign(entry, { css: mmss(css), ...(t400 != null ? { t400: mmss(t400) } : {}), ...(t200 != null ? { t200: mmss(t200) } : {}) });
  } else {
    const avg20 = Number(f.get('avg20')) || null, override = Number(f.get('ftp')) || null;
    const ftp = override || (avg20 ? Math.round(avg20 * 0.95) : null);
    if (!ftp) { toast('Enter the 20-min average or an FTP'); return; }
    Object.assign(entry, { ftp, ...(avg20 ? { avg20 } : {}) });
  }
  state.tests.push(entry);
  commit();
  toast(kind === 'css' ? `CSS ${entry.css} saved — zones updated` : `FTP ${entry.ftp} W saved — zones updated`);
}

function gotoTestForm(kind, dateKey) {
  closeSheet();
  if (location.hash !== '#info') location.hash = '#info';
  requestAnimationFrame(() => {
    const d = $(`#test-form-${kind}`);
    if (!d) return;
    d.open = true;
    if (dateKey) d.querySelector('[name="date"]').value = dateKey;
    d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

function renderInfo() {
  const totalDays = diffDays(blockConfig.startKey, blockConfig.raceKey) + 1;
  const pctTime = Math.max(0, Math.min(100, (diffDays(blockConfig.startKey, todayKey) / totalDays) * 100));
  const counts = {};
  planData.sessions.forEach((s) => { counts[s.category] = (counts[s.category] || 0) + 1; });
  $('#tab-info').innerHTML = `
  <div class="info-grid">
    <article class="panel race-card">
      <p class="eyebrow">Target race</p>
      <h2>${esc(RACE.name)}</h2>
      <p class="race-card__when">${esc(RACE.dateLabel)} · ${esc(RACE.location)}</p>
      <div class="legs">${RACE.legs.map((l) => `<div class="leg leg--${l.cat}"><b>${l.label}</b><span>${esc(l.dist)}</span><small>${esc(l.note)}</small></div>`).join('')}</div>
      <dl class="facts">${RACE.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    </article>

    <article class="panel">
      <h2>Zones &amp; numbers</h2>
      <div class="zones">${ZONES.map((z) => `<div class="zone zone--${z.cat}"><h3>${z.label}</h3><dl>${[...derivedZoneRows(z.cat), ...z.rows].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`).join('')}</div>
      <p class="fine">Swim and bike zones follow the latest test below. Workouts in the calendar were written for CSS ${PLAN_BASIS.css} and FTP ${PLAN_BASIS.ftp} W; a session's details show the offset when your numbers differ.</p>
    </article>

    <article class="panel" id="test-log">
      <h2>Test log</h2>
      <div class="zones">
        <section class="zone zone--swim"><h3>Swim CSS</h3>${testList('css')}${testForm('css')}</section>
        <section class="zone zone--bike"><h3>Bike FTP</h3>${testList('ftp')}${testForm('ftp')}</section>
      </div>
    </article>

    <article class="panel">
      <h2>The build</h2>
      <p class="fine">${counts.swim + 1} swims · ${counts.bike + 1} rides · ${counts.run + 1} runs · ${counts.strength} lifts across ${planData.weeks.length - 1} weeks + a 3-day on-ramp.</p>
      <div class="build-bar" aria-hidden="true"><i style="width:${pctTime}%"></i></div>
      <ol class="phases">${phaseRuns().map((r) => {
        const now = todayKey >= r.start && todayKey <= r.end;
        const past = todayKey > r.end;
        const wks = r.weeks.filter((n) => n > 0);
        return `<li class="phase ${now ? 'is-now' : ''} ${past ? 'is-past' : ''}">
          <b>${esc(r.phase)}</b>
          <span>${fmtDay(r.start)} – ${fmtDay(r.end)}</span>
          <small>${wks.length ? `Wk ${wks[0]}${wks.length > 1 ? `–${wks.at(-1)}` : ''}` : 'On-ramp'}${now ? ' · now' : ''}</small>
        </li>`;
      }).join('')}</ol>
    </article>

    <article class="panel">
      <h2>Key dates</h2>
      <ul class="keydates">${KEY_DATES.map(([k, t]) => `<li class="${k < todayKey ? 'is-past' : ''}"><time>${fmtDay(k)}</time><span>${esc(t)}</span></li>`).join('')}</ul>
    </article>

    <article class="panel">
      <h2>Weekly shape</h2>
      <dl class="facts">${WEEKLY_SHAPE.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="fine">${esc(WEEKLY_SHAPE.note)}</p>
    </article>

    <article class="panel">
      <h2>Guardrails</h2>
      <dl class="rails">${GUARDRAILS.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    </article>
  </div>

  <h2 class="section-title">Workout types</h2>
  <div class="type-groups">${TYPE_GROUPS.map(([label, cats]) => {
    const list = WORKOUT_TYPES.filter((t) => cats.includes(t.cat) && t.cat !== 'race');
    return `<section class="type-group type-group--${cats[0]}">
      <h3 class="type-group__title">${label}</h3>
      ${list.map((t) => {
        const n = planData.sessions.filter((s) => typeFor(s) === t).length;
        return `<details class="type type--${t.cat}">
          <summary><span class="type__name">${esc(t.name)}</span><span class="type__n">${n}×</span></summary>
          <p>${esc(t.why)}</p>
          <ul>${t.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        </details>`;
      }).join('')}
    </section>`;
  }).join('')}</div>

  <article class="panel">
    <h2>Strength + mobility menus</h2>
    <div class="zones">${Object.entries(STRENGTH).map(([k, list]) => `<div class="zone zone--strength"><h3>${k}</h3><ol>${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`).join('')}</div>
  </article>

  <p class="fine archive-link"><a href="./fall-2026/">Fall 2026 base block (archive) →</a></p>`;
}

const TYPE_GROUPS = [['Swim', ['swim']], ['Bike', ['bike']], ['Run', ['run']], ['Strength &amp; other', ['strength', 'other', 'rest']]];

const typeCache = new Map();
function typeFor(s) {
  const key = s.id;
  if (!typeCache.has(key)) typeCache.set(key, WORKOUT_TYPES.find((t) => t.match(s)) || null);
  return typeCache.get(key);
}

const gearHasItem = (g) => g.items.length > 0;

function allGear() {
  const sections = GEAR.map((sec) => ({
    ...sec,
    groups: sec.groups.map((g) => ({ group: g.group, items: g.items.filter((i) => !state.gearHidden[i.id]).map((i) => ({ ...i })) })),
  }));
  for (const c of state.customGear) {
    const sec = sections.find((x) => x.section === (c.section || 'prep')) || sections[0];
    let g = sec.groups.find((x) => x.group === c.group);
    if (!g) { g = { group: c.group, items: [] }; sec.groups.push(g); }
    g.items.push({ ...c, custom: true });
  }
  return sections;
}

function gearItem(i) {
  const isDone = !!state.gear[i.id]?.done;
  const late = !isDone && i.by && i.by < todayKey;
  return `<li class="gear-item ${isDone ? 'is-done' : ''}">
    <label><input type="checkbox" data-gear="${esc(i.id)}" ${isDone ? 'checked' : ''} ${READ_ONLY ? 'disabled' : ''} />
      <span><b>${esc(i.name)}</b>${i.note ? `<small>${esc(i.note)}</small>` : ''}</span></label>
    ${i.by ? `<span class="by ${late ? 'is-late' : ''}">${fmtDay(i.by).slice(4)}</span>` : ''}
    ${READ_ONLY ? '' : `<button type="button" class="gear-x" data-action="gear-remove" data-id="${esc(i.id)}" ${i.custom ? 'data-custom="1"' : ''} aria-label="Remove ${esc(i.name)}" title="Remove">×</button>`}
  </li>`;
}

function renderGear() {
  const sections = allGear();
  const all = sections.flatMap((sec) => sec.groups.flatMap((g) => g.items));
  const got = all.filter((i) => state.gear[i.id]?.done).length;
  const hiddenN = Object.keys(state.gearHidden).length;
  $('#tab-gear').innerHTML = `
  <article class="panel gear-summary">
    <div class="panel__head"><h2>Gear &amp; logistics</h2><span class="muted">${got} of ${all.length} sorted</span></div>
    <div class="prog__bar prog__bar--big"><i style="width:${all.length ? (got / all.length) * 100 : 0}%"></i></div>
    ${hiddenN && !READ_ONLY ? `<p class="fine">${hiddenN} default item${hiddenN === 1 ? '' : 's'} removed · <button type="button" class="linkish" data-action="gear-restore">Restore</button></p>` : ''}
  </article>
  ${sections.map((sec) => {
    const items = sec.groups.flatMap((g) => g.items);
    const done = items.filter((i) => state.gear[i.id]?.done).length;
    return `<section class="gear-section" data-section="${sec.section}">
      <header class="gear-section__head">
        <div><h2>${esc(sec.label)}</h2><p class="muted">${esc(sec.blurb)}</p></div>
        <span class="muted">${done} / ${items.length}</span>
      </header>
      <div class="gear-grid">${sec.groups.map((g) => {
        const gd = g.items.filter((i) => state.gear[i.id]?.done).length;
        return `<article class="panel gear-group">
          <div class="panel__head"><h3>${esc(g.group)}</h3><span class="muted">${gd}/${g.items.length}</span></div>
          <ul>${[...g.items].sort((a, b) => (a.by || '9').localeCompare(b.by || '9')).map(gearItem).join('')}</ul>
          ${READ_ONLY ? '' : `<form class="gear-add" data-form="gear-add">
            <input type="hidden" name="section" value="${sec.section}" />
            <input type="hidden" name="group" value="${esc(g.group)}" />
            <input name="name" placeholder="Add item…" required maxlength="80" aria-label="Add to ${esc(sec.label)} ${esc(g.group)}" />
            <button class="gear-add__btn" type="submit" aria-label="Add">+</button>
          </form>`}
        </article>`;
      }).join('')}</div>
    </section>`;
  }).join('')}`;
}

// ── Sheet: session detail ────────────────────────────────────────────────────

const sheet = $('#sheet');
let sheetCtx = null;

function openSheet(html, ctx) {
  sheetCtx = ctx;
  $('#sheet-body').innerHTML = html;
  if (!sheet.open) sheet.showModal();
}
function closeSheet() { if (sheet.open) sheet.close(); sheetCtx = null; }

function activityCard(a, { unlink = true } = {}) {
  const rows = [];
  const mins = a.duration / 60;
  if (a.distance) {
    if (a.category === 'swim') {
      const yd = a.distance / M_PER_YD;
      rows.push(['Distance', `${fmtInt(yd)} yd`]);
      if (mins) { const sec = (a.duration / yd) * 100; rows.push(['Pace', `${Math.floor(sec / 60)}:${pad(Math.round(sec % 60))} /100yd`]); }
    } else {
      const mi = a.distance / M_PER_MI;
      rows.push(['Distance', `${fmt1(mi)} mi`]);
      if (mins && a.category === 'bike') rows.push(['Speed', `${fmt1(mi / (mins / 60))} mph`]);
      else if (mins) { const sec = a.duration / mi; rows.push(['Pace', `${Math.floor(sec / 60)}:${pad(Math.round(sec % 60))} /mi`]); }
    }
  }
  if (mins) rows.push(['Moving time', fmtDur(mins)]);
  if (a.avgHr) rows.push(['Heart rate', `${Math.round(a.avgHr)} avg${a.maxHr ? ` · ${Math.round(a.maxHr)} max` : ''}`]);
  if (a.avgWatts) rows.push(['Power', `${Math.round(a.avgWatts)} W avg${a.weightedWatts ? ` · ${Math.round(a.weightedWatts)} W NP` : ''}`]);
  if (a.cadence) rows.push(['Cadence', `${Math.round(a.cadence)}`]);
  if (a.elevationGain) rows.push(['Elevation', `${fmtInt(a.elevationGain * 3.28084)} ft`]);
  if (a.calories) rows.push(['Calories', fmtInt(a.calories)]);
  if (a.deviceName) rows.push(['Device', a.deviceName]);
  const social = [a.kudos != null ? `${a.kudos} kudos` : '', a.comments ? `${a.comments} comment${a.comments === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
  return `<div class="act-card">
    <div class="act-card__head"><span class="badge badge--${a.category}">${esc(a.type)}</span><b>${esc(a.name)}</b></div>
    <p class="muted">${fmtDay(a.dateKey)}${a.startTime ? ` · ${a.startTime.slice(11, 16)}` : ''}</p>
    ${a.description ? `<blockquote class="act-card__desc">${esc(a.description)}</blockquote>` : ''}
    <dl class="act-card__stats">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <div class="act-card__foot">
      ${social ? `<span class="muted">${social}</span>` : ''}
      <a href="https://www.strava.com/activities/${esc(a.id)}" target="_blank" rel="noopener">Open in Strava ↗</a>
      ${unlink && !READ_ONLY ? `<button type="button" class="linkish" data-action="unlink" data-aid="${esc(a.id)}">Unlink</button>` : ''}
    </div>
  </div>`;
}

// ── Strava recap ─────────────────────────────────────────────────────────────
// "Day N of 150:" plus the workout steps, for pasting into a Strava description;
// Strava already has the date, distance, time and pace.

const RECAP_CATS = new Set(['swim', 'bike', 'run', 'strength', 'race']);
const splitClauses = (t) => t.split(/,\s(?![^(]*\))/);
const dropAsides = (t) => t.replace(/\s*\([^()\d]*\)/g, '');
const capFirst = (t) => t && t[0].toUpperCase() + t.slice(1);

function recapLine(raw) {
  let t = dropAsides(String(raw)).split(/\.\s+(?=[A-Z])/)[0];
  t = t.replace(/^.*:\s+(?=[^:]*\d)/, '').split(/\s+—\s+/)[0];
  t = t.replace(/^WU\b/i, 'Warm-up').replace(/^CD\b/i, 'Cool-down');
  t = /^drills?\b/i.test(t) && /\d/.test(t) ? t.replace(/\s*\([^)]*\)/g, '') : t.replace(/\s*\([^()\d]*\)/g, '');
  const [first, ...rest] = splitClauses(t);
  t = [first, ...rest.filter((c) => /\d/.test(c))].join(', ');
  return capFirst(t.replace(/\s{2,}/g, ' ').replace(/[.:,;\s]+$/, '').trim());
}

function recapLines(s) {
  if (s.category === 'strength') {
    const listed = s.details?.match(/:\s*(.+)$/)?.[1];
    if (listed) return splitClauses(listed.split(/\.\s+/)[0]).map(recapLine).filter(Boolean);
    const lib = STRENGTH[s.title.match(/S-FULL-[AB]/)?.[0]] || [];
    return lib.filter((x) => !/^From /.test(x) || s.dateKey >= '2027-03-01').map(recapLine).filter(Boolean);
  }
  const details = dropAsides(s.details || '');
  const stepped = details.includes(' · ');
  const parts = stepped ? details.split(' · ') : details.split(/\.\s+(?=[A-Z])/);
  const lines = parts
    .filter((p) => !/M-RUN|^\s*fallback\b/i.test(p) && !/^optional$/i.test(p.trim()))
    .map(recapLine)
    .filter((l) => l && (stepped || /\d/.test(l)));
  return lines.length ? lines : [capFirst(s.label)].filter(Boolean);
}

function recapDay(dateKey) {
  const total = diffDays(blockConfig.startKey, blockConfig.raceKey) + 1;
  const n = diffDays(blockConfig.startKey, dateKey) + 1;
  return n >= 1 && n <= total ? `Day ${n} of ${total}` : '';
}

function buildRecap(s) {
  if (!s || s.extra || !RECAP_CATS.has(s.category)) return '';
  const lines = recapLines(s);
  if (!lines.length) return '';
  const day = recapDay(s.dateKey);
  return [day && `${day}:`, ...lines.map((l) => `• ${l}`)].filter(Boolean).join('\n');
}

async function copyRecap(id, btn) {
  const text = buildRecap(model.byId[id]);
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) { toast('Couldn’t copy — select the text and copy it'); return; }
  }
  toast('Strava recap copied');
  if (btn) { btn.textContent = 'Copied ✓'; setTimeout(() => { btn.textContent = 'Copy'; }, 1500); }
}

function openSession(id) {
  buildModel();
  const s = model.byId[id];
  if (!s) return;
  const type = s.extra ? null : typeFor(s);
  const statusLabel = s.status === 'done' ? 'Done' : s.status === 'skipped' ? 'Skipped' : isMissed(s) ? 'Missed' : s.dateKey === todayKey ? 'Today' : s.dateKey < todayKey ? '' : 'Planned';
  const acts = s.linked.map(getActivity).filter(Boolean);
  const linkable = READ_ONLY || s.extra || !isTrainable(s) ? [] : [...liveActivities.values()]
    .filter((a) => (!state.activities[a.id] || ['manual', 'ignored'].includes(state.activities[a.id].status)) && Math.abs(diffDays(a.dateKey, s.dateKey)) <= 3)
    .sort((a, b) => scoreMatch(b, s) - scoreMatch(a, s));
  const canEdit = !READ_ONLY && !s.flags?.locked;
  const trainable = isTrainable(s);
  const recap = buildRecap(s);
  const hint = zoneHint(s);
  const testKind = testKindOf(s);
  openSheet(`
    <header class="sheet__head sheet__head--${s.category}">
      <span class="badge badge--${s.category}">${CAT_LABEL[s.category] || s.category}${s.flags?.optional ? ' · optional' : ''}${s.extra ? ' · unplanned' : ''}</span>
      ${statusLabel ? `<span class="tag ${s.status === 'done' ? 'tag--ok' : isMissed(s) ? 'tag--warn' : ''}">${statusLabel}</span>` : ''}
      <h2>${esc(s.title)}</h2>
      <p class="muted">${fmtDay(s.dateKey)}${s.moved ? ` · moved from ${fmtDay(s.origKey)}` : ''}${s.week != null ? ` · Week ${s.week}` : ''}</p>
    </header>
    ${s.details ? `<p class="sheet__details">${esc(s.details)}</p>` : ''}
    ${hint ? `<p class="zone-hint">${esc(hint)}</p>` : ''}
    ${testKind && !READ_ONLY ? `<div class="btn-row"><button type="button" class="btn" data-action="goto-test" data-kind="${testKind}">Log ${testKind === 'css' ? 'CSS' : 'FTP'} result →</button></div>` : ''}
    ${s.parts.length && !s.extra ? `<p class="sheet__plan">Planned: ${s.parts.map((p) => p.cat === 'swim' ? `${fmtInt(p.yards)} yd swim` : p.cat === 'bike' ? `${fmtDur(p.minutes)} bike (≈${fmt1(p.miles)} mi)` : p.cat === 'run' ? `${fmt1(p.miles)} mi run` : p.minutes ? fmtDur(p.minutes) : '').filter(Boolean).join(' + ')}</p>` : ''}
    ${recap ? `<section class="recap" aria-label="Strava recap">
      <div class="recap__head"><span class="sheet__sub">Strava recap</span><button type="button" class="btn btn--ghost recap__copy" data-action="copy-recap">Copy</button></div>
      <pre class="recap__text">${esc(recap)}</pre>
    </section>` : ''}
    ${s.extra && !acts.length ? `<p class="sheet__plan">${s.parts.map((p) => [p.yards ? `${fmtInt(p.yards)} yd` : '', p.miles ? `${fmt1(p.miles)} mi` : '', p.minutes ? fmtDur(p.minutes) : ''].filter(Boolean).join(' · ')).join('')}</p>` : ''}

    ${canEdit && trainable && !s.extra ? `<div class="btn-row">
      <button type="button" class="btn ${s.status === 'done' ? 'btn--go' : ''}" data-action="status" data-status="done">✓ Done</button>
      <button type="button" class="btn ${s.status === 'skipped' ? 'btn--rust' : ''}" data-action="status" data-status="skipped">⤼ Skip</button>
      ${s.status ? `<button type="button" class="btn btn--ghost" data-action="status" data-status="">Reset</button>` : ''}
    </div>` : ''}

    ${isRide(s) && s.status === 'done' && !s.flags?.locked ? `<div class="outdoor-row">
      <span class="move__label">Where</span>
      <div class="seg" role="group" aria-label="Indoor or outdoor">
        <button type="button" ${READ_ONLY ? 'disabled' : ''} data-action="outdoor" data-val="0" class="${rodeOutside(s) ? '' : 'is-on'}">Indoors</button>
        <button type="button" ${READ_ONLY ? 'disabled' : ''} data-action="outdoor" data-val="1" class="${rodeOutside(s) ? 'is-on' : ''}">☀ Outside</button>
      </div>
      ${typeof s.outdoorSet !== 'boolean' && rodeOutside(s) ? '<span class="fine">from Strava</span>' : ''}
    </div>` : ''}
    ${outdoorCandidate(s) ? `<p class="outdoor-hint">☀ Can go outside — counts toward your ${OUTDOOR_RIDE_GOAL} outdoor rides</p>` : ''}

    ${acts.length ? `<h3 class="sheet__sub">From Strava</h3>${acts.map((a) => activityCard(a)).join('')}` : ''}
    ${linkable.length ? `<label class="field"><span>Link a Strava activity</span>
      <select data-action="link-to-session"><option value="">Choose…</option>${linkable.map((a) => `<option value="${a.id}">${fmtDay(a.dateKey)} · ${esc(a.name)} · ${actSummary(a)}</option>`).join('')}</select></label>` : ''}

    ${canEdit ? `<div class="move">
      <span class="move__label">Move</span>
      <button type="button" class="btn btn--ghost" data-action="nudge" data-days="-1">◀ 1 day</button>
      <button type="button" class="btn btn--ghost" data-action="nudge" data-days="1">1 day ▶</button>
      <button type="button" class="btn btn--ghost" data-action="nudge" data-days="2">2 days ▶</button>
      <input type="date" value="${s.dateKey}" min="${blockConfig.startKey}" max="${addDays(blockConfig.raceKey, -1)}" data-action="move-date" aria-label="Move to date" />
      ${s.moved && !s.extra ? `<button type="button" class="linkish" data-action="move-back">Back to ${fmtDay(s.origKey)}</button>` : ''}
    </div>` : ''}

    ${READ_ONLY
      ? (s.note ? `<div class="field"><span>Notes</span><blockquote class="act-card__desc">${esc(s.note)}</blockquote></div>` : '')
      : `<label class="field"><span>Notes</span>
      <textarea rows="3" data-action="note" placeholder="How did it feel? Shins? Fuelling?">${esc(s.note)}</textarea></label>`}

    ${type ? `<details class="howto" ${s.extra ? '' : 'open'}><summary>${esc(type.name)} — how to</summary><p>${esc(type.why)}</p><ul>${type.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></details>` : ''}

    ${s.extra && !READ_ONLY ? `<div class="btn-row"><button type="button" class="btn btn--ghost" data-action="edit-extra">Edit</button><button type="button" class="btn btn--rust" data-action="delete-extra">Delete workout</button></div>` : ''}
  `, { kind: 'session', id });
}

// ── Sheet: add workout + adjust ──────────────────────────────────────────────

function openAddForm({ dateKey, activityId, extraId } = {}) {
  const act = activityId ? getActivity(activityId) : null;
  const existing = extraId ? state.extras[extraId] : null;
  const cat = existing?.cat || (act ? act.category : 'ski');
  const date = existing?.dateKey || act?.dateKey || dateKey || clampKey(todayKey);
  const minutes = existing?.minutes ?? (act ? Math.round(act.duration / 60) : '');
  const dist = existing ? existing.yards || existing.miles || '' : act?.distance ? (act.category === 'swim' ? Math.round(act.distance / M_PER_YD) : Math.round((act.distance / M_PER_MI) * 10) / 10) : '';
  openSheet(`
    <header class="sheet__head"><h2>${existing ? 'Edit workout' : act ? 'Add unplanned activity' : 'Add a workout'}</h2>
      <p class="muted">${act ? `From Strava: ${esc(act.name)}` : 'Ski days, hikes, pickup games, bonus sessions…'}</p></header>
    <form class="form" data-form="add">
      <label class="field"><span>Date</span><input type="date" name="dateKey" value="${date}" min="${blockConfig.startKey}" max="${blockConfig.endKey}" required /></label>
      <fieldset class="field"><legend>Discipline</legend><div class="pills">
        ${ADD_CATS.map((c) => `<label class="pill pill--${c}"><input type="radio" name="cat" value="${c}" ${c === cat ? 'checked' : ''} /><span>${CAT_LABEL[c]}</span></label>`).join('')}
      </div></fieldset>
      <label class="field"><span>Title</span><input name="title" value="${esc(existing?.title || act?.name || '')}" placeholder="e.g. Ski day — Crystal" maxlength="80" /></label>
      <div class="field-row">
        <label class="field"><span>Minutes</span><input type="number" name="minutes" min="0" step="1" value="${minutes}" inputmode="numeric" /></label>
        <label class="field"><span>Distance <small data-unit>${cat === 'swim' ? '(yd)' : '(mi)'}</small></span><input type="number" name="distance" min="0" step="any" value="${dist}" inputmode="decimal" /></label>
      </div>
      <label class="field"><span>Notes</span><textarea name="note" rows="2">${esc(existing?.note || '')}</textarea></label>
      <input type="hidden" name="activityId" value="${esc(activityId || existing?.activityId || '')}" />
      <input type="hidden" name="extraId" value="${esc(extraId || '')}" />
      <div class="btn-row"><button class="btn btn--go" type="submit">${existing ? 'Save' : 'Add to plan'}</button></div>
    </form>`, { kind: 'add' });
}

function saveExtra(form) {
  const f = new FormData(form);
  const cat = f.get('cat');
  const dateKey = clampKey(f.get('dateKey'));
  const minutesRaw = f.get('minutes');
  const dist = Number(f.get('distance')) || 0;
  let minutes = minutesRaw === '' ? null : Number(minutesRaw);
  if (minutes == null) minutes = cat === 'swim' ? (dist / SWIM_YD_PER_HOUR) * 60 : cat === 'run' ? (dist / RUN_MI_PER_HOUR) * 60 : cat === 'bike' ? (dist / BIKE_MPH) * 60 : 0;
  const id = f.get('extraId') || `x-${Date.now().toString(36)}`;
  const activityId = f.get('activityId') || null;
  state.extras[id] = {
    dateKey, cat, title: String(f.get('title') || '').trim() || CAT_LABEL[cat], minutes: Math.round(minutes),
    ...(cat === 'swim' ? { yards: dist } : ['bike', 'run', 'hike'].includes(cat) ? { miles: dist } : {}),
    note: String(f.get('note') || '').trim(), ...(activityId ? { activityId } : {}),
  };
  if (activityId) state.activities[activityId] = { status: 'extra', extraId: id, snapshot: getActivity(activityId) };
  commit();
  return { id, dateKey, cat, isEdit: !!f.get('extraId') };
}

function openAdjust(extraId) {
  buildModel();
  const x = model.byId[extraId];
  const conflicts = (model.byDay[x.dateKey] || []).filter((s) => !s.extra && isTrainable(s) && !s.status && !s.flags?.locked);
  if (!conflicts.length) { closeSheet(); toast(`Added ${x.label} on ${fmtDay(x.dateKey)}`); return; }
  const heavy = ['ski', 'hike', 'other'].includes(x.category) || (x.parts[0]?.minutes || 0) >= 90;
  openSheet(`
    <header class="sheet__head"><h2>Adjust ${fmtDay(x.dateKey)}?</h2>
      <p class="muted">${esc(x.label)} is on the plan. What should happen to the rest of the day?</p></header>
    <form class="form" data-form="adjust">
      ${conflicts.map((s) => {
        const sug = suggestMoveDay(s, x.dateKey);
        const def = heavy ? (sug && (s.category === 'run' || s.category === 'bike' || /long|tempo|pyramid|threshold|test/i.test(s.title)) ? 'move' : 'skip') : 'keep';
        return `<div class="adjust-row chip--${s.category}">
          <b>${esc(s.label)}</b>
          <div class="pills">
            <label class="pill"><input type="radio" name="${s.id}" value="keep" ${def === 'keep' ? 'checked' : ''} /><span>Keep</span></label>
            <label class="pill"><input type="radio" name="${s.id}" value="skip" ${def === 'skip' ? 'checked' : ''} /><span>Skip</span></label>
            ${sug ? `<label class="pill"><input type="radio" name="${s.id}" value="move:${sug}" ${def === 'move' ? 'checked' : ''} /><span>Move → ${fmtDay(sug)}</span></label>` : ''}
          </div>
        </div>`;
      }).join('')}
      <div class="btn-row"><button class="btn btn--go" type="submit">Apply</button><button class="btn btn--ghost" type="button" data-action="close">Leave as is</button></div>
    </form>`, { kind: 'adjust', id: extraId });
}

function applyAdjust(form) {
  const f = new FormData(form);
  let moved = 0, skipped = 0;
  for (const [sid, val] of f.entries()) {
    if (val === 'skip') { sessionState(sid).status = 'skipped'; skipped++; }
    else if (val.startsWith('move:')) { sessionState(sid).dateKey = val.slice(5); moved++; }
  }
  commit();
  closeSheet();
  toast(`Plan adjusted${moved ? ` · ${moved} moved` : ''}${skipped ? ` · ${skipped} skipped` : ''}`);
}

// ── Toasts ───────────────────────────────────────────────────────────────────

function toast(msg, action) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) el.querySelector('button').addEventListener('click', () => { action.run(); el.remove(); });
  $('#toasts').append(el);
  setTimeout(() => el.remove(), action ? 6000 : 3000);
}

// ── Render all + tabs ────────────────────────────────────────────────────────

function renderAll() {
  buildModel();
  renderHeader();
  renderToday();
  renderProgress();
  renderInbox();
  renderCalendar();
  renderInfo();
  renderGear();
  if (sheet.open && sheetCtx?.kind === 'session' && model.byId[sheetCtx.id]) {
    const scroll = $('#sheet-body').scrollTop;
    openSession(sheetCtx.id);
    $('#sheet-body').scrollTop = scroll;
  }
}

function showTab() {
  const tab = (location.hash || '#calendar').slice(1);
  const valid = ['calendar', 'info', 'gear'].includes(tab) ? tab : 'calendar';
  document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== valid; });
  document.querySelectorAll('[data-tab]').forEach((a) => a.classList.toggle('is-active', a.dataset.tab === valid));
  if (valid !== 'calendar') window.scrollTo(0, 0);
}

function jumpToToday(smooth = true) {
  const key = clampKey(todayKey);
  const row = document.querySelector(`[data-week="${mondayOf(key)}"]`);
  row?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

// ── Events ───────────────────────────────────────────────────────────────────

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action], [data-sid], [data-progress-mode]');
  if (!t) return;
  if (t.dataset.progressMode) { state.ui.progressMode = t.dataset.progressMode; READ_ONLY ? renderProgress() : commit(); return; }
  const action = t.dataset.action;
  if (!action && t.dataset.sid) { openSession(t.dataset.sid); return; }
  const sid = sheetCtx?.id;
  switch (action) {
    case 'add': openAddForm({ dateKey: t.dataset.key }); break;
    case 'link': linkActivity(t.dataset.aid, t.dataset.sid); commit(); toast('Matched'); break;
    case 'ignore': state.activities[t.dataset.aid] = { status: 'ignored', snapshot: getActivity(t.dataset.aid) }; commit(); break;
    case 'unignore-all':
      for (const [aid, e2] of Object.entries(state.activities)) if (e2.status === 'ignored') state.activities[aid] = { status: 'manual' };
      commit(); break;
    case 'add-from-activity': openAddForm({ activityId: t.dataset.aid }); break;
    case 'unlink': unlinkActivity(t.dataset.aid); commit(); toast('Unlinked — back in the inbox'); break;
    case 'status': setStatus(sid, t.dataset.status || null); break;
    case 'outdoor': setOutdoor(sid, t.dataset.val === '1'); break;
    case 'today-outdoor': setOutdoor(t.dataset.id, t.dataset.val === '1'); break;
    case 'nudge': moveSession(sid, addDays(model.byId[sid].dateKey, Number(t.dataset.days))); break;
    case 'move-back': moveSession(sid, model.byId[sid].origKey); break;
    case 'delete-extra': {
      const x = state.extras[sid];
      if (x?.activityId) state.activities[x.activityId] = { status: 'manual', snapshot: getActivity(x.activityId) };
      delete state.extras[sid]; closeSheet(); commit(); toast('Workout deleted'); break;
    }
    case 'edit-extra': openAddForm({ extraId: sid }); break;
    case 'gear-remove':
      if (t.dataset.custom) state.customGear = state.customGear.filter((g) => g.id !== t.dataset.id);
      else state.gearHidden[t.dataset.id] = true;
      delete state.gear[t.dataset.id]; commit(); break;
    case 'gear-restore': state.gearHidden = {}; commit(); break;
    case 'today-status': setStatus(t.dataset.id, t.dataset.status || null); break;
    case 'copy-recap': copyRecap(sid, t); break;
    case 'test-remove': state.tests = state.tests.filter((x) => x.id !== t.dataset.id); commit(); toast('Test removed'); break;
    case 'goto-test': gotoTestForm(t.dataset.kind, model.byId[sid]?.dateKey); break;
    case 'close': closeSheet(); break;
    case 'show-past': showPastWeeks = true; renderCalendar(); break;
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.matches('[data-gear]')) {
    if (t.checked) state.gear[t.dataset.gear] = { done: true, at: todayKey }; else delete state.gear[t.dataset.gear];
    commit();
  } else if (t.matches('[data-action="link-select"]') && t.value) {
    linkActivity(t.dataset.aid, t.value); commit(); toast('Matched');
  } else if (t.matches('[data-action="link-to-session"]') && t.value) {
    linkActivity(t.value, sheetCtx.id); commit(); toast('Linked');
  } else if (t.matches('[data-action="move-date"]') && t.value) {
    moveSession(sheetCtx.id, t.value);
  } else if (t.matches('[data-action="note"]')) {
    const id = sheetCtx.id;
    if (state.extras[id]) state.extras[id].note = t.value.trim(); else sessionState(id).note = t.value.trim();
    commit({ render: false });
    buildModel();
    renderCalendar();
  } else if (t.matches('[data-form="add"] [name="cat"]')) {
    const unit = t.form.querySelector('[data-unit]');
    unit.textContent = t.value === 'swim' ? '(yd)' : '(mi)';
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  if (form.dataset.form === 'add') {
    const { id, isEdit } = saveExtra(form);
    if (isEdit) { closeSheet(); toast('Saved'); } else openAdjust(id);
  } else if (form.dataset.form === 'adjust') applyAdjust(form);
  else if (form.dataset.form === 'test') saveTest(form);
  else if (form.dataset.form === 'gear-add') {
    const f = new FormData(form);
    const name = String(f.get('name')).trim();
    if (!name) return;
    state.customGear.push({ id: `c-${Date.now().toString(36)}`, name, section: f.get('section'), group: f.get('group') });
    commit();
    document.querySelector(`[data-section="${f.get('section')}"] [name="group"][value="${CSS.escape(f.get('group'))}"]`)?.form.querySelector('[name="name"]').focus();
  }
});

sheet.addEventListener('close', () => { sheetCtx = null; });
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });

// Desktop drag-and-drop
const cal = $('#calendar');
cal.addEventListener('dragstart', (e) => {
  const c = e.target.closest('.chip[draggable="true"]');
  if (!c) return;
  e.dataTransfer.setData('text/plain', c.dataset.sid);
  e.dataTransfer.effectAllowed = 'move';
  c.classList.add('is-dragging');
});
cal.addEventListener('dragend', (e) => {
  e.target.closest?.('.chip')?.classList.remove('is-dragging');
  cal.querySelectorAll('.is-drop').forEach((d) => d.classList.remove('is-drop'));
});
cal.addEventListener('dragover', (e) => {
  const day = e.target.closest('.day:not(.day--out)');
  if (!day || READ_ONLY || day.dataset.key >= blockConfig.raceKey) return;
  e.preventDefault();
  cal.querySelectorAll('.is-drop').forEach((d) => d !== day && d.classList.remove('is-drop'));
  day.classList.add('is-drop');
});
cal.addEventListener('drop', (e) => {
  const day = e.target.closest('.day:not(.day--out)');
  const id = e.dataTransfer.getData('text/plain');
  if (!day || !id) return;
  e.preventDefault();
  moveSession(id, day.dataset.key);
});

// ── Theme (system / light / dark) ────────────────────────────────────────────

const THEME_KEY = 'vic27:theme';
const THEME_ORDER = ['system', 'light', 'dark'];
const THEME_ICON = {
  system: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.75" y="2.75" width="12.5" height="8.5" rx="1.25"/><path d="M5.5 14h5M8 11.25V14"/></svg>',
  light: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"/></svg>',
  dark: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z"/></svg>',
};
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const readThemePref = () => { try { return localStorage.getItem(THEME_KEY) || 'system'; } catch { return 'system'; } };
function applyTheme(pref = readThemePref()) {
  const dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]')?.setAttribute('content', dark ? '#010409' : '#ffffff');
  const btn = $('#theme-toggle');
  const next = THEME_ORDER[(THEME_ORDER.indexOf(pref) + 1) % THEME_ORDER.length];
  btn.innerHTML = THEME_ICON[pref];
  btn.title = `Theme: ${pref} (click for ${next})`;
  btn.setAttribute('aria-label', btn.title);
}
$('#theme-toggle').addEventListener('click', () => {
  const pref = THEME_ORDER[(THEME_ORDER.indexOf(readThemePref()) + 1) % THEME_ORDER.length];
  try { localStorage.setItem(THEME_KEY, pref); } catch { /* private mode */ }
  applyTheme(pref);
});
darkQuery.addEventListener('change', () => applyTheme());
applyTheme();

$('#jump-today').addEventListener('click', () => jumpToToday());
$('#add-workout').addEventListener('click', () => openAddForm({}));
$('#add-workout').hidden = READ_ONLY;
window.addEventListener('hashchange', showTab);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullCloud(); });

// ── Debug hook (?debug=1): local-only state, fake activities, fake today ─────

if (DEBUG) {
  window.vicDebug = {
    get state() { return state; },
    get model() { return buildModel(); },
    addActivities(list) {
      for (const a of list) { const act = normalizeActivity(a); liveActivities.set(act.id, act); }
      autoMatch(); commit();
    },
    setToday(k) { todayKey = k; renderAll(); },
    reset() { state = emptyState(); localStorage.removeItem(STORAGE_KEY); renderAll(); },
  };
}

// ── Boot ─────────────────────────────────────────────────────────────────────

async function boot() {
  if (CLOUD) api.initializeAPI(blockConfig.userId);
  showTab();
  renderAll();
  await pullCloud();
  await loadActivities();
  buildModel();
  const snap = refreshSnapshots();
  const matched = autoMatch();
  if ((snap || matched) && !READ_ONLY) commit(); else renderAll();
  if (matched) toast('New Strava activities matched');
}

boot();
