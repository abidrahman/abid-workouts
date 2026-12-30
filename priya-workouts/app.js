import {
  calendar, dateKey, exercises, firstDate, lastDate, lastEntry, liftHistory, movesFromOrders, scheduledWorkouts, scheduleWeeks,
} from './plan.js';
import { enableDrag } from './drag.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}" /></svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);
const fmt = (date, options) => date.toLocaleDateString('en-US', options);
const shortDate = date => fmt(date, { month: 'short', day: 'numeric' });
const fullDate = date => fmt(date, { weekday: 'long', month: 'long', day: 'numeric' });
const sheet = $('dialog');
const storageKey = 'priya:2027:workouts';
let state = { moves: {}, logs: {} };
let sessions = scheduledWorkouts(state.moves);
let canWrite = true;

function warnStorage(error) {
  console.error('Workout storage:', error);
  $('.notice').textContent = 'Cannot save to this browser. Changes are temporary. Check your site storage settings.';
  $('.notice').hidden = false;
}

try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored !== null) {
    if (!(stored.moves || stored.orders) || !stored.logs) throw new Error('Missing calendar data');
    const moves = stored.moves ?? movesFromOrders(stored.orders);
    sessions = scheduledWorkouts(moves);
    state = { moves, logs: stored.logs };
  }
} catch (error) {
  canWrite = false; // Do not overwrite unreadable logs.
  warnStorage(error);
}

function save() {
  if (canWrite) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      $('.notice').hidden = true;
    } catch (error) {
      warnStorage(error);
    }
  }
  renderStatus();
}

function renderStatus() {
  const status = $('#save-status');
  const invalid = $('.exercise input:invalid');
  status.classList.toggle('error', !$('.notice').hidden || !!invalid);
  status.textContent = !$('.notice').hidden ? 'Not saved · storage unavailable'
    : invalid ? 'Check the highlighted set. Invalid values aren’t saved.' : 'Saved in this browser';
}

const planDays = new Map(calendar.flat().map(day => [dateKey(day.date), day]));
let weeks = scheduleWeeks(sessions);
let today = dateKey(new Date());
let weekIndex = weekOf(today);
let selected;
const labels = { strength: 'Strength', run: 'Run', stairs: 'StairMaster' };
const sessionsOn = key => sessions.filter(session => session.key === key);

function weekOf(key) {
  const index = weeks.findIndex(week => dateKey(week.at(-1)) >= key);
  return index < 0 ? weeks.length - 1 : index;
}

function workoutCard(session, featured = false) {
  const { date, key, workout } = session;
  const done = state.logs[workout.id]?.done;
  const when = featured ? 'Today' : fmt(date, { weekday: 'short' });
  const preview = workout.moves?.map(move =>
    `<span class="prescription">${move.label}<b>${move.sets} × ${move.reps}</b></span>`
  ).join('') ?? workout.focus;
  return `<button class="card ${workout.kind} ${featured ? '' : 'chip'}" data-date="${key}" data-session="${sessions.indexOf(session)}">
    <span class="card-top">
      <span class="illustration">${icon(workout.kind)}</span>
      <span class="card-copy">
        <span class="eyebrow">${when} · ${shortDate(date)} · ${workout.minutes} min</span>
        <strong>${workout.title}</strong>
        <span class="action">${done ? `${icon('check')} Done · View log` : workout.moves ? 'Open workout & log sets' : 'Open workout'}</span>
      </span>
      <span class="rainbow" aria-hidden="true"></span>
      <span class="circle">${icon('arrow')}</span>
    </span>
    ${featured ? `<span class="preview">${preview}</span>` : ''}
  </button>`;
}

function restLabel(key) {
  const day = planDays.get(key);
  if (day?.away) return 'Time off';
  if (day && !day.workout) return 'Active recovery';
  return 'No workout scheduled';
}

function renderToday() {
  const list = sessionsOn(today);
  $('#today-workouts').hidden = !list.length && !planDays.has(today);
  $('#today-workouts').innerHTML = list.length ? list.map(session => workoutCard(session, true)).join('') :
    `<p class="rest">${icon('rest')} Today · ${shortDate(new Date())} · ${restLabel(today)}</p>`;
}

