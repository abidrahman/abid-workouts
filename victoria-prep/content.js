// Static content for the Info and Gear tabs.

export const RACE = {
  name: 'IRONMAN 70.3 Victoria',
  dateLabel: 'Sunday, May 30, 2027',
  location: 'Elk / Beaver Lake Regional Park, Victoria, BC',
  legs: [
    { cat: 'swim', label: 'Swim', dist: '1.2 mi (≈2,112 yd)', note: 'Elk Lake, wetsuit legal. Rolling start.' },
    { cat: 'bike', label: 'Bike', dist: '56 mi', note: 'Saanich Peninsula rollers. Race power 150–160 W.' },
    { cat: 'run', label: 'Run', dist: '13.1 mi', note: 'Mostly trail/gravel around Elk & Beaver Lake.' },
  ],
  facts: [
    ['Typical cutoffs', 'Swim ~1:10 · bike ~5:30 cumulative · finish 8:30 (verify in the athlete guide)'],
    ['Water temp', 'Usually ~60–64°F late May'],
    ['Getting there', 'Ferry (Tsawwassen → Swartz Bay or Port Angeles → Victoria) or floatplane; passport needed'],
  ],
};

// Swim and bike zones are derived in app.js from the latest entry in the test log
// (TEST_HISTORY + tests logged on the Info tab). Only the static rows live here.
export const ZONES = [
  { cat: 'swim', label: 'Swim', rows: [
    ['Retests', 'Feb 8 · Apr 12'],
  ] },
  { cat: 'bike', label: 'Bike', rows: [
    ['Z2 heart rate', '130–145 bpm'],
    ['Retests', 'Jan 5 · Apr 6'],
    ['Keiser miles', 'Estimated @ 16 mph'],
  ] },
  { cat: 'run', label: 'Run', rows: [
    ['Easy / long', '9:30–10:15 / mi'],
    ['Brick', '9:30–10:00 / mi, short quick stride'],
    ['Long run cap', '7 mi (May 7)'],
    ['Frequency', '1/wk Jan · 2/wk Feb–early Mar · max 3/wk from Mar 8 (2 are short bricks)'],
  ] },
];

// The CSS and FTP the plan's workout paces and watts were written against.
export const PLAN_BASIS = { css: '1:48', ftp: 186 };

// Results carried over from the fall block. Tests logged on the Info tab are added on top.
export const TEST_HISTORY = [
  { id: 'h-css-1', kind: 'css', date: '2026-09-21', t400: '7:06', t200: '3:20', css: '1:53', note: 'Fall baseline.' },
  { id: 'h-css-2', kind: 'css', date: '2026-11-10', t400: '6:34', t200: '3:19', css: '1:45', note: '200 was not a true max, so working CSS = 400 pace + ~6 s.' },
  { id: 'h-css-3', kind: 'css', date: '2026-12-21', css: '1:50', note: 'Provisional: 4 × 300 at 1:45 felt too hard. Confirm at the Dec 29 retest.' },
  { id: 'h-css-4', kind: 'css', date: '2026-12-29', t400: '6:48', t200: '3:11', css: '1:48', note: '400 opened at 1:32 and faded; 200 was a PR. Low-readiness day. Plan paces cut from 1:48.' },
  { id: 'h-ftp-1', kind: 'ftp', date: '2026-10-01', avg20: 196, ftp: 186, note: 'Fall baseline (Keiser). Opened too hard, 12% fade.' },
];

export const OUTDOOR_RIDE_GOAL = 15;
export const OUTDOOR_WINDOW_START = '2027-03-01';

export const KEY_DATES = [
  ['2027-01-04', 'Plan starts · Week 1'],
  ['2027-01-05', 'FTP retest #1'],
  ['2027-01-08', 'First run back (walk/run restart)'],
  ['2027-02-08', 'CSS retest #1'],
  ['2027-02-19', 'Japan ski trip (→ Mar 1)'],
  ['2027-03-02', 'Outdoor-ride window opens (goal: 15 outside by race day)'],
  ['2027-03-26', 'Whistler ski weekend (→ Mar 28)'],
  ['2027-04-06', 'FTP retest #2 → sets race power'],
  ['2027-04-12', 'CSS retest #2'],
  ['2027-04-29', 'First open-water swim (Pine Lake)'],
  ['2027-05-07', 'Peak long run — 7 mi'],
  ['2027-05-13', 'Race-distance OWS'],
  ['2027-05-16', 'Race-rehearsal brick (3:00 bike + 3.5 mi run/walk)'],
  ['2027-05-17', 'Last strength session'],
  ['2027-05-28', 'Travel to Victoria'],
  ['2027-05-30', 'RACE DAY'],
];

