import assert from 'node:assert/strict';
import test from 'node:test';
import { plannedSessionsByDate, workoutLibraryByKey } from '../plan.js';
import { planData } from '../victoria-prep/plan-data.js';
import { calendar, dateKey, defaultWeight, lastEntry, liftHistory, movesFromOrders, scheduledWorkouts, scheduleWeeks } from './plan.js';

const [kickoff, ...training] = calendar;

test('kickoff crosses New Year with Abid’s January 1 lift and a recovery weekend', () => {
  assert.equal(dateKey(kickoff[0].date), '2026-12-28');
  assert.deepEqual(kickoff.map(day => day.workout?.name),
    [undefined, undefined, undefined, 'hinge', 'backArms', 'ski', 'mobility']);
  const [abid] = plannedSessionsByDate[dateKey(kickoff[4].date)];
  const friday = kickoff[4].workout;
  assert.equal(abid.title, 'Back & Arms');
  assert.equal(friday.title, abid.title);
  assert.ok(friday.moves.every(move => move.group === 'upper'));
  assert.match(friday.finisher.cue, /seated arm bike/);
  const targets = workoutLibraryByKey[abid.libraryKey].exercises.slice(1);
  assert.equal(friday.moves.length, targets.length);
  friday.moves.forEach((move, i) => {
    assert.ok(targets[i].includes(`${move.sets} × ${move.reps}`), targets[i]);
    assert.ok(targets[i].toLowerCase().includes(move.label.replace('Assisted ', '').toLowerCase()), targets[i]);
  });
  assert.equal(kickoff[6].workout.finisher, undefined);
});

test('week navigation includes kickoff and only adds the final partial week if used', () => {
  const sessions = scheduledWorkouts({});
  const weeks = scheduleWeeks(sessions);
  assert.deepEqual(weeks, calendar.map(week => week.map(day => day.date)));
  const extended = scheduleWeeks(scheduledWorkouts({ [sessions[0].workout.id]: '2027-05-31' }));
  assert.deepEqual(extended.at(-1).map(dateKey), ['2027-05-31']);
  assert.deepEqual(extended.slice(0, -1), weeks);
});

test('every available weekday has one session, excluding Victoria travel and skiing dates', () => {
  const away = new Set(planData.sessions.filter(s => ['ski', 'travel'].includes(s.category)).map(s => s.dateKey));
  const days = training.flat();
  const date = new Date(`${planData.startKey}T12:00:00`);
  for (const day of days) {
    assert.deepEqual(day.date, date);
    const key = date.toLocaleDateString('sv-SE');
    const available = date.getDay() > 0 && date.getDay() < 6 && !away.has(key);
    assert.equal(Boolean(day.workout), available, key);
    if (available) assert.ok(day.workout.minutes > 0 && day.workout.minutes <= 70);
    date.setDate(date.getDate() + 1);
  }
  assert.equal(days.at(-1).date.toLocaleDateString('sv-SE'), planData.endKey);
});

test('training weeks balance working sets and preserve two pull-up days, including short weeks', () => {
  for (const week of training) {
    const sessions = week.map(d => d.workout).filter(Boolean);
    if (!sessions.length) continue;
    assert.equal(sessions.filter(s => s.kind === 'run' || s.kind === 'walk').length, 1);
    assert.equal(sessions.filter(s => s.kind === 'stairs').length, sessions.length === 5 ? 1 : 0);
    const lifts = sessions.filter(s => s.kind === 'strength');
    assert.equal(lifts.length, 3);
    assert.equal(lifts.filter(s => s.moves[0].key === 'pull').length, 2);
    const moves = lifts.flatMap(s => s.moves);
    const sets = group => moves.filter(m => m.group === group).reduce((sum, m) => sum + m.sets, 0);
    assert.ok(sets('upper') > 0);
    assert.equal(sets('upper'), sets('lower'));
  }
});

test('Rainier preparation builds uphill time, then load, without adding a second session', () => {
  const sessions = scheduledWorkouts({});
  const climbs = sessions.filter(s => s.workout.kind === 'stairs');
  assert.ok(climbs.every(({ workout: w }) => w.minutes >= 40 && w.minutes <= 60 && w.loaded <= w.minutes - 10));
  assert.ok(climbs.filter(s => s.key < '2027-04-01').every(s => !s.workout.pack && !s.workout.loaded));
  const weighted = climbs.filter(s => s.workout.pack);
  assert.ok(weighted.length > 1 && weighted.every(s => s.workout.loaded > 0));
  assert.ok(weighted.at(-1).workout.pack > weighted[0].workout.pack);
  const walks = sessions.filter(s => s.workout.kind === 'walk');
  assert.ok(walks.length > 1 && sessions.some(s => s.workout.kind === 'run'));
  assert.ok(walks.every(s => /30 min.*15%.*3 mph/.test(s.workout.focus)));
  const lifts = sessions.map(s => s.workout).filter(w => w.kind === 'strength');
  assert.ok(lifts.every(w => w.minutes >= 60 && w.minutes <= 70 && w.finisher.minutes >= 15 && w.finisher.minutes <= 20));
  assert.ok(lifts.some(w => w.name === 'squat' && w.moves.some(m => m.key === 'step')));
});

