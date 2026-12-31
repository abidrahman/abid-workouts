// Monday, lifting phase, run minutes or incline walk, total stairs, pack lb and loaded minutes.
const weeks = [
  ['2027-01-04', 'start', 30, 40],
  ['2027-01-11', 'base', 35, 45],
  ['2027-01-18', 'base', 'incline', 45],
  ['2027-01-25', 'easy', 30, 40],
  ['2027-02-01', 'build', 40, 50],
  ['2027-02-08', 'build', 'incline', 55],
  ['2027-02-15', 'short', 25, 0],
  ['2027-02-22', 'off', 0, 0],
  ['2027-03-01', 'return', 25, 0],
  ['2027-03-08', 'base', 35, 40],
  ['2027-03-15', 'build', 'incline', 45],
  ['2027-03-22', 'short', 25, 0],
  ['2027-03-29', 'easy', 30, 40],
  ['2027-04-05', 'strong', 'incline', 45, 5, 10],
  ['2027-04-12', 'strong', 40, 50, 5, 15],
  ['2027-04-19', 'strong', 'incline', 50, 10, 15],
  ['2027-04-26', 'easy', 30, 40],
  ['2027-05-03', 'practice', 'incline', 50, 10, 15],
  ['2027-05-10', 'practice', 45, 50, 15, 15],
  ['2027-05-17', 'practice', 'incline', 60, 15, 20],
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
  step: ['Weighted step-up', 'lower', 'Start unloaded on a stable low box. Plant the whole foot, stand through the lead leg without springing off the floor, then lower for 3 seconds as on a descent. Add light dumbbells only when both sides feel steady. Log 0 for bodyweight.', 'lb each'],
  split: ['Smith Bulgarian split squat', 'lower', 'Set the safeties. Keep the front foot planted and use a comfortable depth. Leave at least 3 reps in reserve.'],
  supportedRow: ['Chest-supported row', 'upper', 'Keep your chest against the pad and pull your elbows back without shrugging.'],
  biceps: ['Seated dumbbell curl', 'upper', 'Keep your elbows close to your sides. Curl without swinging and lower slowly.', 'lb each'],
  triceps: ['Lying dumbbell triceps extension', 'upper', 'Lie on a bench with palms facing each other. Keep your upper arms still as you bend the elbows, lower beside your ears and straighten smoothly.', 'lb each'],
  calf: ['Seated calf raise', 'lower', 'Keep knees bent. Pause at the top, then lower slowly through a comfortable range.'],
  tibialis: ['Tibialis raise', 'lower', 'Lean against a wall with heels down. Lift your toes, then lower under control. Log 0 for bodyweight.'],
  plank: ['Copenhagen plank', 'core', 'Support the top knee on a padded bench. Lift the hips and hold only while steady. Log the seconds per side and 0 for bodyweight.'],
  rotation: ['Cable or band external rotation', 'upper', 'Keep your elbow tucked at your side and rotate out slowly. For bands, note the resistance instead of pounds.'],
};

const lifts = {
  squat: ['Back & Quads', ['pull', 'squat', 'bench', 'lunge']],
  hinge: ['Glutes & Shoulders', ['thrust', 'row', 'rdl', 'press']],
  skill: ['Chest & Hamstrings', ['pull', 'legs', 'incline', 'curl']],
  upper: ['Upper Body', ['pull', 'bench', 'row', 'press']],
  lower: ['Lower Body', ['thrust', 'squat', 'rdl', 'lunge']],
  full: ['Full Body', ['pull', 'legs', 'bench', 'curl']],
};

function exercise(key, sets, reps, rest) {
  const [label, group, cue, unit = 'lb'] = exercises[key];
  return { key, label, group, cue, unit, sets, reps, rest };
}

function finisher(minutes) {
  return {
    minutes,
    cue: 'Easy, unweighted stairs or a relaxed bike spin. Keep a conversational pace and ease off for the final 3 min. Choose the bike before a ski day or if your legs are tired.',
  };
}