function renderWeek(index) {
  weekIndex = index;
  const week = weeks[index];
  const first = week[0];
  const last = week.at(-1);
  $('#month').textContent = first.getMonth() === last.getMonth()
    ? fmt(first, { month: 'long' })
    : `${fmt(first, { month: 'short' })}–${fmt(last, { month: 'short' })}`;
  $('#weeks').value = index;
  $('#previous').disabled = index === 0;
  $('#next').disabled = index === weeks.length - 1;
  $('#today').hidden = today < firstDate || today > lastDate || weekOf(today) === index;
  const dates = [];
  const cards = [];
  for (const date of week) {
    const key = dateKey(date);
    const list = sessionsOn(key);
    const done = list.length && list.every(s => state.logs[s.workout.id]?.done);
    const label = list.map(s => s.workout.title).join(', ') || restLabel(key);
    dates.push(`<button class="day" data-date="${key}" ${list.length ? '' : 'disabled'}
        aria-label="${fullDate(date)}, ${label}${done ? ', done' : ''}" ${key === today ? 'aria-current="date"' : ''}>
      <span>${fmt(date, { weekday: 'narrow' })}</span>
      <strong>${date.getDate()}</strong>
      ${done ? icon('check') : `<i class="${list[0]?.workout.kind ?? ''}"></i>`}
    </button>`);
    if (list.length) cards.push(...list.map(session => workoutCard(session)));
    else cards.push(`<div class="day rest" data-date="${key}">${icon('rest')} ${shortDate(date)} · ${label}</div>`);
  }
  $('#dates').innerHTML = dates.join('');
  $('#workouts').innerHTML = cards.join('');
}

function renderCalendar() {
  renderToday();
  $('#weeks').innerHTML = weeks.map((week, i) => {
    const number = i + (weeks[0].length === 7 ? 1 : 0);
    const prefix = week.length === 7 ? `Week ${number} · ` : '';
    const range = week.length > 1 ? ` – ${shortDate(week.at(-1))}` : '';
    return `<option value="${i}">${prefix}${shortDate(week[0])}${range}</option>`;
  }).join('');
  renderWeek(weekIndex);
}

$('#previous').onclick = () => renderWeek(weekIndex - 1);
$('#next').onclick = () => renderWeek(weekIndex + 1);
$('#weeks').onchange = event => renderWeek(Number(event.target.value));
$('#today').onclick = () => renderWeek(weekOf(today));
$('#calendar').onclick = event => {
  const button = event.target.closest('button[data-date]');
  if (!button) return;
  selected = button.dataset.session === undefined
    ? sessions.findIndex(session => session.key === button.dataset.date)
    : Number(button.dataset.session);
  openWorkout();
};

document.addEventListener('visibilitychange', () => {
  const key = dateKey(new Date());
  if (document.hidden || key === today) return;
  if (weekIndex === weekOf(today)) weekIndex = weekOf(key);
  today = key;
  renderCalendar();
});

function setRow(move, i, set = {}) {
  const label = `${move.label}, set ${i + 1}`;
  return `<div class="set-row" data-set="${i}">
    <span>${i + 1}</span>
    <input type="number" inputmode="decimal" min="0" step="any" data-field="weight"
      aria-label="${label}, ${move.unit}" value="${esc(set?.weight)}" />
    <input type="number" inputmode="numeric" min="1" step="1" data-field="reps"
      aria-label="${label}, reps" value="${esc(set?.reps)}" />
  </div>`;
}

function previousSets(move) {
  const entry = lastEntry(sessions, state.logs, selected, move.key);
  if (!entry) return '';
  const sets = entry.sets.filter(set => set?.weight || set?.reps);
  return `<div class="previous"><strong>Last time · ${shortDate(entry.date)}</strong>
    ${sets.length ? `<p>${move.unit} × reps: ${formatSets(sets)}</p>` : ''}
    ${entry.note ? `<p>${esc(entry.note)}</p>` : ''}</div>`;
}

