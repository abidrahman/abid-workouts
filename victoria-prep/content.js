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

export const ZONES = [
  { cat: 'swim', label: 'Swim', rows: [
    ['CSS', '1:45 / 100 yd'],
    ['Threshold reps', '1:43–1:47 / 100 yd'],
    ['Long continuous', '1:55–2:00 / 100 yd'],
    ['Retests', 'Feb 8 · Apr 12'],
  ] },
  { cat: 'bike', label: 'Bike', rows: [
    ['FTP', '~190 W (retest Jan 5 · Apr 6)'],
    ['Z2', '104–140 W · 130–145 bpm'],
    ['Sweet spot', '164–173 W'],
    ['Race power', '150–160 W'],
    ['Keiser miles', 'Estimated @ 16 mph'],
  ] },
  { cat: 'run', label: 'Run', rows: [
    ['Easy / long', '9:30–10:15 / mi'],
    ['Brick', '9:30–10:00 / mi, short quick stride'],
    ['Long run cap', '10 mi (May 9)'],
  ] },
];

export const OUTDOOR_RIDE_GOAL = 15;
export const OUTDOOR_WINDOW_START = '2027-03-01';

export const KEY_DATES = [
  ['2027-01-05', 'FTP retest #1'],
  ['2027-02-08', 'CSS retest #1'],
  ['2027-02-19', 'Japan ski trip (→ Mar 1)'],
  ['2027-03-02', 'Outdoor-ride window opens (goal: 15 outside by race day)'],
  ['2027-03-26', 'Whistler ski weekend (→ Mar 28)'],
  ['2027-04-06', 'FTP retest #2 → sets race power'],
  ['2027-04-12', 'CSS retest #2'],
  ['2027-04-30', 'First open-water swim (Pine Lake)'],
  ['2027-05-09', 'Peak long run — 10 mi'],
  ['2027-05-14', 'Race-distance OWS'],
  ['2027-05-15', 'Race-sim brick'],
  ['2027-05-17', 'Last strength session'],
  ['2027-05-28', 'Travel to Victoria'],
  ['2027-05-30', 'RACE DAY'],
];

export const GUARDRAILS = [
  ['Shins', 'Max 2 runs/wk (3 only in Apr–May and the 3rd is always a short brick). Long run never jumps more than ~1 mi. Pain that changes your gait → swap the next run for an equal-time Keiser ride. Never make it up later. Orthotics in for every run.'],
  ['Swim streak', 'Mon + Wed + Fri clear ~6,000 yd in most weeks. The Sunday technique swim is the first to drop. Japan week (Wk 8) is a planned pause.'],
  ['Strength', '2×/wk Jan–mid-Apr (S-FULL-B becomes a 30-min lite version from March), 1×/wk late Apr–May. Last session Mon May 17.'],
  ['Fuelling', 'Practise race nutrition on every ride ≥ 2 h. Build to 60–80 g carbs/hr by April.'],
  ['Unplanned days', 'Skiing or a big hike counts as the day’s training. Move the key session (long run, long ride, tempo) to the next free day; drop easy extras instead of stacking them.'],
];

export const STRENGTH = {
  'S-FULL-A': ['Romanian deadlift', 'Pull-ups', 'Straight-leg calf raise', 'Tibialis raises', 'Straight-arm pulldown'],
  'S-FULL-B': ['Smith Bulgarian split squat', 'Step-ups', 'Bent-knee calf raise', 'Tibialis raises', 'Copenhagen plank', 'Push-ups'],
};