export const WEEKLY_SHAPE = {
  rows: [
    ['Mon', 'Threshold swim + S-FULL-A (easy day after the long ride)'],
    ['Tue', 'Keiser tempo ride + short brick'],
    ['Wed', '50s swim + S-FULL-B'],
    ['Thu', 'Technique / tools swim (fins, kickboard, buoy + paddles, breaststroke) + easy ride'],
    ['Fri', 'Easy / long run + M-RUN + long swim'],
    ['Sat', 'Rest / active rest — hike or ski, easy, optional'],
    ['Sun', 'Long ride in the morning (+ short brick from mid-March)'],
  ],
  note: 'Saturday and Sunday are interchangeable. On weeks you ski or hike Sunday, do the long ride Saturday and drop the brick off it. Travel weeks (Japan, Whistler) and race week (race is Sunday May 30) keep their own shape.',
};

export const GUARDRAILS = [
  ['Shins', 'Low-run plan: 1 run/wk in January, 2/wk Feb–early Mar, max 3/wk from Mar 8 (two are always ~15-min bricks; the 3rd run only happens if the last one left the shins quiet). Long run grows ≤0.5 mi/wk and caps at 7 mi. Any run can swap for equal-time Keiser, stairmaster or ski erg — never make it up later. Pain that changes your gait or soreness the next morning → skip the next run. Orthotics + soft surface for every run.'],
  ['Swim streak', 'Mon + Wed + Fri clear ~6,000 yd in most weeks. Thursday tools swim is the key stroke session until the private lessons: drop the Wed pull before it. Paddles: ≤800 yd/wk for the first month; swap to buoy only if a shoulder pinches. Japan week (Wk 8) is a planned pause.'],
  ['Strength + mobility', '2×/wk through Wk 19 (S-FULL-B becomes a 30-min lite version from March), 1× in down weeks and taper. Last session Mon May 17. M-RUN after every run and on Saturday rest days — this replaces the run mileage.'],
  ['Fuelling', 'Practise race nutrition on every ride ≥ 2 h. Build to 60–80 g carbs/hr by April.'],
  ['Weekend swap', 'Saturday is rest / active rest: an easy hike or ski is welcome but optional, and not a workout. Long ride Sunday morning. Skiing or hiking Sunday instead? Swap: long ride Saturday, drop the brick off it (Friday’s run is the day before). Big leg day on Saturday → trim Sunday’s ride by up to 30 min.'],
  ['Unplanned days', 'Skiing or a big hike counts as the day’s training. Move the key session (long run, long ride, tempo) to the next free day; drop easy extras instead of stacking them.'],
];

export const STRENGTH = {
  'S-FULL-A': ['Romanian deadlift', 'Single-leg RDL', 'Pull-ups', 'Single-leg straight-knee calf raise (slow, heavy)', 'Tibialis raises', 'Straight-arm pulldown', 'From March: pogo hops 2 × 10 if shins are quiet'],
  'S-FULL-B': ['Smith Bulgarian split squat', 'Step-ups', 'Single-leg bent-knee calf raise', 'Seated soleus raise', 'Tibialis raises', 'Hip airplanes / banded abduction', 'Copenhagen plank', 'Push-ups'],
  'M-RUN': ['Calf + soleus stretch', 'Tibialis anterior stretch', 'Couch / hip-flexor stretch', 'Hamstrings', 'Foot doming / toe yoga', 'Foam roll calves, quads, glutes (not the shin bone)'],
};