test('old weekly swaps retain dates and logs, skipping empty or future entries', () => {
  const moves = movesFromOrders({ 0: [4, 1, 2, 3, 0, 5, 6] });
  assert.equal(moves['2027-01-04:squat'], '2027-01-08');
  const days = scheduledWorkouts(moves).filter(day => day.key >= planData.startKey);
  const first = { sets: [{ weight: '30', reps: '5' }], note: 'Slow lower' };
  const later = { sets: [{ weight: '0', reps: '1' }] };
  const logs = {
    [training[0][4].workout.id]: { exercises: { pull: first } },
    [training[0][0].workout.id]: { exercises: { pull: later }, note: 'Felt good' },
    [training[1][0].workout.id]: { exercises: { pull: { sets: [null, { weight: '', reps: '' }] } } },
  };
  assert.equal(lastEntry(days, logs, 0, 'pull'), null);
  assert.deepEqual(lastEntry(days, logs, 4, 'pull'), { date: days[0].date, ...first });
  assert.deepEqual(lastEntry(days, logs, 9, 'pull'), { date: days[4].date, ...later });
  assert.equal(lastEntry(days, logs, 5).note, 'Felt good');
  assert.equal(lastEntry(days, logs, 5, 'bench'), null);
});

test('defaults use the most recent prior weights by exercise and set, including zero and added rows', () => {
  const days = scheduledWorkouts({});
  const logs = {
    '2026-12-28:hinge': { exercises: { thrust: { sets: [{ weight: '80' }, { weight: '85' }] } } },
    '2027-01-04:hinge': { exercises: { thrust: { sets: [null, { weight: '90' }] } } },
    '2027-01-11:hinge': { exercises: { thrust: { sets: [], note: 'Skipped' } } },
    '2027-01-18:hinge': { exercises: { thrust: { sets: [{ weight: '100' }] } } },
    [kickoff[4].workout.id]: { exercises: { pull: { sets: [{ weight: '0' }] } } },
  };
  const before = key => days.findIndex(day => day.key === key);
  const first = before('2027-01-06');
  assert.deepEqual([0, 1, 2].map(i => defaultWeight(days, logs, first, 'thrust', i)), ['80', '85', '85']);
  assert.equal(defaultWeight(days, logs, before('2027-01-20'), 'thrust', 0), '90');
  assert.equal(defaultWeight(days, logs, before('2027-01-04'), 'pull', 0), '0');
  assert.equal(defaultWeight(days, logs, first, 'press', 0), '');
  assert.equal(defaultWeight(days, logs, 0, 'thrust', 0), '');
});

test('added sessions coexist with planned ones, can move into trips and retain distinct log IDs', () => {
  const extras = {
    'x-lift': { type: 'hinge', date: '2027-01-10' },
    'x-trail': { type: 'custom', date: '2027-01-10', title: 'Trail hike', minutes: 90 },
    'x-bonus': { type: 'hinge', date: '2027-01-06' },
  };
  const days = scheduledWorkouts({}, extras);
  assert.equal(days.filter(d => d.key === '2027-01-10').length, 2);
  assert.equal(days.filter(d => d.key === '2027-01-06').length, 2);
  assert.equal(new Set(days.map(d => d.workout.id)).size, days.length);
  const moved = scheduledWorkouts({ 'x-lift': '2027-02-24' }, extras);
  const logs = { 'x-lift': { exercises: { press: { sets: [{ weight: '15', reps: '8' }] } } } };
  assert.equal(dateKey(liftHistory(moved, logs, 'press')[0].date), '2027-02-24');
  assert.equal(moved.find(d => d.workout.id === 'x-trail').workout.title, 'Trail hike');
  assert.throws(() => scheduledWorkouts({}, { 'x-bad': { type: 'run', date: '2026-12-27' } }), /Invalid date/);
  assert.throws(() => scheduledWorkouts({}, { 'x-bad': { type: 'custom', date: '2027-01-10', title: ' ', minutes: 0 } }), /Invalid extra/);
});

test('moves can cross months, use weekends, travel and occupied dates without losing workouts', () => {
  const planned = scheduledWorkouts({});
  const [a, b, c] = planned.map(day => day.workout.id);
  const moved = scheduledWorkouts({ [a]: '2027-02-20', [b]: '2027-03-26', [c]: '2027-05-03' });
  assert.deepEqual(moved.map(d => d.workout.id).sort(), planned.map(d => d.workout.id).sort());
  assert.equal(moved.filter(d => d.key === '2027-05-03').length, 2);
  assert.equal(moved.find(d => d.workout.id === a).key, '2027-02-20');
  assert.equal(moved.find(d => d.workout.id === b).key, '2027-03-26');
  assert.throws(() => scheduledWorkouts({ [a]: '2027-02-30' }), /Invalid date/);
  assert.throws(() => movesFromOrders({ 0: [0, 0, 2, 3, 4, 5, 6] }), /Invalid workout order/);
});

test('progress uses dated results, not targets, and distinguishes assistance from load', () => {
  const a = training[0][0].workout.id;
  const b = training[1][0].workout.id;
  const sessions = scheduledWorkouts({ [a]: '2027-01-16' });
  const logs = {
    [a]: { exercises: {
      pull: { sets: [null, { weight: '25', reps: '5' }, { weight: '0', reps: '1' }] },
      squat: { sets: [{ weight: '75', reps: '8' }, { weight: '82.5', reps: '6' }, { weight: '95' }] },
    } },
    [b]: { exercises: { pull: { sets: [{ weight: '25', reps: '4' }, { weight: '25', reps: '6' }] } } },
  };
  assert.deepEqual(liftHistory(sessions, logs, 'pull').map(e => e.best), [
    { weight: '25', reps: '6' }, { weight: '0', reps: '1' },
  ]);
  assert.deepEqual(liftHistory(sessions, logs, 'squat')[0].best, { weight: '82.5', reps: '6' });
  assert.deepEqual(liftHistory(sessions, logs, 'press'), []);
});