function lift(name, phase) {
  const [title, keys] = lifts[name];
  const heavier = phase === 'strong' || phase === 'practice';
  const mainSets = ['base', 'build', 'strong', 'practice'].includes(phase) ? 3 : 2;
  const light = phase === 'easy' || phase === 'return';
  const skill = name === 'skill' || name === 'full';
  const moves = keys.map((slot, index) => {
    const key = slot === 'lunge' && !light ? 'step' : slot;
    const main = index < 2;
    const sets = main ? mainSets : phase === 'build' ? 3 : light ? 1 : 2;
    const reps = main && !skill ? (heavier ? '5–7' : '6–8') : '8–10';
    const move = exercise(key, sets, reps, main ? '2–3 min' : '90 sec');
    if (key === 'pull') {
      move.reps = heavier ? '3–5' : '4–6';
      if (phase === 'check' || (phase === 'practice' && !skill)) {
        move.cue += ' If a near-unassisted rep feels easy after warming up, try one strict rep first. Stop if you stall. Count a clean rep as set one (0 lb assistance); otherwise continue assisted.';
      } else if (skill && ['base', 'build', 'strong'].includes(phase)) {
        move.cue += ' Optional: replace the last set with one 3–5 second lower. Step to the top from a stable box, never jump. Record “lower” in notes.';
      } else if (light || phase === 'start') {
        move.cue += ' Choose enough support to finish every rep smoothly. Record the machine assistance, not your bodyweight.';
      } else {
        move.cue += ' Once all sets reach the top of the range with 2 reps left, reduce assistance by the smallest step next time.';
      }
    }
    if (key === 'lunge' || key === 'step') move.reps += ' / leg';
    return move;
  });
  const finish = phase === 'build' ? 20 : 15;
  return {
    name, title, kind: 'strength', moves, minutes: (mainSets === 3 ? 50 : 45) + finish,
    focus: phases[phase] + (skill ? ' Leave at least 3 reps in reserve on leg exercises before a hike or ski day.' : ''),
    warmup: '5 min easy movement, then 1–2 lighter practice sets of the first two lifts. Log working sets only.',
    finisher: finisher(finish),
  };
}

const fullBodyB = {
  name: 'fullB', title: 'Full body B — single-leg + press', kind: 'strength', minutes: 70,
  warmup: 'Banded lateral walk, 2 × 15 per side, then two ramp-up sets of split squats.',
  focus: 'Train with Abid at your own easy loads. Pair exercises 1–2, then 3–4, resting after each pair. Use the 18-inch box only if you can control the descent. Do 5–8 as a circuit, then the extra calf set. Leave 15 min for easy cycling. Cut a round short if your legs feel heavy before skiing.',
  moves: [
    exercise('split', 4, '8 / leg', '90 sec'),
    exercise('bench', 4, '8', '90 sec'),
    exercise('step', 3, '10 / leg', '60 sec'),
    exercise('supportedRow', 3, '10', '60 sec'),
    exercise('calf', 4, '15', '45 sec'),
    exercise('tibialis', 3, '20', '45 sec'),
    exercise('plank', 3, '20–30 sec / side', '45 sec'),
    exercise('rotation', 3, '15 / side', '45 sec'),
  ],
  finisher: finisher(15),
};

const backArms = {
  name: 'backArms', slot: 'fullB', title: 'Back & Arms', kind: 'strength', minutes: 60,
  warmup: 'Shoulder circles, band pull-aparts and two easy sets of assisted pull-ups.',
  focus: 'Keep your legs fresh for Saturday’s ski day. Use enough assistance to leave 3 clean reps in reserve. Go lighter on rows after yesterday’s session.',
  moves: [
    exercise('pull', 3, '4–6', '2 min'),
    exercise('supportedRow', 3, '8–10', '2 min'),
    exercise('biceps', 3, '10–12', '60–90 sec'),
    exercise('triceps', 3, '10–12', '60–90 sec'),
  ],
  finisher: {
    minutes: 15,
    cue: 'Easy seated arm bike only. Skip it if your shoulders feel tired or there’s no arm bike available.',
  },
};

function run(minutes) {
  return {
    name: 'run', kind: 'run', minutes, title: 'Easy run',
    warmup: '5 min brisk walk into a gentle jog.',
    focus: `${minutes - 10} min at a conversational pace. Choose a flat route or treadmill. You should be able to talk in full sentences; slow down or walk as needed.`,
    cooldown: '5 min walking at an easy pace.',
  };
}

const treadmill = {
  name: 'treadmill', slot: 'run', kind: 'walk', minutes: 40, title: 'Incline treadmill',
  warmup: '5 min easy walking, gradually raising the grade.',
  focus: '30 min uphill walk at 15% incline and 3 mph. Stay unweighted. Lower the grade or speed if you need the rails or can’t speak in full sentences.',
  cooldown: '5 min walking back down to a flat grade.',
};

function stairs(minutes, pack = 0, loaded = 0) {
  const steady = minutes - loaded - 10;
  return {
    name: 'stairs', kind: 'stairs', minutes, pack, loaded,
    title: pack ? `StairMaster · ${pack} lb pack` : 'StairMaster',
    warmup: '5 min unweighted at an easy step rate.',
    focus: (pack ? `Climb ${loaded} min with a snug ${pack} lb pack, then ${steady} min unweighted. Stop the machine completely before putting on or taking off the pack. Skip the load if not permitted, unsteady or still tired from hiking. ` :
      `Climb ${steady} min unweighted. `) +
      'Keep the effort conversational (3–4 out of 10). Stand tall and plant your whole foot. Slow down rather than leaning on the rails.',
    cooldown: '5 min unweighted, gradually slowing to an easy step.',
  };
}