function exercise(move, entry, index) {
  const sets = entry?.sets ?? [];
  return `<section class="exercise" data-exercise="${move.key}">
    <h3>${index + 1}. ${move.label}</h3>
    <strong class="target">${move.sets} × ${move.reps} &nbsp;·&nbsp; Rest ${move.rest}</strong>
    <p>${move.cue}</p>
    ${previousSets(move)}
    <div class="set-row headings"><span>Set</span><span>${move.unit}</span><span>Reps</span></div>
    <div class="sets">${Array.from({ length: Math.max(move.sets, sets.length) }, (_, i) => setRow(move, i, sets[i])).join('')}</div>
    <button class="add" type="button">+ Add set</button>
    <input class="note" type="text" placeholder="Exercise note (optional)" aria-label="${move.label} note" value="${esc(entry?.note)}" />
  </section>`;
}

function openWorkout() {
  const { date, key, workout } = sessions[selected];
  const log = state.logs[workout.id] ?? {};
  const previous = lastEntry(sessions, state.logs, selected);
  $('#workout-date').textContent = `${fullDate(date)} · ${labels[workout.kind]} · ${workout.minutes} min`;
  $('#workout-title').textContent = workout.title;
  $('#details').innerHTML = `
    <details>
      <summary>Move or swap</summary>
      <div class="swap">
        <input id="destination" type="date" aria-label="Destination date" min="${firstDate}" max="${lastDate}" value="${key}" required />
        <button id="move" disabled>Move</button>
      </div>
      <div id="alternatives"></div>
    </details>
    <div class="instructions">
      <p><strong>Warm-up</strong> ${workout.warmup}</p>
      <p><strong>${workout.moves ? 'Today’s focus' : 'Main set'}</strong> ${workout.focus}</p>
      ${previous ? `<div class="previous"><strong>Previous workout note · ${shortDate(previous.date)}</strong><p>${esc(previous.note)}</p></div>` : ''}
    </div>
    ${(workout.moves ?? []).map((move, i) => exercise(move, log.exercises?.[move.key], i)).join('')}
    <p><strong>Cool-down</strong> ${workout.cooldown}</p>
    <label for="notes">Workout notes (optional)</label>
    <textarea id="notes" rows="2" placeholder="How did it feel?">${esc(log.note)}</textarea>`;
  $('#done').textContent = log.done ? 'Undo done' : 'Mark done';
  $('#destination').oninput = event => {
    const target = event.target.value;
    const disabled = !event.target.validity.valid || key === target;
    $('#move').disabled = disabled;
    $('#alternatives').innerHTML = disabled ? '' : sessionsOn(target).map(other =>
      `<button data-swap="${sessions.indexOf(other)}">Swap with ${other.workout.title}</button>`
    ).join('');
  };
  $('#move').onclick = () => moveWorkout(selected, $('#destination').value);
  renderStatus();
  sheet.showModal();
  sheet.scrollTop = 0;
}

function currentLog() {
  const { id } = sessions[selected].workout;
  return state.logs[id] ??= { exercises: {} };
}

$('#details').oninput = event => {
  const field = event.target;
  if (field.id === 'destination') return;
  if (!field.validity.valid) {
    renderStatus();
    return;
  }
  const log = currentLog();
  if (field.id === 'notes') {
    log.note = field.value;
  } else {
    const key = field.closest('.exercise').dataset.exercise;
    const entry = log.exercises[key] ??= { sets: [] };
    if (field.classList.contains('note')) {
      entry.note = field.value;
    } else {
      const i = Number(field.closest('[data-set]').dataset.set);
      const set = entry.sets[i] ??= {};
      set[field.dataset.field] = field.value;
    }
  }
  save();
};

$('#details').onclick = event => {
  if (event.target.matches('[data-swap]')) {
    const other = sessions[Number(event.target.dataset.swap)];
    moveWorkout(selected, other.key, other);
    return;
  }
  if (!event.target.matches('.add')) return;
  const section = event.target.closest('.exercise');
  const move = sessions[selected].workout.moves.find(m => m.key === section.dataset.exercise);
  const rows = section.querySelector('.sets');
  rows.insertAdjacentHTML('beforeend', setRow(move, rows.childElementCount));
  rows.lastElementChild.querySelector('input').focus();
};

let feedbackTimer;
function applyMoves(moves, key, id) {
  sessions = scheduledWorkouts(moves);
  state.moves = moves;
  weeks = scheduleWeeks(sessions);
  weekIndex = weekOf(key);
  selected = sessions.findIndex(session => session.workout.id === id);
  save();
  if (sheet.open) sheet.close();
  else renderCalendar();
}