// Ordered: first match wins. `match` receives a planned session.
export const WORKOUT_TYPES = [
  { id: 'race', cat: 'race', name: 'Race day', match: (s) => s.category === 'race',
    why: 'The whole point.',
    how: ['Swim: start controlled, sight every 6–8 strokes, settle to aerobic-plus.', 'Bike: 150–160 W, first 20 min ~145 W, eat and drink on schedule.', 'Run: start at easy pace, build only after mile 8.'] },
  { id: 'css-test', cat: 'swim', name: 'CSS test', match: (s) => /css test/i.test(s.title),
    why: 'Re-sets your swim pace zones.',
    how: ['Long warm-up with builds.', '400 all-out, 10 min easy, then 200 all-out.', 'CSS ≈ (400 time − 200 time) / 2 per 100.'] },
  { id: 'css-pyramid', cat: 'swim', name: 'CSS pyramid', match: (s) => /pyramid/i.test(s.title),
    why: 'Holds threshold pace while the rep length changes, which teaches pacing.',
    how: ['100-200-300-400-300-200-100 at 1:43–1:47 / 100.', '~20 s rest.', 'Breathe bilateral on the way down.'] },
  { id: 'threshold', cat: 'swim', name: 'Threshold reps', match: (s) => /threshold|sharpener/i.test(s.title),
    why: 'Raises CSS. Hold pace with short rest.',
    how: ['Hold every rep at CSS on a tight send-off.', 'The last rep should match the first.', 'Keep the stroke long, not just faster.'] },
  { id: 'fifties', cat: 'swim', name: '50s intervals', match: (s) => /50s/i.test(s.title),
    why: 'Speed plus turnover with lots of resets for technique.',
    how: ['Odd fast (0:47–0:50), even at CSS.', 'Quiet kick, early catch.', 'Use the pull set to groove left-side breathing.'] },
  { id: 'long-swim', cat: 'swim', name: 'Long continuous swim', match: (s) => /long continuous|aerobic/i.test(s.title) && s.category === 'swim',
    why: 'Race-specific endurance. Can you hold form for 30–40 min?',
    how: ['1:55–2:00 / 100 yd, bilateral breathing.', 'Sight every 6th length from April.', 'Negative-split the second half.'] },
  { id: 'technique', cat: 'swim', name: 'Technique / tools', match: (s) => /technique/i.test(s.title),
    why: 'Drills, breaststroke and toys. First swim to drop if the week is tight.',
    how: ['Scull, closed-fist, single-arm, catch-up.', 'Breaststroke timing (pull–breathe–kick–glide).', 'Fins + snorkel kick for body position.'] },
  { id: 'ows', cat: 'swim', name: 'Open-water swim', match: (s) => s.flags?.ows,
    why: 'Wetsuit, cold water, sighting and starts. The race-day skills you can’t get in a pool.',
    how: ['Never alone: buddy + tow float.', 'Neoprene cap/booties under 58°F; under 55°F cut it short.', 'Sight every 6–8 strokes on a fixed shore target.'] },
  { id: 'ftp-test', cat: 'bike', name: 'FTP test', match: (s) => s.category === 'bike' && /ftp test/i.test(s.title),
    why: 'Re-cuts every bike zone. The April test sets race power. Indoor on the Keiser.',
    how: ['20 min warm-up with openers.', '5 min hard, 10 easy, then 20 min all-out.', 'FTP = 95% of the 20-min average.'] },
  { id: 'tempo', cat: 'bike', name: 'Tempo', match: (s) => s.category === 'bike' && /tempo/i.test(s.title),
    why: 'Sweet-spot / race-power work that builds the race engine. Indoor on the Keiser so the power is controlled.',
    how: ['Sweet spot 164–173 W unless the plan says otherwise.', 'Cadence 85–95.', 'Brick run straight after.'] },
  { id: 'long-ride', cat: 'bike', name: 'Long', match: (s) => s.category === 'bike' && /long ride/i.test(s.title),
    why: 'Aerobic base, fuelling practice and, outside, bike handling. Can go outside: counts toward the outdoor-ride goal.',
    how: ['Z2 104–140 W / 130–145 bpm.', 'Eat on a timer: 60–80 g carbs/hr by April.', 'Outside: practise bottle grabs, corners and gearing; Keiser is the weather fallback.'] },
  { id: 'easy-ride', cat: 'bike', name: 'Easy', match: (s) => s.category === 'bike' && /easy/i.test(s.title),
    why: 'Extra aerobic time with low stress. Can go outside: counts toward the outdoor-ride goal.',
    how: ['Z2 the whole time.', 'Indoors: single-leg drills for pedal stroke.', 'Should feel easier at the end than the start.'] },
  { id: 'brick', cat: 'run', name: 'Brick run', match: (s) => s.flags?.brick,
    why: 'Teaches the legs to run off the bike.',
    how: ['Out the door within 5 min of the ride.', 'Easy (~9:30–10:00/mi), short quick stride.', 'Shins talk → walk it in.'] },
  { id: 'long-run', cat: 'run', name: 'Long run', match: (s) => /long easy/i.test(s.title),
    why: 'Durability for the half marathon, built slowly for the shins.',
    how: ['9:30–10:15 / mi on soft surface (Sammamish River Trail / Marymoor).', '1 min walk every 2 mi is allowed.', 'Orthotics in. Never jump more than ~1 mi.'] },
  { id: 'easy-run', cat: 'run', name: 'Easy run', match: (s) => s.category === 'run',
    why: 'Low-stress mileage or race-week openers.',
    how: ['Conversational pace.', 'Strides only where the plan says.'] },
  { id: 's-full-a', cat: 'strength', name: 'S-FULL-A', match: (s) => /S-FULL-A/.test(s.title),
    why: 'Posterior chain, pulling and lower-leg armour.',
    how: ['RDL · pull-ups · straight-leg calf raise · tib raises · straight-arm pulldown.', '3 × 6–10, two reps in reserve.', 'Lite = ~60% loads, 30 min.'] },
  { id: 's-full-b', cat: 'strength', name: 'S-FULL-B', match: (s) => /S-FULL-B/.test(s.title),
    why: 'Single-leg strength, hips and core.',
    how: ['Smith Bulgarian split squat · step-ups · bent-knee calf raise · tib raises · Copenhagen plank · push-ups.', 'Lite (from March) = 30-min lower-leg + core version.'] },
  { id: 'ski', cat: 'other', name: 'Ski day', match: (s) => s.category === 'ski',
    why: 'Active rest. Skiing is the training.',
    how: ['Hydrate, eat, sleep.', 'Optional easy runs are not counted.'] },
  { id: 'rest', cat: 'rest', name: 'Rest / travel', match: (s) => s.category === 'rest' || s.category === 'travel',
    why: 'Adaptation happens here.',
    how: ['Mobility, a walk, calf/tib stretches.', 'On travel days: walk the airport, calf raises on the plane.'] },
];

// `by` = date it should be sorted by (drives the "needed by" badge).
// Item ids are stable keys for saved check-offs — don't rename them.
export const GEAR = [
  { section: 'prep', label: 'Prep', blurb: 'What you need to train well between now and race week.', groups: [
    { group: 'Swim', items: [
      { id: 'swim-fins', name: 'Short fins', note: 'Technique days', by: '2027-01-03' },
      { id: 'swim-snorkel', name: 'Centre-mount snorkel', note: 'Technique days', by: '2027-01-03' },
      { id: 'swim-paddles', name: 'Small paddles', note: 'For pull sets', by: '2027-01-04' },
      { id: 'swim-wetsuit', name: 'Full-sleeve wetsuit', note: 'Get it before the first OWS (Apr 30); try it in the pool', by: '2027-04-15' },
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
      { id: 'bike-bottles', name: 'Bottle cages + 2–3 bottles', note: 'Hydration for 3 h', by: '2027-04-20' },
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
      { id: 'log-register-vic', name: 'Register for 70.3 Victoria', note: '', by: '2027-01-01' },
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
      { id: 'race-nut-breakfast', name: 'Race-morning breakfast', note: 'Same as your long-brick breakfast, ~3 h before the start', by: '2027-05-15' },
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
