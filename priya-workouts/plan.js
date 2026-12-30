// Monday starts, lifting focus, and total cardio minutes (including warm-up and cool-down).
const weeks = [
  ['2027-01-04', 'start', 30, 20],
  ['2027-01-11', 'base', 35, 25],
  ['2027-01-18', 'base', 40, 25],
  ['2027-01-25', 'easy', 30, 20],
  ['2027-02-01', 'build', 40, 30],
  ['2027-02-08', 'build', 45, 30],
  ['2027-02-15', 'short', 25, 0],
  ['2027-02-22', 'off', 0, 0],
  ['2027-03-01', 'return', 25, 0],
  ['2027-03-08', 'base', 35, 25],
  ['2027-03-15', 'build', 40, 30],
  ['2027-03-22', 'short', 25, 0],
  ['2027-03-29', 'easy', 30, 20],
  ['2027-04-05', 'strong', 35, 25],
  ['2027-04-12', 'strong', 40, 30],
  ['2027-04-19', 'strong', 45, 35],
  ['2027-04-26', 'easy', 30, 20],
  ['2027-05-03', 'practice', 40, 30],
  ['2027-05-10', 'practice', 45, 30],
  ['2027-05-17', 'practice', 40, 25],
  ['2027-05-24', 'check', 25, 0],
];

const phases = {
  start: 'Find comfortable starting weights. Finish each set with about 3 clean reps left.',
  base: 'Keep 2–3 reps in reserve. Add a rep where you can without changing your form.',
  build: 'Work toward the top of each rep range. Leave 2 good reps in the tank.',
  easy: 'Lighter week. Drop the load about 10–15% or use more assistance. Leave 3–4 reps in reserve.',
  short: 'Short week. Use familiar weights and stop 3 reps early. Keep your legs fresh for the weekend.',
  return: 'Ease back in. Use lighter weights and more assistance than before the break. Leave 3–4 reps in reserve.',
  strong: 'Use a slightly heavier weight only if the last session felt smooth. Keep 2 reps in reserve.',
  practice: 'Prioritize clean, strong reps over extra weight. Stop with 2 reps left.',
  check: 'Compare with your first week. Keep the lifts comfortable; no maxes needed.',
};

export const exercises = {
  pull: ['Assisted overhand pull-up', 'upper', 'Hands just outside shoulder width, palms away. Start with straight arms, pull elbows down, clear the bar with your chin and lower slowly. No swinging.', 'Assist (lb)'],
  squat: ['Back squat', 'lower', 'Set the rack safeties. Brace, keep your whole foot down and squat to a comfortable depth. Use a goblet squat if preferred.'],
  bench: ['Dumbbell bench press', 'upper', 'Keep feet planted and shoulder blades against the bench. Lower under control, then press up.', 'lb each'],
  lunge: ['Reverse lunge', 'lower', 'Step back and drive through the front foot. Start with bodyweight. Reps are per leg.', 'lb each'],
  thrust: ['Barbell hip thrust', 'lower', 'Support your upper back on the bench. Keep ribs down and pause at the top without arching.'],
  row: ['Seated cable row', 'upper', 'Stay tall. Draw elbows toward your ribs, pause, then reach forward without rocking.'],
  rdl: ['Romanian deadlift', 'lower', 'Soften your knees, push hips back and keep the bar close. Stop before your back rounds.'],
  press: ['Dumbbell overhead press', 'upper', 'Brace your trunk. Press overhead without leaning back, then lower to shoulder height.', 'lb each'],
  legs: ['Leg press', 'lower', 'Use an easy load. Keep hips on the pad and lower only as far as your heels stay planted.'],
  incline: ['Incline dumbbell press', 'upper', 'Use a low incline. Bring the weights toward the upper chest, then press smoothly.', 'lb each'],
  curl: ['Seated leg curl', 'lower', 'Line your knees up with the pivot. Curl smoothly and control the return. Keep this light.'],
};

const lifts = {
  squat: ['Back & Quads', ['pull', 'squat', 'bench', 'lunge']],
  hinge: ['Glutes & Shoulders', ['thrust', 'row', 'rdl', 'press']],
  skill: ['Chest & Hamstrings', ['pull', 'legs', 'incline', 'curl']],
  upper: ['Upper Body', ['pull', 'bench', 'row', 'press']],
  lower: ['Lower Body', ['thrust', 'squat', 'rdl', 'lunge']],
  full: ['Full Body', ['pull', 'legs', 'bench', 'curl']],
};

function lift(name, phase) {
  const [title, keys] = lifts[name];
  const heavier = phase === 'strong' || phase === 'practice';
  const mainSets = ['base', 'build', 'strong', 'practice'].includes(phase) ? 3 : 2;
  const light = phase === 'easy' || phase === 'return';
  const skill = name === 'skill' || name === 'full';
  const moves = keys.map((key, index) => {
    const [label, group, cue, unit = 'lb'] = exercises[key];
    const main = index < 2;
    const sets = main ? mainSets : phase === 'build' ? 3 : light ? 1 : 2;
    let reps = main && !skill ? (heavier ? '5–7' : '6–8') : '8–10';
    let tip = cue;
    if (key === 'pull') {
      reps = heavier ? '3–5' : '4–6';
      if (phase === 'check' || (phase === 'practice' && !skill)) {
        tip += ' If a near-unassisted rep feels easy after warming up, try one strict rep first. Stop if you stall. Count a clean rep as set one (0 lb assistance); otherwise continue assisted.';
      } else if (skill && ['base', 'build', 'strong'].includes(phase)) {
        tip += ' Optional: replace the last set with one 3–5 second lower. Step to the top from a stable box, never jump. Record “lower” in notes.';
      } else if (light || phase === 'start') {
        tip += ' Choose enough support to finish every rep smoothly. Record the machine assistance, not your bodyweight.';
      } else {
        tip += ' Once all sets reach the top of the range with 2 reps left, reduce assistance by the smallest step next time.';
      }
    }
    if (key === 'lunge') reps += ' / leg';
    return { key, label, group, cue: tip, unit, sets, reps, rest: main ? '2–3 min' : '90 sec' };
  });
  return {
    name, title, kind: 'strength', moves, minutes: light ? 35 : mainSets === 3 ? 55 : 45,
    focus: phases[phase] + (skill ? ' Leave at least 3 reps in reserve on leg exercises before a hike or ski day.' : ''),
    warmup: '5 min easy movement, then 1–2 lighter practice sets of the first two lifts. Log working sets only.',
    cooldown: 'Walk for 3 min and let your breathing settle.',
  };
}

