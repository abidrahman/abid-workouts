import assert from 'node:assert/strict';
import test from 'node:test';
import { planData } from '../victoria-prep/plan-data.js';
import { calendar, dateKey, lastEntry, liftHistory, movesFromOrders, scheduledWorkouts, scheduleWeeks } from './plan.js';

test('week navigation follows the 21 plan weeks, including a change of month and week off', () => {
  const sessions = scheduledWorkouts({});
  const weeks = scheduleWeeks(sessions);
  assert.deepEqual(weeks, calendar.map(week => week.map(day => day.date)));
  const [first, second] = sessions;
  const extended = scheduleWeeks(scheduledWorkouts({
    [first.workout.id]: '2027-01-01', [second.workout.id]: '2027-05-31',
  }));
  assert.deepEqual(extended[0].map(dateKey), ['2027-01-01', '2027-01-02', '2027-01-03']);
  assert.deepEqual(extended.at(-1).map(dateKey), ['2027-05-31']);
  assert.deepEqual(extended.slice(1, -1), weeks);
});

test('every available weekday has one session, excluding Victoria travel and skiing dates', () => {
  const away = new Set(planData.sessions.filter(s => ['ski', 'travel'].includes(s.category)).map(s => s.dateKey));
  const days = calendar.flat();
  const date = new Date(`${planData.startKey}T12:00:00`);
  for (const day of days) {
    assert.deepEqual(day.date, date);
    const key = date.toLocaleDateString('sv-SE');
    const available = date.getDay() > 0 && date.getDay() < 6 && !away.has(key);
    assert.equal(Boolean(day.workout), available, key);
    if (available) assert.ok(day.workout.minutes > 0 && day.workout.minutes <= 60);
    date.setDate(date.getDate() + 1);
  }
  assert.equal(days.at(-1).date.toLocaleDateString('sv-SE'), planData.endKey);
});

test('training weeks balance working sets and preserve two pull-up days, including short weeks', () => {
  for (const week of calendar) {
    const sessions = week.map(d => d.workout).filter(Boolean);
    if (!sessions.length) continue;
    assert.equal(sessions.filter(s => s.kind === 'run').length, 1);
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

test('old weekly swaps retain dates and logs, skipping empty or future entries', () => {
  const days = scheduledWorkouts(movesFromOrders({ 0: [4, 1, 2, 3, 0, 5, 6] }));
  const first = { sets: [{ weight: '30', reps: '5' }], note: 'Slow lower' };
  const later = { sets: [{ weight: '0', reps: '1' }] };
  const logs = {
    [calendar[0][4].workout.id]: { exercises: { pull: first } },
    [calendar[0][0].workout.id]: { exercises: { pull: later }, note: 'Felt good' },
    [calendar[1][0].workout.id]: { exercises: { pull: { sets: [null, { weight: '', reps: '' }] } } },
  };
  assert.equal(lastEntry(days, logs, 0, 'pull'), null);
  assert.deepEqual(lastEntry(days, logs, 4, 'pull'), { date: days[0].date, ...first });
  assert.deepEqual(lastEntry(days, logs, 9, 'pull'), { date: days[4].date, ...later });
  assert.equal(lastEntry(days, logs, 5).note, 'Felt good');
  assert.equal(lastEntry(days, logs, 5, 'bench'), null);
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
  const a = calendar[0][0].workout.id;
  const b = calendar[1][0].workout.id;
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