function moveWorkout(index, target, other) {
  if (sheet.open && $('#details input:invalid')) return $('#details input:invalid').reportValidity();
  const { key, workout } = sessions[index];
  if (key === target) return;
  const previous = state.moves;
  const moves = { ...previous, [workout.id]: target };
  if (other) moves[other.workout.id] = key;
  applyMoves(moves, target, workout.id);
  const feedback = $('#feedback');
  feedback.hidden = false;
  $('#feedback span').textContent = `${other ? 'Swapped' : 'Moved'} ${workout.title} to ${shortDate(sessions[selected].date)}`;
  $('#feedback button').onclick = () => {
    applyMoves(previous, key, workout.id);
    feedback.hidden = true;
  };
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 7000);
}

enableDrag($('#week'), (index, target, otherIndex) => moveWorkout(index, target, sessions[otherIndex]));

$('#done').onclick = () => {
  if ($('.exercise input:invalid')) return $('.exercise input:invalid').reportValidity();
  const log = currentLog();
  log.done = !log.done;
  save();
  sheet.close();
};
$('#close').onclick = () => sheet.close();
sheet.onclose = () => {
  renderCalendar();
  if (!$('#info').hidden) renderProgress();
  $(`[data-session="${selected}"]`)?.focus({ preventScroll: true });
};

function formatSets(sets) {
  return sets.map(set => `${esc(set.weight || '–')} × ${esc(set.reps || '–')}`).join(' · ');
}

function trend(entries, unit) {
  if (!entries.length) return '<p>Enter both weight and reps to see the trend.</p>';
  const summary = ({ date, best }) => `<strong>${esc(best.weight)} ${unit} × ${esc(best.reps)}</strong><br>${shortDate(date)}`;
  if (entries.length === 1) return `<p>${summary(entries[0])}</p><p>Log another session to see your trend.</p>`;
  const weights = entries.map(entry => Number(entry.best.weight));
  const high = Math.max(...weights);
  const low = Math.min(...weights);
  const points = weights.map((weight, i) => {
    const x = 6 + 388 * i / (weights.length - 1);
    const y = high === low ? 40 : 8 + 64 * (high - weight) / (high - low);
    return `${x},${y}`;
  });
  return `<div class="trend">
    <span>First<br>${summary(entries[0])}</span>
    <span>Latest<br>${summary(entries.at(-1))}</span>
    <svg viewBox="0 0 400 80" aria-hidden="true">
      <polyline points="${points.join(' ')}" />
      ${points.map(point => `<circle transform="translate(${point})" r="4" />`).join('')}
    </svg>
  </div>`;
}

$('#lift').innerHTML = Object.entries(exercises).map(([key, [name]]) =>
  `<option value="${key}">${name}</option>`
).join('');
$('#lift').onchange = renderProgress;

function renderProgress() {
  const key = $('#lift').value;
  const history = liftHistory(sessions, state.logs, key);
  if (!history.length) {
    $('#history').innerHTML = '<p>No sets logged for this lift yet. Open a strength workout on the calendar to record weights and reps.</p>';
    return;
  }
  const pull = key === 'pull';
  const unit = pull ? 'lb assist' : exercises[key][3] ?? 'lb';
  $('#history').innerHTML = `
    <p>${pull ? 'Lowest assistance per session. Less support at the same reps means progress.' : 'Heaviest set per session. Compare reps as well as weight.'}</p>
    ${trend(history.filter(entry => entry.best), unit)}
    <details>
      <summary>All sets · ${history.length} ${history.length === 1 ? 'session' : 'sessions'}</summary>
      <p>${unit} × reps</p>
      ${history.reverse().map(entry => `<div class="history-row">
        <b>${shortDate(entry.date)}</b><span>${formatSets(entry.sets)}${entry.note ? `<br>${esc(entry.note)}` : ''}</span>
      </div>`).join('')}
    </details>`;
}

function showTab() {
  const info = location.hash === '#info';
  $('#info').hidden = !info;
  $('#calendar').hidden = info;
  if (info) {
    const hasHistory = key => liftHistory(sessions, state.logs, key).length > 0;
    if (!hasHistory($('#lift').value)) $('#lift').value = Object.keys(exercises).find(hasHistory) ?? 'pull';
    renderProgress();
  }
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === (info ? '#info' : '#calendar')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', showTab);
renderCalendar();
showTab();