function cardio(kind, minutes) {
  const run = kind === 'run';
  return {
    name: kind, kind, minutes, title: run ? 'Easy run' : 'StairMaster',
    warmup: run ? '5 min brisk walk into a gentle jog.' : '5 min at the lowest comfortable step rate.',
    focus: run
      ? `${minutes - 10} min at a conversational pace. Choose a flat route or treadmill. You should be able to talk in full sentences; slow down or walk as needed.`
      : `${minutes - 10} min of steady climbing at an easy to moderate effort (3–4 out of 10). Stand tall, keep a light touch on the rails and slow down if your legs feel heavy.`,
    cooldown: run ? '5 min walking at an easy pace.' : '5 min gradually slowing down to an easy step.',
  };
}

export const calendar = weeks.map(([monday, phase, run, stairs]) => {
  const start = new Date(`${monday}T12:00:00`);
  let sessions = [];
  if (stairs) {
    sessions = [lift('squat', phase), cardio('run', run), lift('hinge', phase), cardio('stairs', stairs), lift('skill', phase)];
  } else if (run) {
    // Split the first two days by muscle group instead of doubling up before a trip.
    sessions = [lift('upper', phase), lift('lower', phase), cardio('run', run), lift('full', phase)];
    if (phase === 'return') sessions.unshift(null);
  }
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const workout = sessions[i];
    const away = phase === 'off' || (phase === 'return' && i === 0) || (!stairs && phase !== 'return' && i >= 4);
    return { date, workout: workout && { ...workout, id: `${monday}:${workout.name}` }, away };
  });
});

const pad = n => String(n).padStart(2, '0');
export const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const firstDate = '2027-01-01';
export const lastDate = '2027-05-31';

// Convert the original weekly permutations once; new moves use stable workout IDs.
export function movesFromOrders(orders) {
  const moves = {};
  for (const [w, order] of Object.entries(orders)) {
    const week = calendar[w];
    if (!week || !Array.isArray(order) || order.length !== 7 || new Set(order).size !== 7 ||
        !order.every((n, i) => Number.isInteger(n) && (n === i || (week[n]?.workout && week[i].workout)))) {
      throw new Error(`Invalid workout order for week ${Number(w) + 1}`);
    }
    order.forEach((slot, i) => {
      if (slot !== i) moves[week[slot].workout.id] = dateKey(week[i].date);
    });
  }
  return moves;
}

export function scheduledWorkouts(moves) {
  return calendar.flat().filter(day => day.workout).map(({ date, workout }) => {
    const key = moves[workout.id] ?? dateKey(date);
    const scheduled = new Date(`${key}T12:00:00`);
    if (key < firstDate || key > lastDate || dateKey(scheduled) !== key) {
      throw new Error(`Invalid date for ${workout.id}`);
    }
    return { date: scheduled, key, workout };
  }).sort((a, b) => a.date - b.date);
}

export function scheduleWeeks(sessions) {
  const first = dateKey(calendar[0][0].date);
  const last = dateKey(calendar.at(-1).at(-1).date);
  const start = sessions[0].key < first ? firstDate : first;
  const end = sessions.at(-1).key > last ? lastDate : last;
  const weeks = [];
  // Include the partial weeks at the edges of January and May only if used.
  const date = new Date(`${start}T12:00:00`);
  while (dateKey(date) <= end) {
    if (!weeks.length || date.getDay() === 1) weeks.push([]);
    weeks.at(-1).push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return weeks;
}

export function liftHistory(days, logs, exercise) {
  const history = [];
  for (const { date, workout } of days) {
    const entry = logs[workout.id]?.exercises?.[exercise];
    if (!entry) continue;
    const sets = entry.sets.filter(set => set?.weight || set?.reps);
    if (!sets.length) continue;
    const best = sets.filter(set => set.weight && set.reps).sort((a, b) =>
      (exercise === 'pull' ? a.weight - b.weight : b.weight - a.weight) || b.reps - a.reps
    )[0];
    history.push({ date, sets, best, note: entry.note });
  }
  return history;
}

export function lastEntry(days, logs, before, exercise) {
  for (let i = before - 1; i >= 0; i--) {
    const workout = days[i].workout;
    const log = logs[workout.id];
    if (!log) continue;
    if (!exercise && workout.name === days[before].workout.name && log.note) {
      return { date: days[i].date, note: log.note };
    }
    const entry = log.exercises?.[exercise];
    if (entry && (entry.note || entry.sets.some(set => set?.weight || set?.reps))) {
      return { date: days[i].date, ...entry };
    }
  }
  return null;
}