// Ordered: first match wins. `match` receives a planned session.
export const WORKOUT_TYPES = [
  { id: 'race', cat: 'race', name: 'Race day', match: (s) => s.category === 'race',
    why: 'The whole point.',
    how: ['Swim: start controlled, sight every 6–8 strokes, settle to aerobic-plus.', 'Bike: 150–160 W, first 20 min ~145 W, eat and drink on schedule.', 'Run: run/walk 9:1 from the start, walk every aid station. Drop the walk breaks only after mile 9 if the shins are quiet.'] },
  { id: 'css-test', cat: 'swim', name: 'CSS test', match: (s) => /css test/i.test(s.title),
    why: 'Re-sets your swim pace zones.',
    how: ['Go in rested: no hard swim or leg day the day before.', 'Long warm-up with builds.', '400 all-out but EVEN: first 100 at ~1:40–1:42, not 1:32. Hold, then build the last 100.', '10 min easy, then 200 all-out.', 'CSS ≈ (400 time − 200 time) / 2 per 100.'] },
  { id: 'css-pyramid', cat: 'swim', name: 'CSS pyramid', match: (s) => /pyramid/i.test(s.title),
    why: 'Holds threshold pace while the rep length changes, which teaches pacing.',
    how: ['100-200-300-400-300-200-100 at 1:46–1:50 / 100.', '~20 s rest.', 'Breathe bilateral on the way down.'] },
  { id: 'threshold', cat: 'swim', name: 'Threshold reps', match: (s) => /threshold|sharpener/i.test(s.title),
    why: 'Raises CSS. Hold pace with short rest.',
    how: ['Hold every rep at CSS on a tight send-off.', 'The last rep should match the first.', 'Keep the stroke long, not just faster.'] },
  { id: 'fifties', cat: 'swim', name: '50s intervals', match: (s) => /50s/i.test(s.title),
    why: 'Speed plus turnover with lots of resets for technique.',
    how: ['Odd fast (0:49–0:52), even at CSS.', 'Quiet kick, early catch.', 'Pull set with buoy + paddles: count strokes per 25 and hold that count; breathe 3s.'] },
  { id: 'long-swim', cat: 'swim', name: 'Long continuous swim', match: (s) => /long continuous|aerobic/i.test(s.title) && s.category === 'swim',
    why: 'Race-specific endurance. Can you hold form for 30–40 min?',
    how: ['1:58–2:03 / 100 yd, bilateral breathing.', 'Every ~2 weeks it opens with a pacing 400: first 200 ~1:52, second ~1:46, first 100 no faster than 1:50. Learn what even feels like.', 'Sight every 6th length from April.', 'Negative-split the second half.'] },
  { id: 'technique', cat: 'swim', name: 'Technique / tools', match: (s) => /technique/i.test(s.title),
    why: 'Your swim is technique-limited: this is the stroke session. Fins let drills run at real speed; paddles exaggerate the catch; breaststroke and kick round you out.',
    how: ['Fins: catch-up, fingertip drag, 6-1-6 — breathe LEFT on drill lengths.', 'Breaststroke: pull–breathe–kick–glide, hold the glide 2 s.', 'Kickboard 25s: small, fast kick from the hips.', 'Pull 100s with buoy + paddles: long catch, count strokes per 25, breathe 3s.', 'Paddles ≤800 yd/wk at first; drop them if a shoulder pinches.'] },
  { id: 'ows', cat: 'swim', name: 'Open-water swim', match: (s) => s.flags?.ows,
    why: 'Wetsuit, cold water, sighting and starts. The race-day skills you can’t get in a pool.',
    how: ['Never alone: buddy + tow float.', 'Neoprene cap/booties under 58°F; under 55°F cut it short.', 'Sight every 6–8 strokes on a fixed shore target.'] },
  { id: 'ftp-test', cat: 'bike', name: 'FTP test', match: (s) => s.category === 'bike' && /ftp test/i.test(s.title),
    why: 'Re-cuts every bike zone. The April test sets race power. Indoor on the Keiser.',
    how: ['20 min warm-up with openers.', '5 min hard, 10 easy, then 20 min all-out.', 'FTP = 95% of the 20-min average.', 'Keiser has no app: reset the averages just before the 20 min (stop 3 s, lever bottom→top twice while they flash), then stop at 20:00 and photo avg W/RPM/HR.'] },
  { id: 'tempo', cat: 'bike', name: 'Tempo', match: (s) => s.category === 'bike' && /tempo/i.test(s.title),
    why: 'Sweet-spot / race-power work that builds the race engine. Indoor on the Keiser so the power is controlled.',
    how: ['Sweet spot 164–173 W unless the plan says otherwise.', 'Cadence 85–95.', 'If a brick is listed, run straight after.', 'Keiser photos: reset before each interval, stop 3 s at its end and photo the flashing averages.'] },
  { id: 'long-ride', cat: 'bike', name: 'Long', match: (s) => s.category === 'bike' && /long ride/i.test(s.title),
    why: 'Sunday mornings (Saturday on weeks you ski/hike Sunday). The main aerobic engine of the plan: the bike is ~60% of race time and spares the shins. Easy Z2 unless the session says otherwise; 3:00 by late January, three 4:00 rides by May. Indoors on the Keiser is fine (5-min break each hour allowed). Also fuelling practice and, outside, bike handling. Counts toward the outdoor-ride goal.',
    how: ['Z2 104–140 W / 130–145 bpm.', 'Eat on a timer: 60–80 g carbs/hr by April.', 'Outside: practise bottle grabs, corners and gearing; Keiser is the weather fallback.', 'Keiser photos: stop 3 s each hour, photo the averages, then reset so each photo is that hour.'] },
  { id: 'easy-ride', cat: 'bike', name: 'Easy', match: (s) => s.category === 'bike' && /easy/i.test(s.title),
    why: 'Extra aerobic time with low stress. Can go outside: counts toward the outdoor-ride goal.',
    how: ['Z2 the whole time.', 'Indoors: single-leg drills for pedal stroke.', 'Should feel easier at the end than the start.', 'Keiser photos: stop 3 s at the end and photo the averages (they flash ~60 s).'] },
  { id: 'brick', cat: 'run', name: 'Brick run', match: (s) => s.flags?.brick,
    why: 'Teaches the legs to run off the bike. Kept short (~10–20 min) and frequent — the aerobic work already happened on the bike. One longer race rehearsal on Sun May 16: 3.5 mi run/walk at the race-day 9:1 split.',
    how: ['Out the door within 5 min of the ride.', 'Easy (~9:30–10:00/mi), short quick stride.', 'Shins talk → walk it in.'] },
  { id: 'walk-run', cat: 'run', name: 'Walk/run', match: (s) => s.category === 'run' && /walk\/run/i.test(s.title),
    why: 'Re-introduces impact gently after a break. Pass = shins quiet the next morning.',
    how: ['Follow the jog/walk split in the plan.', 'Flat, soft surface, orthotics in.', 'Then M-RUN 15 min.'] },
  { id: 'long-run', cat: 'run', name: 'Long run', match: (s) => /long easy/i.test(s.title),
    why: 'Durability for the half marathon, built slowly for the shins. Capped at 7 mi; bike + strength carry the rest.',
    how: ['9:30–10:15 / mi on soft surface (Sammamish River Trail / Marymoor).', '1 min walk every 2 mi is allowed (9:1 run/walk from May).', 'Orthotics in. Grow ≤0.5 mi/wk. Then M-RUN 15 min.'] },
  { id: 'easy-run', cat: 'run', name: 'Easy run', match: (s) => s.category === 'run',
    why: 'Low-stress mileage or race-week openers.',
    how: ['Conversational pace.', 'Strides only where the plan says.'] },
  { id: 's-full-a', cat: 'strength', name: 'S-FULL-A', match: (s) => /S-FULL-A/.test(s.title),
    why: 'Posterior chain, pulling and lower-leg armour.',
    how: ['RDL · single-leg RDL · pull-ups · single-leg straight-knee calf raise · tib raises · straight-arm pulldown.', '3 × 6–10 (calf raises 3 × 10–12, slow), two reps in reserve.', 'From March: pogo hops 2 × 10 only if the shins are quiet.'] },
  { id: 's-full-b', cat: 'strength', name: 'S-FULL-B', match: (s) => /S-FULL-B/.test(s.title),
    why: 'Single-leg strength, hips, soleus and core.',
    how: ['Smith Bulgarian split squat · step-ups · single-leg bent-knee calf raise · seated soleus raise · tib raises · hip airplanes · Copenhagen plank · push-ups.', 'Lite (from March) = 30-min lower-leg + core version.'] },
  { id: 'ski', cat: 'other', name: 'Ski day', match: (s) => s.category === 'ski',
    why: 'Active rest. Skiing is the training.',
    how: ['Hydrate, eat, sleep.', 'No runs on ski trips. Optional hotel spin or M-RUN, not counted.'] },
  { id: 'rest', cat: 'rest', name: 'Rest / active rest / travel', match: (s) => s.category === 'rest' || s.category === 'travel',
    why: 'Adaptation happens here. Saturday is the weekly rest day: an easy hike or ski counts as active rest, not training.',
    how: ['No structured training. Hike or ski easy and conversational, or rest.', 'M-RUN mobility (15–20 min), a walk.', 'Log a hike or ski with + Add workout — it is active rest, not a make-up session.', 'On travel days: walk the airport, calf raises on the plane.'] },
];