const ski = {
  name: 'ski', kind: 'recovery', title: 'Active recovery · Ski', minutes: 60,
  warmup: '5 min of gentle ankle, knee and hip movement before the first run.',
  focus: 'Take easy, familiar runs at a social pace. Pause often. Skip hard terrain and call it early if your legs feel tired.',
  cooldown: 'Finish with a few minutes of relaxed walking.',
};
const mobility = {
  name: 'mobility', kind: 'recovery', title: 'Mobility', minutes: 20,
  warmup: '2 min of easy shoulder rolls and ankle circles.',
  focus: 'Two easy rounds: knee-to-wall ankle rocks, bent-knee calf stretch, half-kneeling hip flexor stretch and side-lying thoracic rotations. Spend 1 min per side on each. Stay in a comfortable range.',
  cooldown: '2 min of slow, relaxed breathing.',
};

function makeWeek(monday, sessions, away = () => false) {
  const start = new Date(`${monday}T12:00:00`);
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const workout = sessions[i];
    // Substitutions keep the original slot so saved moves and notes follow them.
    const slot = workout?.slot ?? workout?.name;
    return { date, workout: workout && { ...workout, id: `${monday}:${slot}` }, away: away(i) };
  });
}

const trainingWeeks = weeks.map(([monday, phase, aerobic, climb, pack, loaded]) => {
  let sessions = [];
  if (climb) {
    sessions = [lift('squat', phase), aerobic === 'incline' ? treadmill : run(aerobic),
      lift('hinge', phase), stairs(climb, pack, loaded), lift('skill', phase)];
  } else if (aerobic) {
    // Split the first two days by muscle group instead of doubling up before a trip.
    sessions = [lift('upper', phase), lift('lower', phase), run(aerobic), lift('full', phase)];
    if (phase === 'return') sessions.unshift(null);
  }
  return makeWeek(monday, sessions, i =>
    phase === 'off' || (phase === 'return' && i === 0) || (!climb && phase !== 'return' && i >= 4));
});

export const firstDate = '2026-12-28';
export const lastDate = '2027-05-31';
export const calendar = [
  makeWeek(firstDate, [null, null, null, lift('hinge', 'start'), backArms, ski, mobility]),
  ...trainingWeeks,
];

export const templates = [
  ...Object.keys(lifts).map(name => lift(name, 'start')), fullBodyB,
  run(30), treadmill, stairs(40), ski, mobility,
];

const pad = n => String(n).padStart(2, '0');
export const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Convert the original weekly permutations once; new moves use stable workout IDs.
export function movesFromOrders(orders) {
  const moves = {};
  for (const [w, order] of Object.entries(orders)) {
    const week = trainingWeeks[w];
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

export function scheduledWorkouts(moves, extras = {}) {
  const days = calendar.flat().filter(day => day.workout).map(({ date, workout }) => ({ key: dateKey(date), workout }));
  for (const [id, { date, type, title, minutes }] of Object.entries(extras)) {
    const template = templates.find(workout => workout.name === type);
    const custom = type === 'custom' && typeof title === 'string' && title.trim() && Number.isInteger(minutes) && minutes > 0;
    if (!id.startsWith('x-') || (!template && !custom)) throw new Error(`Invalid extra workout: ${id}`);
    const workout = template ?? { name: id, title, kind: 'other', minutes };
    days.push({ key: date, workout: { ...workout, id, extra: true } });
  }
  return days.map(({ key: original, workout }) => {
    const key = moves[workout.id] ?? original;
    const scheduled = new Date(`${key}T12:00:00`);
    if (key < firstDate || key > lastDate || dateKey(scheduled) !== key) {
      throw new Error(`Invalid date for ${workout.id}`);
    }
    return { date: scheduled, key, workout };
  }).sort((a, b) => a.date - b.date);
}

export function scheduleWeeks(sessions) {
  const weeks = calendar.map(week => week.map(day => day.date));
  if (sessions.at(-1).key === lastDate) weeks.push([new Date(`${lastDate}T12:00:00`)]);
  return weeks;
}

export function defaultWeight(days, logs, before, exercise, setIndex) {
  for (let i = before - 1; i >= 0; i--) {
    const sets = logs[days[i].workout.id]?.exercises?.[exercise]?.sets;
    const last = sets?.findLast(set => set?.weight);
    if (last) return sets[setIndex]?.weight || last.weight;
  }
  return '';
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