// `by` = date it should be sorted by (drives the "needed by" badge).
// Item ids are stable keys for saved check-offs — don't rename them.
export const GEAR = [
  { section: 'prep', label: 'Prep', blurb: 'What you need to train well between now and race week.', groups: [
    { group: 'Swim', items: [
      { id: 'swim-fins', name: 'Short fins', note: 'Technique days', by: '2027-01-03' },
      { id: 'swim-snorkel', name: 'Centre-mount snorkel (optional)', note: 'Nice to have for drills; the plan no longer needs it', by: '2027-02-01' },
      { id: 'swim-paddles', name: 'Paddles', note: 'Wed + Thu pull sets', by: '2027-01-04' },
      { id: 'swim-wetsuit', name: 'Full-sleeve wetsuit', note: 'Get it before the first OWS (Apr 29); try it in the pool', by: '2027-04-15' },
      { id: 'swim-neoprene', name: 'Neoprene cap + booties', note: 'For lake swims under 58°F', by: '2027-04-25' },
      { id: 'swim-towfloat', name: 'Tow float', note: 'Every lake swim', by: '2027-04-25' },
      { id: 'swim-antifog', name: 'Anti-fog spray', note: '', by: '2027-04-25' },
    ] },
    { group: 'Bike', items: [
      { id: 'bike-aero', name: 'Clip-on aero bars', note: 'Fit them early and ride them indoors', by: '2027-03-01' },
      { id: 'bike-fit', name: 'Bike fit (with aero bars)', note: 'After the aero bars go on', by: '2027-03-15' },
      { id: 'bike-power', name: 'Power pedals / power meter', note: 'Outdoor power for pacing 150–160 W', by: '2027-04-01' },
      { id: 'bike-computer', name: 'GPS bike computer', note: 'Race power + nutrition alerts', by: '2027-04-01' },
      { id: 'bike-shoes', name: 'Bike shoes + cleats check', note: 'Match the pedals', by: '2027-04-01' },
      { id: 'bike-tune', name: 'Bike tune-up', note: 'Before outdoor season: drivetrain, cables, brake pads', by: '2027-04-15' },
      { id: 'bike-flat-kit', name: 'Saddle bag + CO2 + levers + multitool', note: 'Practise a tube change once', by: '2027-04-20' },
      { id: 'bike-bottles', name: 'Bottle cages + 2–3 bottles', note: 'Hydration for 4 h', by: '2027-04-20' },
      { id: 'bike-lights', name: 'Front + rear lights', note: 'Spring roads', by: '2027-04-20' },
      { id: 'bike-helmet', name: 'Helmet check / replace', note: 'Race-legal, under ~5 yrs old', by: '2027-04-20' },
    ] },
    { group: 'Run', items: [
      { id: 'run-shoes', name: 'Training shoes (fit orthotics)', note: 'New pair for the build', by: '2027-01-01' },
    ] },
    { group: 'Nutrition', items: [
      { id: 'nut-recovery', name: 'Recovery protein', note: 'After long days', by: '2027-01-01' },
      { id: 'nut-gels', name: 'Gels / chews to test', note: 'Test on every ride ≥ 2 h. Find out what the course serves', by: '2027-02-01' },
      { id: 'nut-drink', name: 'Drink mix / electrolytes', note: 'Carb drink for the bike', by: '2027-02-01' },
      { id: 'nut-salt', name: 'Salt tabs', note: '', by: '2027-04-01' },
    ] },
    { group: 'Tech & recovery', items: [
      { id: 'rec-roller', name: 'Foam roller', note: '', by: '2027-01-01' },
      { id: 'tech-hr', name: 'Chest HR strap', note: 'Accurate HR on the Keiser and bricks', by: '2027-01-04' },
      { id: 'rec-massage', name: 'Massage gun', note: 'Calves and shins', by: '2027-02-01' },
      { id: 'rec-compression', name: 'Compression socks', note: 'Long days and travel', by: '2027-02-15' },
      { id: 'tech-watch', name: 'Watch multisport mode set up', note: 'Practise transitions on bricks', by: '2027-04-01' },
    ] },
    { group: 'Logistics', items: [
      { id: 'log-register-vic', name: 'Register for 70.3 Victoria', note: 'Registered Dec 19, 2026', by: '2027-01-01' },
      { id: 'log-hotel', name: 'Book accommodation (Victoria)', note: 'Near Elk Lake or downtown', by: '2027-01-31' },
      { id: 'log-passport', name: 'Passport valid', note: '', by: '2027-02-01' },
      { id: 'log-ferry', name: 'Book ferry / travel', note: 'Bike-friendly sailing May 28', by: '2027-03-01' },
      { id: 'log-bike-travel', name: 'Bike transport plan', note: 'Rack or bike box', by: '2027-04-15' },
      { id: 'log-insurance', name: 'Travel / medical insurance (Canada)', note: '', by: '2027-05-15' },
    ] },
  ] },
  { section: 'race', label: 'Race day', blurb: 'Packed, tested and ready by race week.', groups: [
    { group: 'Swim', items: [
      { id: 'swim-goggles', name: 'Tinted + clear open-water goggles', note: 'Sunny vs overcast race morning', by: '2027-04-25' },
      { id: 'swim-glide', name: 'Anti-chafe (neck) + wetsuit lube', note: '', by: '2027-04-25' },
      { id: 'race-swim-pack', name: 'Swim bag packed', note: 'Wetsuit, both goggles, race cap, timing chip', by: '2027-05-27' },
    ] },
    { group: 'Bike', items: [
      { id: 'bike-tires', name: 'Race tires + spare tubes', note: 'Fresh tires, ~50 mi on them before race day', by: '2027-05-01' },
      { id: 'race-bike-check', name: 'Race-week bike check', note: 'Gears, brakes, bolts, tire pressure, chain lubed', by: '2027-05-24' },
      { id: 'race-bike-pump', name: 'Floor pump for race morning', note: '', by: '2027-05-27' },
    ] },
    { group: 'Run', items: [
      { id: 'race-run-shoes', name: 'Race shoes broken in', note: '~30 mi in them, orthotics fitted', by: '2027-05-01' },
      { id: 'run-laces', name: 'Elastic laces', note: 'Faster T2', by: '2027-04-01' },
      { id: 'run-belt', name: 'Race belt', note: 'Number + gels', by: '2027-05-01' },
      { id: 'run-visor', name: 'Visor / cap', note: '', by: '2027-05-01' },
    ] },
    { group: 'Nutrition', items: [
      { id: 'nut-plan', name: 'Written race nutrition plan', note: 'g carbs/hr, when and what', by: '2027-05-01' },
      { id: 'race-nut-breakfast', name: 'Race-morning breakfast', note: 'Same as your long-brick breakfast, ~3 h before the start', by: '2027-05-16' },
      { id: 'race-nut-pack', name: 'Race nutrition packed', note: 'Bottles mixed, gels on the bike, gels in the belt', by: '2027-05-29' },
    ] },
    { group: 'Kit', items: [
      { id: 'kit-trisuit', name: 'Tri suit', note: 'Wear it on long brick days and OWS', by: '2027-04-15' },
      { id: 'kit-sunglasses', name: 'Sunglasses', note: '', by: '2027-04-20' },
      { id: 'kit-bag', name: 'Transition bag + towel', note: '', by: '2027-05-15' },
      { id: 'kit-sunscreen', name: 'Sport sunscreen', note: '', by: '2027-05-15' },
    ] },
    { group: 'Logistics', items: [
      { id: 'race-guide', name: 'Read the athlete guide', note: 'Cutoffs, course maps, check-in times, transition rules', by: '2027-05-20' },
      { id: 'race-docs', name: 'Passport + ID + race confirmation packed', note: '', by: '2027-05-27' },
      { id: 'race-checkin', name: 'Athlete + bike check-in', note: 'Saturday May 29', by: '2027-05-29' },
    ] },
  ] },
];
