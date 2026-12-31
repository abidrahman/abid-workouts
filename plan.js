/**
 * plan.js — Fall 2026 training block (Sep 21, 2026 → Jan 3, 2027)
 *
 * Block intent
 * ------------
 * This is a *base* block, not a race build. It sets up two 70.3s in 2027
 * (Victoria, late May; Tri-Cities, late Sep) whose formal prep starts in January.
 * Four priorities, in order:
 *
 *   1. Swim — break the plateau. The limiter is aerobic capacity and training
 *      density, not raw speed. Sep 2026 data: 50s at 0:45–0:50 (1:30–1:40/100yd)
 *      but 1,750 yd continuous at 2:11/100yd with HR drifting 121 → 155. A ~35s/100
 *      spread between sprint and continuous pace is far too wide. Fix = fixed
 *      send-offs instead of "rest until ready", real threshold volume, and a 4th
 *      weekly session. Volume goes 6,200 -> 9,500 yd/wk.
 *   2. Run — rebuild from ~5 km/wk to a 5-mile race (Sat Dec 5) without waking up the
 *      shins. MRIs were clean; CECS + shin splint history is the constraint.
 *      Volume/frequency spikes are the primary trigger, hard surfaces secondary.
 *      Single run per week until the custom orthotics arrive (~Oct 5–11).
 *   3. Strength — legs, lower leg, hips, flexibility. No back squat, no conventional
 *      deadlift. Barbell RDL and Smith-machine Bulgarian split squats are the anchors.
 *   4. Bike — hold 2–3x/wk, migrate indoors (Keiser M3i, which has power) as winter
 *      arrives. No smart trainer until the January 70.3 block.
 *
 * Standing constraint: Mt. Rainier summit attempt is on the table for early summer
 * 2027, so stair/pack work stays alive year-round even though it isn't a focus here.
 *
 * Nov 4 re-cut (Weeks 7–15)
 * -------------------------
 * The original second half asked for too much and sessions were getting missed, so
 * the load comes down everywhere except the pool:
 *   - Swim: unchanged. Mon + Wed + Fri alone clear 6,000 yd, so the Tuesday technique
 *     swim is the first thing to drop on a bad week and the streak still holds.
 *   - Run: two runs a week, 3–6 mi total — a Thursday run with a partner (her tempo is
 *     your steady) and an easy weekend long run. Race stays Sat Dec 5. No ramp
 *     beyond that until January.
 *   - Bike: 1–2 indoor rides plus the weekend flex slot. FTP retest moves to January —
 *     a test inside a calorie deficit would underread it.
 *   - Body comp: losing ~15 lb on a ~400–500 kcal/day deficit, protein 130–150 g/day,
 *     strength held at 2×/wk to keep the muscle. Eat normally before the CSS tests
 *     and the race. Realistic pace is 0.5–0.7 kg/wk: ~9–13 lb by Dec 31, 15 lb by
 *     mid-to-late January.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Block constants
// ─────────────────────────────────────────────────────────────────────────────

export const blockMeta = {
  name: "Fall 2026 Base",
  startDateKey: "2026-09-21",
  endDateKey: "2027-01-03",
  raceDateKey: "2026-12-05",
  raceName: "Redmond Reindeer Romp 5 mile",
  bodyWeightKg: 72.6,
};

/**
 * Swim pace anchors, per 100 yd in a 25 yd pool.
 *
 * CSS (Critical Swim Speed) is the single most useful number in this block. It is
 * measured in Week 1 with a 400 yd + 200 yd time trial:
 *
 *     CSS pace per 100 yd = (400 − 200) / (T400 − T200) ... expressed as time per 100
 *     i.e. CSS seconds per 100 = (T400 − T200) / 2
 *
 * Tested Mon Sep 21 2026: 400 in 7:06, 200 in 3:20 → CSS = 1:53/100 yd. The zones below
 * are all derived from that number. Retested Week 8 and Week 15.
 *
 * Retested Tue Nov 10 2026: 400 in 6:34.5, 200 in 3:19.1. The formula gives 1:38, which
 * is impossible — it is faster than the 200 was swum at — because the 200 was not a true
 * max (it faded from 22 s to 27 s per length). The working CSS is set at 1:45: the 400
 * pace of 1:38.6 plus the same ~6 s gap the Week 1 numbers showed. Every zone and
 * send-off below is re-cut from 1:45.
 */
export const swimTests = [
  {
    label: "Week 1 baseline",
    date: "2026-09-21",
    t400: "7:06",
    t200: "3:20",
    css: "1:53",
    note: "First CSS test. The 400/200 ratio is 2.13, inside the normal 2.10–2.20 band, so the number is internally consistent. What the ratio cannot detect is both swims being submaximal together, and that now looks like what happened: on Oct 5 the warm-up 400 came in at 7:07.5 and the 5 × 200 that followed averaged 1:47.6/100 without fading. Treat 1:53 as a soft floor rather than a true threshold until Nov 10 re-measures it.",
  },
  {
    label: "Week 8 retest",
    date: "2026-11-10",
    t400: "6:34",
    t200: "3:19",
    css: "1:45",
    note: "400 in 6:34.5, down 31.5 s from Week 1 (1:38.6/100) and past the Strong target of 6:44. The 200 (3:19.1) barely moved and was slower per 100 than the 400 — it opened at 22 s and faded to 27.6 s a length — so the formula's 1:38 is not real. Working CSS set to 1:45 (400 pace + ~6 s). Pacing note on the 400: the first length was the fastest (21.7 s), then steady 24–26 s.",
  },
];

/**
 * Week 8 retest target.
 *
 * These were re-cut on Oct 7 after two sessions showed the Sep 21 400 was almost
 * certainly not a maximal effort: the Oct 5 *warm-up* 400 came in at 7:07.5, within
 * 1.5 s of the all-out test, and the 5 × 200 that followed held 1:47.6/100 with no
 * fade. You cannot warm up at your own 400 TT pace. The 200 looks closer to honest
 * but is probably still soft — Oct 7 held ten fast 50s at 1:36.4/100 on a 1:10
 * send-off, which is quicker than the 1:40/100 the 200 TT was swum at.
 *
 * The trap in this test is that CSS only measures the *gap* between the two swims, so
 * it is entirely possible to get materially faster and watch CSS barely move. Chase
 * the 400 and 200 times below; treat the CSS column as the arithmetic that falls out
 * of them, not as the goal.
 */
export const swimTestTarget = {
  week: 8,
  date: "2026-11-10",
  rows: [
    { label: "Sep 21 baseline", t400: "7:06", t200: "3:20", css: "1:53" },
    { label: "Floor — an honest test, no fitness gained", t400: "7:00", t200: "3:18", css: "1:51" },
    { label: "Good — the number to aim at", t400: "6:52", t200: "3:16", css: "1:48" },
    { label: "Strong", t400: "6:44", t200: "3:12", css: "1:46" },
    { label: "Nov 10 result — 200 not a true max; working CSS", t400: "6:34", t200: "3:19", css: "1:45" },
  ],
  caveat:
    "Two execution notes, both learned the hard way. First, warm up genuinely easy — 2:08–2:13/100, not the 1:45s of the last two sessions — because a 400 TT off a hard warm-up is just a second hard swim. Second, pace the 400 off the clock and not off feel: 1:42 for the first 100, 1:43s through the middle, empty the tank on the last 50. Then 5 min full rest before the 200. Run the protocol identically or the comparison means nothing.",
};

export const swimPaceZones = [
  { zone: "Easy / recovery", pace: "2:03–2:10", cue: "CSS + 18–25 s. Conversational. Warm-up, cool-down, and the technique swim." },
  { zone: "Aerobic (Z2)", pace: "1:55–2:00", cue: "CSS + 10–15 s. What a long continuous swim should feel like. Nose-breathing calm — if HR climbs past 135, drift back toward 2:00." },
  { zone: "CSS / threshold", pace: "1:43–1:47", cue: "Your Nov 10 working CSS of 1:45, give or take 2 s. The engine of this block — comfortably hard, repeatable for 20–40 min of work." },
  { zone: "Fast (VO2)", pace: "1:37–1:40", cue: "CSS −5 to −8 s. 50s and short 100s — roughly your new 400 TT pace — still with a clean catch and a long stroke." },
  { zone: "Sprint", pace: "1:30–1:35", cue: "25s and the last 50 of a set. Anything under 1:35 is a genuine sprint, so use it sparingly." },
];

/**
 * Send-offs re-cut from the Nov 10 working CSS of 1:45 (threshold 100s on CSS + 20 s,
 * aerobic 100s on CSS + 35 s). If the last two reps of a CSS set slip past 1:48, go
 * back up 5 s per 100 for that session rather than grinding.
 */
export const swimSendOffs = [
  { set: "100 aerobic", sendOff: "2:20", rest: "~25 s" },
  { set: "100 threshold (CSS)", sendOff: "2:05", rest: "~20 s" },
  { set: "100 fast", sendOff: "2:20", rest: "~42 s" },
  { set: "50 aerobic", sendOff: "1:10", rest: "~12 s" },
  { set: "50 threshold (CSS)", sendOff: "1:00", rest: "~8 s" },
  { set: "50 fast", sendOff: "1:10", rest: "~21 s" },
  { set: "200 threshold (CSS)", sendOff: "4:10", rest: "~40 s" },
];

export const heartRateZones = [
  { zone: "Run — easy", range: "140–152 bpm", cue: "Every easy run lives here. If it drifts above, walk it back." },
  { zone: "Run — steady / tempo", range: "158–168 bpm", cue: "Thursday quality only, and never for long early in the block." },
  { zone: "Bike — Z2 endurance", range: "130–145 bpm", cue: "Matches the Sep 17 outdoor ride (136 bpm avg). The Sep 23 spin ran 140–150, a touch hot — aim for the middle of the band, not the top." },
  { zone: "Bike — threshold", range: "155–165 bpm", cue: "Spin-bike intervals. Now paired with watts — see the FTP test log. Where the two disagree, trust the watts: power is what you did, heart rate is how you felt about it." },
];

/**
 * FTP is the bike's CSS: the highest power holdable for roughly an hour, taken as 95% of
 * a 20 min all-out average. Every bike interval in this block is a percentage of it.
 *
 * One caveat worth repeating every time this number is used: it is a Keiser console
 * figure, and Keiser estimates watts from resistance and cadence rather than measuring
 * strain. It is consistent enough to train against and to compare against itself, but it
 * is not transferable — a different bike, or a real power meter, will give a different
 * number for the same effort. Retest on the same equipment or not at all.
 */
export const ftpTests = [
  {
    label: "Week 2 baseline",
    date: "2026-10-01",
    avg20: "196 W",
    ftp: "186 W",
    wkg: "2.56 W/kg",
    note:
      "Split 205 W for 10 min, 195 W for 5 min, 180 W for the last 5 — a 12% fade. That shape is the signature of opening above threshold rather than of nutrition or sleep, which tend to lower the whole curve or cause a late cliff instead of a steady slide from minute ten. The plan said to open at 195 and the opening was 205. The cost is small — an even ride was probably worth 190-odd — so 186 W is the honest number to train against, and a mild underestimate rather than an optimistic one. It also lands inside the 180–200 W predicted from the Sep 23 Z2 ride, which means the estimate and the test agree.",
  },
];

/**
 * Originally Week 8 (Nov 11). Moved to the first week of January in the Nov 4 re-cut:
 * a 20 min test ridden inside a calorie deficit reads low, and a low number would set
 * every January watt target too easy.
 */
export const ftpTarget = {
  week: 16,
  date: "2027-01-06",
  rows: [
    { label: "Now (Oct 1)", avg20: "196 W", ftp: "186 W", wkg: "2.56 W/kg" },
    { label: "Good — +5%", avg20: "206 W", ftp: "195 W", wkg: "2.69 W/kg" },
    { label: "Strong — +10%", avg20: "216 W", ftp: "205 W", wkg: "2.82 W/kg" },
  ],
  caveat:
    "Moved from Nov 11 to the first week of January, at the start of the 70.3 build — testing mid-deficit would underread it. Eat normally for two days beforehand. Pace it evenly this time. The whole test is a pacing exercise: the number you get is the number you could hold for the full twenty minutes, so a fast first five buys nothing and costs the last ten. Same bike, same warm-up, and open at the target rather than at what feels good.",
};

/**
 * Cut from the tested 186 W. Sweet spot and threshold overlap tempo and each other on
 * purpose — sweet spot is defined as the top of tempo and the bottom of threshold, which
 * is exactly why it returns the most fitness per unit of fatigue.
 */
export const bikePowerZones = [
  { zone: "Recovery", percent: "< 55%", watts: "< 102 W", cue: "Spinning between intervals. Should feel like nothing." },
  { zone: "Endurance (Z2)", percent: "56–75%", watts: "104–140 W", cue: "Every easy ride. Note that the Sep 23 spin ran 130–150 W, so its top half was already tempo — this is the band it should have been in." },
  { zone: "Tempo", percent: "76–90%", watts: "141–167 W", cue: "Steady, breathy, sustainable. Rarely prescribed on its own here — it mostly shows up as the back half of a long ride." },
  { zone: "Sweet spot", percent: "88–93%", watts: "164–173 W", cue: "The workhorse of this block. Hard enough to move FTP, cheap enough in recovery that it does not steal from the swim and run days." },
  { zone: "Threshold", percent: "95–105%", watts: "177–195 W", cue: "Around and just above FTP, 155–165 bpm. The 8 min repeats live here." },
  { zone: "VO2max", percent: "106–120%", watts: "197–223 W", cue: "Short, sharp, sparingly. Raises the ceiling that sweet spot sits under." },
  { zone: "70.3 race pace", percent: "70–75%", watts: "130–140 W", cue: "What today's FTP would let you ride for 56 miles while still running off it. Worth knowing because it is the gap: see the target below." },
];

/**
 * The reason the winter bike block exists. A 3-hour 70.3 split on Victoria's terrain
 * wants an FTP near 220–240 W, because the leg is ridden at 70–75% of FTP — you have to
 * run a half marathon afterwards. At 186 W, race intensity is about 134 W, which on a
 * flat course is roughly 17.7 mph and a 3:10 split, and Victoria is not flat.
 */
export const ftpGoal = {
  current: "186 W",
  target: "220–240 W",
  targetWkg: "3.0–3.3 W/kg",
  deadline: "Victoria 70.3, late May 2027",
  note:
    "An 18–29% gain. That is a lot to ask of six weeks and an entirely reasonable ask of eight months, which is what there is — this block only has to deliver the first third of it.",
};

// ─────────────────────────────────────────────────────────────────────────────
// Narrative / overview content
// ─────────────────────────────────────────────────────────────────────────────

export const summaryCards = [
  {
    label: "Block focus",
    value: "Swim engine",
    detail: "Break the plateau: 6,200 → 9,500 yd/wk on fixed send-offs, not open rest",
  },
  {
    label: "Race",
    value: "5 mile",
    detail: "Redmond Reindeer Romp · Sat Dec 5 · no heavy prep, just arrive with quiet shins",
  },
  {
    label: "Run rule",
    value: "2 runs/wk",
    detail: "3–6 mi a week from Nov 4 — a partner run Thursday, an easy long run at the weekend",
  },
  {
    label: "Body comp",
    value: "−15 lb",
    detail: "~400–500 kcal/day deficit, 130–150 g protein, strength held at 2×/wk. Fuel the key swims",
  },
  {
    label: "Next block",
    value: "70.3 prep",
    detail: "Formal Victoria build starts January — this block builds the base it stands on",
  },
];

export const phases = [
  {
    date: "Sep 21 – Oct 11",
    title: "Reset + measure",
    detail:
      "Establish the 4-swim week and the send-off habit. Test CSS and FTP so the rest of the block has real numbers. Running stays at one run per week until the orthotics land — this is the non-negotiable part.",
  },
  {
    date: "Oct 12 – Nov 8",
    title: "Build I — swim volume, run ramp",
    detail:
      "Orthotics in: running goes to two, then three sessions a week at roughly +10%/wk. Swim threshold volume climbs. The New York trip (Oct 25 – Nov 3) runs as a travel block: two swims at the Chinatown YMCA hold the 6,000 yd floor, band circuits stand in for the lifts, and swims are back-loaded after the return.",
  },
  {
    date: "Nov 9 – Dec 6",
    title: "Build II — hold the swim, lighten everything else",
    detail:
      "Re-cut on Nov 4 because the original load was costing missed sessions. Swimming stays as written, with the CSS retest on Nov 10. Running holds at two runs and 3–6 mi a week — a partner run and an easy long run topping out at 6 km — into the Sat Dec 5 race. One indoor ride plus the flex slot; the FTP retest moves to January. All of it sits on a ~400–500 kcal/day deficit.",
  },
  {
    date: "Dec 7 – Dec 20",
    title: "Travel maintenance",
    detail:
      "Florida and North Carolina. Swims are front-loaded in Seattle Mon–Wed to protect the 6,000 yd streak, then the trip is run- and bodyweight-led until the North Carolina gym restores a normal week.",
  },
  {
    date: "Dec 21 – Jan 3",
    title: "Winter base → January on-ramp",
    detail:
      "Edmonton through Dec 28 with full gym access, then home. Rebuild the rhythm, close the block with a final CSS test back in the home pool, and hand a clean aerobic base to the Victoria 70.3 build.",
  },
];

export const weekTargets = [
  { value: "15", label: "weeks, Sep 21 → Jan 3" },
  { value: "4", label: "swims per week (was 3)" },
  { value: "6,200→9,500", label: "weekly swim yards" },
  { value: "5–10", label: "weekly run km (3–6 mi) from Nov" },
  { value: "2", label: "strength sessions per week" },
  { value: "1–3", label: "bikes per week, flex slot included" },
  { value: "0", label: "weeks under the 6,000 yd swim streak" },
];

export const swimMethodologyCards = [
  {
    title: "Send-offs, not open rest",
    metric: "Fixed pace clock",
    detail:
      "The Sep data shows ~45 s rest on 50s and ~70 s on 100s — a work:rest ratio near 1:1. That trains speed you already have and never stresses the aerobic system. Every main set in this block leaves on the clock, and the send-off is the workout.",
  },
  {
    title: "CSS is the anchor",
    metric: "400 + 200 TT",
    detail:
      "Critical Swim Speed replaces guesswork. Tested Week 1, retested Week 8 and Week 15. Threshold 100s go on CSS+20 s, aerobic 100s on CSS+35 s. If CSS drops 6 s/100 across the block, the plateau is broken.",
  },
  {
    title: "Close the sprint-to-distance gap",
    metric: "35 s/100 → under 20",
    detail:
      "50s at 1:30–1:40/100 next to a continuous pace of 2:11/100 is a pure endurance gap. Long continuous swims progress 1,000 → 2,400 yd, and HR drift on them is the metric that matters — not the pace.",
  },
  {
    title: "Bilateral breathing, built gradually",
    metric: "Left side competent by Week 12",
    detail:
      "Revised after Oct 2, where breathing left inside a continuous 1,200 sank the hips and feet immediately. The target is competence breathing left, not breathe-3 as a race pattern — a 70.3 is raced every 2 to the strong side, and the left side exists for sighting, sun, chop and a swimmer on your right. That reframe matters: it turns an unreachable default into a skill with a ladder. Side kick, then side kick + breathe, then left-breathing single-arm, then 6-3-6 and catch-up breathing left, then easy 25s and 50s with rest. The Nov 5 breathe-3 test sank, so continuous swims get it back in Week 12 at the earliest, and only once left-only 50s with fins are calm.",
  },
  {
    title: "Shoulder-safe progression",
    metric: "Paddles from Week 5",
    detail:
      "Three months of consistent swimming is still a young training age for the shoulder. Fins and snorkel come first; small paddles enter in Week 5 and stay capped at ~400 yd per session. Any shoulder pain above 2/10 means paddles come out for a week.",
  },
  {
    title: "Breaststroke as a real skill",
    metric: "200 yd every Wednesday",
    detail:
      "Useful as active recovery, as an open-water reset when a 70.3 swim gets chaotic, and as a break from freestyle-only shoulder loading. Built deliberately rather than dabbled in.",
  },
];

/**
 * The drill library. Workout notes name a drill; this is where the drill is
 * explained, so the prescription stays short and the teaching lives in one place.
 *
 * Gear rule that drives the `gear` field: a center-mount snorkel sits on the
 * centreline of your face, so it only works when you are flat and face-down.
 * Rotate past roughly 45–60° and the tube goes sideways and floods. Any drill
 * that puts you on your side is therefore fins-only.
 */
export const swimDrills = [
  {
    name: "Front kick",
    aliases: ["flutter kick on front", "front flutter kick", "kick on front"],
    gear: "Snorkel + fins",
    what: "Kick on your front, arms extended in front or flat at your sides, face down, eyes straight at the bottom.",
    feel: "Hips high and the kick coming from the hip, not the knee — small, fast, ankles loose. Your head is the rudder: lift it and the hips sink.",
    mistake: "Bending at the knee like pedalling a bike, and kicking big and slow because it feels more powerful. It isn't.",
    why: "This is the drill the snorkel exists for. With breathing removed you can actually feel where your hips are sitting.",
  },
  {
    name: "Side kick",
    aliases: ["side kick", "side-kick"],
    gear: "Fins only — no snorkel",
    what: "Kick on one side, lead arm extended, top arm resting along your hip, body rotated a full 90°, head in line with your spine.",
    feel: "Balance. You should be able to hold it without sculling to stay up. Press the lead armpit lightly down and stack the top hip directly over the bottom one.",
    mistake: "Rolling only 45° and calling it a side. Also craning your neck to look forward — keep the head in line and breathe by rolling slightly.",
    why: "At a true 90° a center-mount snorkel is lying sideways and will flood, which is why this one is fins-only.",
  },
  {
    name: "Side kick + breathe",
    aliases: ["side kick breathe", "side-kick + breathe", "sweet spot", "side kick with breath"],
    gear: "Fins only — no snorkel",
    what: "Side-kick on your weak (left) side, lead arm extended as a rail. Stay there and take relaxed breaths by rolling your face just clear of the water, then rolling it back down. No stroke at all — just kick, breathe, kick.",
    feel: "That you can get air on the left without anything else changing. The lower goggle stays in the water and the head rests on the lead shoulder rather than lifting off it.",
    mistake: "Pressing down on the lead arm to lever the face up. That is the exact move that drops your hips — the lead arm is a rail, not a lever. Also stopping the kick to breathe.",
    why: "This is the rung between rotating well and breathing well. Side kick teaches balance with no air; breathe-3 asks for balance and air at full stroke rate. This one asks for air while the balance is already solved, which is why it is the drill to start with when the left side sinks.",
  },
  {
    name: "Left-breathing single-arm",
    aliases: ["left-breathing single-arm", "single-arm left breathe", "one-arm left breathing"],
    gear: "Fins — no snorkel",
    what: "Right arm stays extended in front as a rail. Left arm does every stroke, and you breathe to the left on every one.",
    feel: "A breath that arrives because the body rotated, not because the neck turned. The extended right arm gives you something to balance against while the timing is still new.",
    mistake: "Pushing down on the extended right arm each time you go for air. Keep it patient and slightly deep — it holds a line, it does not hold you up.",
    why: "Bridges the gap between side kick and real swimming. You get the left breath many times per length with the support still present, which is the repetition the pattern needs before it survives a full stroke.",
  },
  {
    name: "6-1-6",
    aliases: ["6-1-6 left", "6-1-6 right", "six-one-six", "6 1 6"],
    gear: "Fins only — no snorkel",
    what: "From the side-kick position: six kicks on your left side, one full stroke, six kicks on your right, repeat.",
    feel: "The hips drive the rotation and the arm just goes along with it. The single stroke should land you cleanly stacked on the other side, not halfway.",
    mistake: "Yanking yourself over with the arm, cutting the six kicks short, and quietly only rotating well to the strong side.",
    why: "Your rotation and your breathing share the same movement. This is the drill that fixes the left side — expect it to feel clumsy, that's the information.",
  },
  {
    name: "6-3-6",
    aliases: ["6-3-6", "six-three-six", "6 3 6"],
    gear: "Fins only — no snorkel",
    what: "Like 6-1-6, but three full strokes between the side-kick holds: six kicks on your side, three strokes, six kicks on the other side. Breathe left on the hold that lands you on your left.",
    feel: "Rhythm surviving a few real strokes before the reset. The breath comes in the hold, so the strokes in between can stay long and level.",
    mistake: "Rushing the three strokes to get back to the rest, and lifting the head instead of rolling into the hold.",
    why: "Added Nov 5, when 6-1-6 and 3/5/3 felt fine but left-only and breathe-3 sank. This is the missing rung: real strokes with a built-in pause, so the left breath gets a full-stroke context without the pressure of one every three strokes.",
  },
  {
    name: "Catch-up breathing left",
    aliases: ["catch-up breathing left", "catch-up with a left breath", "catch-up left breath"],
    gear: "Fins — no snorkel",
    what: "Catch-up freestyle, breathing to the left. Because one arm is always out front, you rotate onto a long, supported right arm every time you breathe.",
    feel: "That the extended right arm is a rail you slide past, not a lever you push on. One goggle stays in the water.",
    mistake: "Pressing the extended arm down to lift the face — the single most likely reason the hips sink on the left breath.",
    why: "Sits between left-breathing single-arm and full left-only freestyle: both arms work, but the timing is slowed down enough that the breath can be fixed before stroke rate takes it away.",
  },
  {
    name: "Catch-up",
    aliases: ["catch-up", "catch up"],
    gear: "Snorkel + fins",
    what: "Full freestyle, but the lead arm stays extended out front until the recovering hand touches it, then they swap.",
    feel: "A long, patient front end — one arm is always extended. This is front-quadrant timing.",
    mistake: "Letting the lead arm drop early, and crossing the centreline as the hand comes in to touch.",
    why: "Forces extension and stops the stroke from turning into a windmill where both arms are pulling at once.",
  },
  {
    name: "Fingertip drag",
    aliases: ["fingertip drag", "finger drag", "fingertip-drag"],
    gear: "Fins; snorkel optional",
    what: "Normal freestyle, but your fingertips drag along the surface through the entire recovery.",
    feel: "A high elbow and a heavy, relaxed hand. It should feel unhurried — the recovery is the rest part of the stroke.",
    mistake: "Swinging the arm wide around the side instead of leading with the elbow.",
    why: "You cannot drag your fingertips without a high elbow, so the drill enforces the shape rather than asking you to remember it.",
  },
  {
    name: "Single-arm freestyle",
    aliases: ["single-arm", "single arm", "one-arm", "single-arm freestyle"],
    gear: "Snorkel + fins",
    what: "One arm does all the work. The other stays extended in front (harder, better balance) or rests at your side (more rotation).",
    feel: "Exactly where in the pull you lose pressure. With only one arm there is nowhere to hide a weak catch.",
    mistake: "Rushing the front of the stroke, and forgetting to rotate because only one side is moving.",
    why: "The snorkel matters here — breathing during single-arm is awkward enough that it wrecks the drill.",
  },
  {
    name: "Front scull",
    aliases: ["front scull", "sculling", "scull"],
    gear: "Snorkel + pull buoy or fins",
    what: "Face down, forearms vertical, hands sweeping in and out in front of your head in small continuous figure-eights.",
    feel: "Pressure pushing back toward your feet, not down toward the bottom. This is what 'grip on the water' actually means.",
    mistake: "Pressing down, which lifts your chest, drops your legs and stalls you.",
    why: "The catch is the hardest thing in freestyle to feel. Sculling slows it down enough to notice.",
  },
  {
    name: "Closed-fist",
    aliases: ["closed-fist", "closed fist", "fist drill"],
    gear: "None",
    what: "Swim with your fists closed, then open the hands for the following length.",
    feel: "With no hand you are forced onto the forearm. The lesson is the contrast when the hand comes back.",
    mistake: "Going easy. Swim it at normal effort or there is no contrast to feel.",
    why: "Teaches the forearm to do its share instead of the hand doing everything.",
  },
  {
    name: "Breathe-3",
    aliases: ["breathe-3", "breathe 3", "bilateral breathing", "breathing every 3"],
    gear: "None",
    what: "Breathe every third stroke, which alternates the side you breathe to.",
    feel: "Even. If one side feels like a different stroke, that is the asymmetry you are here to remove.",
    mistake: "Forcing it inside a hard set or a long continuous swim. Tried in the Oct 2 long swim and the hips and feet sank immediately — this drill is the top of the ladder, not the way onto it. Keep it to short easy 50s with rest until the left breath is stable there.",
    why: "You currently breathe right every two strokes. This is the single habit that unlocks the balanced stroke — but it is the last rung, reached through side kick, side kick + breathe and left-breathing single-arm, not jumped to.",
  },
  {
    name: "3/5/3 breathing",
    aliases: ["3/5/3", "3-5-3", "breathing ladder"],
    gear: "None",
    what: "Three strokes between breaths, then five, then back to three, through the warm-up.",
    feel: "A long, steady exhale. The five teaches you that you are rarely short of air — you are short of exhale.",
    mistake: "Holding your breath and then gasping. Breathe out the whole time your face is down.",
    why: "Directly relevant to the left side sinking. Going from every-2 to every-3 means longer between breaths, so an incomplete exhale leaves you air-hungry, and air hunger makes you lift the head instead of rotating — which is what drops the hips. Fixing the exhale removes the reason to lift.",
  },
  {
    name: "Breaststroke timing",
    aliases: ["breaststroke timing", "breaststroke"],
    gear: "None — no snorkel",
    what: "Pull, breathe, kick, glide — deliberately one thing at a time, with a pause on the glide.",
    feel: "The glide. Breaststroke is the one stroke where doing less, later, is faster.",
    mistake: "Rushing into the next pull before the glide has happened, so you fight your own kick.",
    why: "Your second stroke should be honest, not a novelty — and the breath is part of the timing, so no snorkel.",
  },
  {
    name: "Stroke-count ladder",
    aliases: ["stroke-count ladder", "stroke count ladder", "stroke count"],
    gear: "None",
    what: "Hold a fixed number of strokes per 25, then take one stroke off each round.",
    feel: "Distance per stroke. Getting faster without adding strokes is the whole game.",
    mistake: "Gliding to hit the number. You want a better catch, not a longer pause.",
  },
  {
    name: "Sighting",
    aliases: ["sighting", "sight"],
    gear: "None — no snorkel",
    what: "Lift the eyes just above the surface every six to eight strokes, then straight back down into the breath.",
    feel: "Quick alligator eyes. The head barely moves and the rhythm does not break.",
    mistake: "Lifting the whole head, which sinks the hips and costs more than the look is worth.",
    why: "Free speed in open water next year, and cheap to build now.",
  },
  {
    name: "Paddles + pull buoy",
    aliases: ["paddles", "small paddles", "pull with paddles"],
    gear: "Small paddles + pull buoy",
    what: "Pull sets only, capped at roughly 400 yd per session, small paddles only.",
    feel: "The catch holding pressure for longer. If you feel it in the front of the shoulder, stop.",
    mistake: "Big paddles, or using them to swim faster rather than to hold a better catch.",
    why: "Three months of swimming is a young training age for a shoulder. Paddles are the first thing to drop if anything hurts above 2/10.",
  },
];

export const swimDrillProgression = [
  {
    phase: "Weeks 1–3",
    title: "Body position + the send-off habit",
    focus:
      "Get the new gear working and stop the sessions from being rest-dominated. Snorkel removes breathing as a variable so body and head position can actually be felt.",
    drills: [
      "Snorkel + fins, 6 × 50: flutter kick on front, eyes down, hips high.",
      "6-1-6 with fins, 4 × 50 per side: six kicks on the side, one stroke, six on the other.",
      "Catch-up, 4 × 50: patient lead arm, long body line, no crossover.",
      "Fingertip drag, 4 × 50: relaxed recovery, high elbow, unhurried rotation.",
      "Breathe-3 on easy 50s only — warm-up and cool-down, never inside a hard set.",
      "Left-side ladder starts here: side kick (left) until stable, then side kick + breathe.",
    ],
  },
  {
    phase: "Weeks 4–7",
    title: "Catch + symmetry",
    focus:
      "Build an earlier, higher-elbow catch and start balancing the stroke. Paddles arrive in Week 5 and stay capped.",
    drills: [
      "Front scull, 3 × 50 with snorkel: forearm vertical, pressure back not down.",
      "Single-arm freestyle, 4 × 50 per side: the weak (left-breathing) side gets the extra 50.",
      "Left-breathing single-arm, 4 × 50 with fins: right arm as a rail, breathe left every stroke.",
      "Closed-fist, 4 × 50, then 50 normal — the contrast teaches the forearm to grip water.",
      "3/5/3 breathing pattern through warm-ups: three strokes, five strokes, three.",
      "Small paddles + pull buoy, max 400 yd: hold the catch, stop if the shoulder complains.",
      "Breaststroke timing, 4 × 50: pull, breathe, kick, glide — one thing at a time.",
    ],
  },
  {
    phase: "Weeks 8–15",
    title: "Hold form under fatigue",
    focus:
      "Technique that survives a hard set is the only technique that counts. Stroke count and SWOLF become the feedback loop since there is no coach on deck.",
    drills: [
      "Stroke-count ladder, 4 × 50: hold a fixed count per length, then drop it by one.",
      "Descending 100s at a fixed stroke count — get faster without adding strokes.",
      "Breathe-3 on easy 50s with rest, and only inside continuous swimming once the left breath survives those.",
      "Left-side bridge, 25s with fins: 6-3-6, catch-up breathing left, then left-only freestyle — the rungs between 6-1-6 and breathe-3.",
      "Sighting, 6 × 50: eyes just above the water every 6–8 strokes, ahead of open water next year.",
      "Breaststroke 200 continuous — an honest second stroke, not a novelty.",
      "Self-check every Monday: log the 100 that felt best and its stroke count.",
    ],
  },
];

export const swimReadinessChecklist = [
  "Fins and center-mount snorkel in the bag from Week 1; small paddles bought before Week 5, which is when they enter.",
  "Know your CSS number and carry the send-off table on your phone.",
  "Every main set leaves on the clock — if you are resting until you feel ready, the set is wrong.",
  "Stroke count per 25 yd logged on the best 100 of each Monday session.",
  "Left-side breathing competent — calm on easy 25s and 50s with fins by Week 10, inside continuous swimming from Week 12 at the earliest (pushed back after the Nov 5 test).",
  "Breaststroke 200 continuous, relaxed, by Week 12.",
  "Shoulder pain stays ≤ 2/10 — paddles are the first thing to drop if it does not.",
];

export const runRamp = [
  { week: "Week 1", dates: "Sep 21–27", runs: "1", volume: "5 km", longRun: "5 km", note: "Pre-orthotic holding pattern. Track or soft trail only." },
  { week: "Week 2", dates: "Sep 28–Oct 4", runs: "1", volume: "6 km", longRun: "6 km", note: "Add 4 × 20 s strides on grass. Still one run." },
  { week: "Week 3", dates: "Oct 5–11", runs: "2", volume: "9 km", longRun: "5 km", note: "Second run only if the orthotics have arrived. If not, repeat Week 2." },
  { week: "Week 4", dates: "Oct 12–18", runs: "2", volume: "11 km", longRun: "6 km", note: "First week in orthotics — expect new calf soreness, that is normal." },
  { week: "Week 5", dates: "Oct 19–25", runs: "3", volume: "13 km", longRun: "5 km", note: "Third run added as three short runs, not one long one." },
  { week: "Week 6", dates: "Oct 26–Nov 1", runs: "3", volume: "14 km", longRun: "6 km", note: "New York all week. Two swims, no bike — running carries the week, long run Saturday." },
  { week: "Week 7", dates: "Nov 2–8", runs: "2", volume: "8 km", longRun: "4 km", note: "Re-cut on Nov 4. New York Monday, then one easy weekend run. Two runs a week from here." },
  { week: "Week 8", dates: "Nov 9–15", runs: "2", volume: "9 km", longRun: "5 km", note: "Thursday partner run (her tempo, your steady) plus an easy weekend long run. ~5.5 mi." },
  { week: "Week 9", dates: "Nov 16–22", runs: "2", volume: "10 km", longRun: "6 km", note: "Longest run before the race. ~6 mi — the top of the weekly range." },
  { week: "Week 10", dates: "Nov 23–29", runs: "2", volume: "10 km", longRun: "6 km", note: "Edmonton. Indoor track or treadmill; partner is not there, so Thursday is easy." },
  { week: "Week 11", dates: "Nov 30–Dec 6", runs: "1 + race", volume: "11 km", longRun: "8 km race", note: "Tuesday shakeout with strides, then race Sat Dec 5. Your cardio will carry the last 3 km." },
  { week: "Week 12", dates: "Dec 7–13", runs: "2", volume: "9 km", longRun: "5 km", note: "Florida. Easy mornings in Orlando and Miami, nothing structured." },
  { week: "Week 13", dates: "Dec 14–20", runs: "2", volume: "10 km", longRun: "6 km", note: "North Carolina, then home. Hold — no ramp until January." },
  { week: "Week 14", dates: "Dec 21–27", runs: "2", volume: "10 km", longRun: "6 km", note: "Edmonton. Holiday gym hours — check before planning." },
  { week: "Week 15", dates: "Dec 28–Jan 3", runs: "2", volume: "10 km", longRun: "6 km", note: "Close the block with ~6 mi/wk of quiet shins — the floor the January marathon/70.3 base builds on." },
];

export const lowerLegProtocol = [
  "Soleus is the shin-splint muscle: bent-knee calf raises matter more than straight-leg ones. Full body A carries the straight-leg standing raise, Full body B the bent-knee seated raise at the bigger dose.",
  "Tibialis raises, 3 × 20, directly load the anterior compartment — the CECS one. Never skip these.",
  "Knee-to-wall ankle dorsiflexion test each Monday; target 10–12 cm. Losing range is an early warning.",
  "Run cadence 175–180 spm. Higher cadence cuts tibial bone load at the same pace and is the cheapest injury insurance you have.",
  "Surface priority: track > soft trail > gravel path > pavement. Pavement is the 25% trigger, so treat it as the exception.",
  "Never raise weekly run volume and the long run in the same week.",
  "Two-day rule: tightness that is still there 48 h after a run means the next run is cut, not pushed.",
  "Do not stretch aggressively into compartment pain — for CECS that makes it worse, not better.",
];

// ─────────────────────────────────────────────────────────────────────────────
// The workout library
//
// Every session in weeks 2–15 is an instance of one of these types. The point is
// that "Tempo run" means the same thing in week 4 as it does in week 12, and that
// a week can be checked against a rule rather than eyeballed.
//
// Numbers still move week to week — a CSS set grows from 8 × 100 to 12 × 100 —
// but the *type* is fixed, so the shape and the intent never drift.
//
// `legacyTitle` exists only where week 1 already shipped under an older name.
// Week 1 is frozen, so those two entries keep their original titles on screen.
//
// `retired` marks a type that the early weeks used but nothing from Week 5 on
// does. It stays in the library so those weeks still resolve, but it is hidden
// from the Plan tab and the workbook so only the current templates show.
// ─────────────────────────────────────────────────────────────────────────────

export const workoutLibrary = [
  // ── Strength ───────────────────────────────────────────────────────────────
  // From Week 5: two full-body sessions. Weeks 2–4 ran a three-day split (both
  // leg days plus an alternating upper day) — retired below — which did not fit
  // the weekday mornings. Each session here is built as supersets so the rest
  // periods do double duty and the whole thing lands at about 45 minutes.
  {
    key: "S-FULL-A",
    category: "strength",
    name: "Full body A — hinge + pull",
    compactDescriptor: "full body A",
    defaultDuration: "40–45 min",
    focus: "Hamstrings, glutes, gastrocnemius, lats, rear shoulder.",
    intent:
      "The old hamstring day and pulling day, merged. The straight-leg calf raise loads the gastrocnemius — what fails on hills and late in a run — and the straight-arm pulldown is the closest dry-land match to the catch. If time runs short, trim the C block, never the tibialis raises.",
    exercises: [
      "Warm-up · banded lateral walk 2 × 15 per side, then two ramp-up sets of the first lift",
      "A1 · Barbell Romanian deadlift — 4 × 6–8, 3 s eccentric",
      "A2 · Weighted pull-up or lat pulldown — 4 × 6–8",
      "B1 · Smith Bulgarian split squat — 3 × 8 per leg",
      "B2 · Straight-arm pulldown — 3 × 12",
      "C · Standing calf raise (straight leg) — 3 × 12, 3 s down",
      "C · Tibialis raise — 3 × 20",
      "C · Pallof press — 3 × 12 per side",
      "C · Face pull — 3 × 15",
    ],
  },
  {
    key: "S-FULL-B",
    category: "strength",
    name: "Full body B — single-leg + press",
    compactDescriptor: "full body B",
    defaultDuration: "40–45 min",
    focus: "Quads, single-leg stability, soleus, adductors, chest, rotator cuff.",
    intent:
      "The old quad day and pressing day, merged. The seated calf raise is the soleus — the primary CECS site and the muscle that absorbs landing — so it gets the bigger calf dose of the week. External rotation stays because freestyle is almost all internal rotation and the cuff is what keeps the shoulder healthy as swim volume climbs.",
    exercises: [
      "Warm-up · banded lateral walk 2 × 15 per side, then two ramp-up sets of the first lift",
      "A1 · Smith Bulgarian split squat — 4 × 8 per leg, heavier than Full body A",
      "A2 · Dumbbell bench press — 4 × 8",
      "B1 · Box step-up (18 in) — 3 × 10 per leg",
      "B2 · Chest-supported row — 3 × 10",
      "C · Seated calf raise (bent knee / soleus) — 4 × 15",
      "C · Tibialis raise — 3 × 20",
      "C · Copenhagen plank — 3 × 20–30 s per side",
      "C · Cable or band external rotation — 3 × 15 per side",
    ],
  },
  {
    key: "S-BACK-ARMS",
    category: "strength",
    name: "Back & Arms",
    compactDescriptor: "back & arms",
    defaultDuration: "45 min",
    focus: "Lats, mid-back, biceps and triceps.",
    intent: "Upper body only before skiing. Use supported positions and leave 3 good reps in reserve.",
    exercises: [
      "Warm-up · shoulder circles, band pull-aparts and two easy assisted sets",
      "A · Overhand pull-up (use assistance as needed) — 3 × 4–6",
      "B · Chest-supported row — 3 × 8–10",
      "C1 · Seated dumbbell curl — 3 × 10–12",
      "C2 · Lying dumbbell triceps extension — 3 × 10–12",
    ],
  },
  {
    key: "S-HAM",
    category: "strength",
    retired: true,
    name: "Legs — hamstring and posterior chain",
    legacyTitle: "Strength A — RDL + posterior chain",
    compactDescriptor: "RDL",
    focus: "Hamstrings, glutes, gastrocnemius, anti-rotation core.",
    intent:
      "The straight-leg calf raise is the one that matters here — a straight knee loads the gastrocnemius, which is what fails on hills and in the last mile of a run.",
    exercises: [
      "Barbell Romanian deadlift — 4 × 6–8, 3 s eccentric",
      "Smith Bulgarian split squat — 3 × 8 per leg",
      "Hamstring curl — 3 × 12",
      "Standing calf raise (straight leg) — 4 × 12, 3 s down",
      "Tibialis raise — 3 × 20",
      "Pallof press — 3 × 12 per side",
      "Dead bug — 3 × 10 per side",
    ],
  },
  {
    key: "S-QUAD",
    category: "strength",
    retired: true,
    name: "Legs — quad and single-leg",
    legacyTitle: "Strength B — Bulgarian split squat + hips and core",
    compactDescriptor: "split squat",
    focus: "Quads, single-leg stability, hip abductors, soleus.",
    intent:
      "The seated calf raise is the soleus — bending the knee takes the gastrocnemius out of it. The soleus is both the primary CECS site and the muscle that absorbs landing, so it gets its own day rather than sharing one.",
    exercises: [
      "Goblet or back squat — 4 × 8",
      "Smith Bulgarian split squat — 4 × 8 per leg, heavier than the hamstring day",
      "Box step-up (18 in) — 3 × 10 per leg",
      "Seated calf raise (bent knee / soleus) — 4 × 15",
      "Copenhagen plank — 3 × 20–30 s per side",
      "Banded lateral walk — 3 × 15 per side",
      "Side plank with hip abduction — 3 × 10 per side",
    ],
  },
  {
    key: "S-BACK",
    category: "strength",
    retired: true,
    name: "Back and biceps",
    compactDescriptor: "pull",
    focus: "Lats, mid-back, biceps, grip.",
    intent:
      "The straight-arm pulldown is the closest dry-land match to the catch: a long arm pulling down and back against the lat. Face pulls keep the rear shoulder strong enough to balance four swims a week.",
    exercises: [
      "Weighted pull-up or lat pulldown — 4 × 6–8",
      "Chest-supported row — 3 × 10",
      "Straight-arm pulldown — 3 × 12",
      "Face pull — 3 × 15",
      "Dumbbell curl — 3 × 10",
      "Hanging knee raise — 3 × 12",
    ],
  },
  {
    key: "S-PUSH",
    category: "strength",
    retired: true,
    name: "Chest and shoulders",
    compactDescriptor: "press",
    focus: "Chest, delts, rotator cuff, anti-extension core.",
    intent:
      "External rotation is the insurance policy on this much swimming. Freestyle is almost entirely internal rotation, and the cuff is what keeps the shoulder healthy when volume climbs.",
    exercises: [
      "Barbell or dumbbell bench press — 4 × 8",
      "Incline dumbbell press — 3 × 10",
      "Overhead press — 3 × 8",
      "Dumbbell lateral raise — 3 × 12",
      "Cable or band external rotation — 3 × 15 per side",
      "Ab wheel or plank walkout — 3 × 8",
    ],
  },
  {
    key: "S-TRAVEL",
    category: "strength",
    name: "Bands and bodyweight circuit",
    legacyTitle: "Bands + bodyweight circuit",
    compactDescriptor: "circuit",
    focus: "Full body with no barbell and no machines.",
    intent:
      "The travel fallback. Keeps the pattern alive on the road — the goal is to not detrain, not to progress.",
    exercises: [
      "Banded Romanian deadlift — 3 × 15",
      "Split squat — 3 × 12 per leg",
      "Single-leg calf raise — 3 × 15 per leg",
      "Tibialis raise — 3 × 20",
      "Band row — 3 × 15",
      "Push-up — 3 × 12",
      "Side plank with hip abduction — 3 × 10 per side",
    ],
  },

  // ── Swim ───────────────────────────────────────────────────────────────────
  {
    key: "W-TECH",
    category: "swim",
    name: "Technique and drills",
    compactDescriptor: "drills",
    focus: "Stroke quality at low effort.",
    intent:
      "Frequency, not fitness. No clock on the main set — this session exists to keep the stroke fresh between hard days, so leave the pool fresher than you arrived.",
    shape: "Long warm-up · drill block rotating through 3–4 drills · short easy main · cool-down",
  },
  {
    key: "W-CSS",
    category: "swim",
    name: "CSS intervals",
    compactDescriptor: "CSS",
    focus: "Threshold repeats on send-offs.",
    intent:
      "The aerobic engine for the 70.3 swim. Repeats held at CSS pace on rest short enough that the set stays honest — if the last repeat is your fastest, the send-off was too generous.",
    shape: "Warm-up · build 4 × 50 · main set on send-offs · cool-down",
  },
  {
    key: "W-SPEED",
    category: "swim",
    name: "Speed and turnover",
    compactDescriptor: "speed",
    focus: "Top-end speed with full recovery.",
    intent:
      "Raises the ceiling so that CSS pace costs less. Rest is generous on purpose — this is a speed set, not a lung set, and a tired fast 50 trains the wrong thing.",
    shape: "Warm-up · drill · 25s and 50s fast on generous rest · cool-down",
  },
  {
    key: "W-LONG",
    category: "swim",
    name: "Long aerobic swim",
    compactDescriptor: "long",
    focus: "Continuous swimming and pacing discipline.",
    intent:
      "Time at pace. Builds the tolerance for a 2,112 yd race swim and teaches you to hold one pace instead of drifting, which is the actual skill on race day.",
    shape: "Warm-up · long continuous or broken-long swim · pull work · cool-down",
  },

  // ── Bike ───────────────────────────────────────────────────────────────────
  {
    key: "B-Z2",
    category: "bike",
    name: "Aerobic endurance ride",
    compactDescriptor: "Z2",
    focus: "Zone 2, conversational.",
    intent:
      "Cheap aerobic volume. The value is that it costs almost nothing in recovery, which is exactly why it must stay easy — a Z2 ride that drifts into tempo stops being free and starts competing with the swim and run work.",
    shape: "Steady Z2 at 104–140 W, cadence 85–95, indoor or outdoor",
  },
  {
    key: "B-SS",
    category: "bike",
    name: "Sweet spot intervals",
    compactDescriptor: "sweet spot",
    focus: "88–93% of FTP — 164–173 W.",
    intent:
      "The best return per hour on the bike. Hard enough to move FTP, easy enough that it does not wreck the next day.",
    shape: "Warm-up · 2–4 intervals of 8–20 min at 164–173 W · cool-down",
  },
  {
    key: "B-VO2",
    category: "bike",
    name: "Short intervals",
    compactDescriptor: "VO2",
    focus: "Above threshold, short and sharp.",
    intent:
      "Raises the ceiling that sweet spot work sits under. Used sparingly in a base block — one a week at most, and never the day before a hard run.",
    shape: "Warm-up · 30/30s or 3–5 min efforts above 197 W · cool-down",
  },
  {
    key: "B-LONG",
    category: "bike",
    name: "Long endurance ride",
    compactDescriptor: "long ride",
    focus: "90 min or more at endurance pace.",
    intent:
      "Builds the base that the 70.3 bike leg sits on, and the only place to practise fuelling at race duration. Indoor counts — winter does not get a vote.",
    shape: "Steady endurance with optional tempo blocks late, indoor or outdoor",
  },

  // ── Run ────────────────────────────────────────────────────────────────────
  {
    key: "R-EASY",
    category: "run",
    name: "Easy run",
    compactDescriptor: "easy",
    focus: "Zone 2 on a soft surface.",
    intent:
      "The bulk of the running. Soft surface is not optional given your shins — track, trail or treadmill over pavement. Add 4–6 × 20 s strides at the end when the legs feel good; they buy turnover for almost no load.",
    shape: "Steady Z2, cadence 175–180, optional strides to finish",
  },
  {
    key: "R-TEMPO",
    category: "run",
    name: "Tempo run",
    compactDescriptor: "tempo",
    focus: "Comfortably hard, threshold effort.",
    intent:
      "The session that makes the Reindeer Romp 5 mi feel controlled. Effort should be one you could hold for an hour if forced — if you are counting down the minutes, it is too fast.",
    shape: "Warm-up · continuous tempo or long cruise intervals · cool-down",
  },
  {
    key: "R-LONG",
    category: "run",
    name: "Long run",
    compactDescriptor: "long",
    focus: "Time on feet, easy effort.",
    intent:
      "Ramped strictly by the run ramp. This is the session most likely to hurt you, because cardio will tell you it is fine long before your lower legs agree.",
    shape: "Steady easy running, soft surface, walk breaks allowed",
  },
  {
    key: "R-BRICK",
    category: "run",
    name: "Brick run off the bike",
    compactDescriptor: "brick",
    focus: "Short and easy, straight off the bike.",
    intent:
      "Teaches the legs to turn over on a bike-fatigued stride, which is the specific skill a 70.3 asks for. Kept deliberately short: running on pre-fatigued legs with degraded form is the exact stimulus your lower legs tolerate worst, so this builds from 10 min and stays easy.",
    shape: "Transition straight off the bike, 10–25 min easy, no pace target",
  },

  // ── Cardio ─────────────────────────────────────────────────────────────────
  {
    key: "C-STAIR",
    category: "cardio",
    name: "Stairmaster",
    compactDescriptor: "stairs",
    focus: "Steady aerobic work, low impact.",
    intent:
      "Aerobic load and calorie burn without landing forces. Useful on days the legs are cranky but the engine is fine.",
    shape: "Steady climbing at conversational effort, no hands on the rails",
  },
  {
    key: "C-HIKE",
    category: "cardio",
    name: "Hike",
    compactDescriptor: "hike",
    focus: "Long, easy, uphill.",
    intent: "Aerobic volume that doubles as a weekend outing. Vertical without the pounding of running downhill fast.",
    shape: "Sustained uphill at an easy effort, pack optional",
  },
  {
    key: "C-ERG",
    category: "cardio",
    name: "Ski erg or rower",
    compactDescriptor: "erg",
    focus: "Upper-body-driven aerobic work.",
    intent:
      "The one cardio option that takes load off the legs entirely, so it fits on days already carrying run or strength work. The ski erg also trains the lat pull pattern the swim uses.",
    shape: "Intervals or steady state on ski erg, rower, or air bike",
  },

  // ── Mobility ───────────────────────────────────────────────────────────────
  {
    key: "M-LOWERLEG",
    category: "mobility",
    name: "Mobility + lower-leg prehab",
    legacyTitle: "Mobility + lower-leg prehab",
    compactDescriptor: "prehab",
    focus: "Ankles, calves, soleus, tibialis.",
    intent:
      "The single highest-value fifteen minutes in this plan given your history. Ten minutes done often beats an hour done occasionally.",
    shape: "Knee-to-wall, calf and soleus stretch, hip flexors, thoracic rotation, tibialis raises",
  },
  {
    key: "M-HIP",
    category: "mobility",
    name: "Hip and flexibility",
    compactDescriptor: "flexibility",
    focus: "Hips, hamstrings, thoracic spine.",
    intent:
      "Aimed at the flexibility goal rather than the injury one. Hip flexor and thoracic range also buy a cleaner swim rotation and a taller run posture.",
    shape: "Longer holds, 45–60 s per position, full range work",
  },
  {
    key: "M-TRAVEL",
    category: "mobility",
    name: "Travel mobility",
    legacyTitle: "Travel mobility",
    compactDescriptor: "travel",
    focus: "Bodyweight only, no equipment.",
    intent: "Hotel-room version. Keeps the ankles and calves moving on days when nothing else is possible.",
    shape: "Floor-based mobility, calf raises off a stair, no equipment needed",
  },
];

export const workoutLibraryByKey = Object.fromEntries(
  workoutLibrary.map((entry) => [entry.key, entry]),
);

/** Strength prescriptions, derived from the library so there is one source of truth. */
export const strengthTemplates = workoutLibrary
  .filter((entry) => entry.category === "strength")
  .map((entry) => ({
    key: entry.key,
    title: entry.legacyTitle ?? entry.name,
    focus: entry.focus,
    exercises: entry.exercises,
    retired: Boolean(entry.retired),
  }));

// ─────────────────────────────────────────────────────────────────────────────
// Weekly rules
//
// What every week from 2 onward has to satisfy. `scripts/check-plan.mjs` enforces
// these at build time, so a week that drifts fails the build instead of quietly
// shipping. Week 1 predates the rules and is exempt.
//
// Travel weeks genuinely cannot meet some of these — no pool in Orlando — so a
// week may declare `relaxed: ["swim"]` and the validator will skip that rule for
// that week. The exemption is explicit and visible rather than a silent pass.
// ─────────────────────────────────────────────────────────────────────────────

export const weeklyRules = {
  firstEnforcedWeek: 2,

  /** Categories that occupy a slot in the 2-per-day cap. Mobility rides free. */
  realCategories: ["swim", "bike", "run", "strength", "cardio"],

  /** Strength is counted per era below, because its shape changed mid-block. */
  counts: {
    swim: { min: 3, max: 5, label: "swims" },
    // Was min 2. The Nov 4 re-cut allows a one-ride week (indoor ride or the flex slot).
    bike: { min: 1, max: 3, label: "bike sessions" },
    run: { min: 2, max: 4, label: "runs" },
    mobility: { min: 3, max: 7, label: "mobility sessions" },
  },

  minSwimYards: 6000,
  maxRealPerDay: 2,
  maxMobilityPerDay: 1,

  /** Not a hard failure — a warning, because it is a judgement call, not a bug. */
  warnRealPerWeek: 13,

  /**
   * Weeks 2–4 ran three split days: both leg days plus an upper day that
   * alternated across a 2-week cycle. Three sessions did not fit the weekday
   * mornings, so from Week 5 it is two ~45 min full-body sessions. Each era sets
   * the weekly count and the slots a normal week has to fill — any key in a slot
   * satisfies it. A travel circuit anywhere in the week stands in for the slots.
   */
  strengthEras: [
    { fromWeek: 2, count: 3, slots: [["S-HAM"], ["S-QUAD"], ["S-BACK", "S-PUSH"]] },
    { fromWeek: 5, count: 2, slots: [["S-FULL-A"], ["S-FULL-B"]] },
  ],
  travelStrength: ["S-TRAVEL"],

  /** Strength sessions that leave the legs heavy enough to matter for tomorrow's run. */
  legDayTypes: ["S-HAM", "S-QUAD", "S-FULL-A", "S-FULL-B"],

  /** Sessions that leave the lower legs sore enough to matter the next day. */
  hardRunTypes: ["R-TEMPO", "R-LONG"],

  /**
   * From Week 5, Saturday and Sunday belong to riding, hiking and skiing. Only the
   * flex slot, the long run (which floats between the two days), mobility and a
   * locked race may sit there. A travel week that cannot keep this declares
   * `relaxed: ["weekend"]`.
   */
  flexWeekends: {
    fromWeek: 5,
    allowedTypes: ["R-LONG"],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Session builders
// ─────────────────────────────────────────────────────────────────────────────

const fmt = (n) => n.toLocaleString("en-US");

/** Week 1 shipped before the library existed; these keep its calls working. */
const LEGACY_STRENGTH_KEYS = { A: "S-HAM", B: "S-QUAD" };

/**
 * Session titles already encode their type, so rather than annotate 100+ call
 * sites we read the type off the title. First match wins, so order matters:
 * "technique + light speed" has to land on technique, not speed.
 *
 * Anything that fails to match throws at module load. That is deliberate — a
 * silent fallback is how the plan drifted out of balance in the first place.
 * Pass an explicit `type` to override.
 */
const TYPE_PATTERNS = {
  swim: [
    [/css\s*(re)?test|final css/i, "W-CSS"],
    [/technique|re-entry|recovery swim/i, "W-TECH"],
    [/threshold|\bcss\b/i, "W-CSS"],
    [/speed/i, "W-SPEED"],
    [/long aerobic|front-load|easy aerobic|continuous/i, "W-LONG"],
  ],
  run: [
    [/quality run|race primer|tempo/i, "R-TEMPO"],
    [/^race\b|reindeer/i, "R-TEMPO"],
    [/brick/i, "R-BRICK"],
    [/long run/i, "R-LONG"],
    [/easy run|shakeout/i, "R-EASY"],
  ],
  bike: [
    [/sweet spot|threshold|ftp\s*(re)?test/i, "B-SS"],
    [/vo2|30\/30/i, "B-VO2"],
    [/endurance ride|long ride/i, "B-LONG"],
    [/z2|easy spin|easy aerobic|spin bike|ride/i, "B-Z2"],
  ],
  cardio: [
    [/stair/i, "C-STAIR"],
    [/erg|row|ski/i, "C-ERG"],
    [/hike|walk/i, "C-HIKE"],
  ],
  mobility: [
    [/travel/i, "M-TRAVEL"],
    [/flexibility|hip/i, "M-HIP"],
    [/./, "M-LOWERLEG"],
  ],
};

function inferType(category, title) {
  for (const [pattern, key] of TYPE_PATTERNS[category] ?? []) {
    if (pattern.test(title)) return key;
  }
  throw new Error(
    `No ${category} library type matches "${title}" — add a pattern or pass an explicit type.`,
  );
}

function resolveType(key) {
  if (!key) return null;
  const resolved = workoutLibraryByKey[LEGACY_STRENGTH_KEYS[key] ?? key];
  if (!resolved) throw new Error(`Unknown workout library key: ${key}`);
  return resolved;
}

/** Pull `type` out of an options bag and return the library stamp for the session. */
function typeStamp(bag, category, title) {
  const { type, ...rest } = bag ?? {};
  const entry = resolveType(type ?? inferType(category, title));
  return [{ libraryKey: entry.key }, rest];
}

function swim(yards, title, note, opts = {}) {
  const minutes = opts.minutes ?? `${Math.round(yards / 45)}–${Math.round(yards / 34)} min`;
  const [stamp] = typeStamp(opts, "swim", title);
  return {
    title,
    duration: `${fmt(yards)} yd · ${minutes}`,
    categories: ["swim"],
    note: typeof note === "function" ? note(yards) : note,
    yards,
    ...stamp,
    ...opts.extra,
  };
}

function run(duration, title, note, extra = {}) {
  const [stamp, rest] = typeStamp(extra, "run", title);
  return { title, duration, categories: ["run"], note, ...stamp, ...rest };
}

function bike(duration, title, note, extra = {}) {
  const [stamp, rest] = typeStamp(extra, "bike", title);
  return { title, duration, categories: ["bike"], note, ...stamp, ...rest };
}

function strength(key, note, duration) {
  const template = resolveType(key);
  return {
    title: template.legacyTitle ?? template.name,
    duration: duration ?? template.defaultDuration ?? "45–55 min",
    categories: ["strength"],
    note,
    libraryKey: template.key,
    compactDescriptor: template.compactDescriptor,
  };
}

function mobility(duration, note, title, extra = {}) {
  const [stamp, rest] = typeStamp(extra, "mobility", title ?? "Mobility + lower-leg prehab");
  const template = workoutLibraryByKey[stamp.libraryKey];
  return {
    title: title ?? template.legacyTitle ?? template.name,
    duration,
    categories: ["mobility"],
    note,
    ...stamp,
    ...rest,
  };
}

/** Travel strength: no barbell, no machines — bands and bodyweight only. */
function circuit(duration, note, title = "Bands + bodyweight circuit") {
  return {
    title,
    duration,
    categories: ["strength"],
    note,
    libraryKey: "S-TRAVEL",
    compactDescriptor: "circuit",
  };
}

function cardio(duration, title, note, extra = {}) {
  const [stamp, rest] = typeStamp(extra, "cardio", title);
  return { title, duration, categories: ["cardio"], note, ...stamp, ...rest };
}

function hike(duration, title, note, extra = {}) {
  const [stamp, rest] = typeStamp({ type: "C-HIKE", ...extra }, "cardio", title);
  return { title, duration, categories: ["cardio"], note, ...stamp, ...rest };
}

/**
 * The weekend flex slot: a long ride, a hike or a ski day — whichever the weather
 * and the weekend allow. It counts as both bike and cardio, so any of them
 * satisfies the week, and it is the one session the weekend rule always allows.
 */
function flex(duration, note, title = "Weekend flex — ride, hike or ski") {
  return hike(duration, title, note, { categories: ["cardio", "bike"], flex: true });
}

// Reusable notes that repeat across the block.
const MOBILITY_CORE =
  "Ankle dorsiflexion (knee-to-wall), calf and soleus stretch, hip flexors, thoracic rotation, and 3 × 20 tibialis raises. Ten minutes of this beats an hour once a month.";
const TECH_SWIM_NOTE = (yards) =>
  `About ${fmt(yards)} yd total, all easy. No clock, no main set. Snorkel and fins for the first half — catch-up, fingertip drag and front scull, rotating through them — then easy 50s holding the feel. This session exists to raise frequency and keep the stroke fresh — leave the pool fresher than you arrived.`;

// ─────────────────────────────────────────────────────────────────────────────
// The 15-week plan
// ─────────────────────────────────────────────────────────────────────────────

export const planWeeks = [
  // ══ WEEK 1 ════════════════════════════════════════════════════════════════
  {
    week: 1,
    start: "2026-09-21",
    phase: "reset",
    theme: "Measure everything",
    focus:
      "Two tests and a gear reset. Nothing here should feel hard except the 400 and 200 time trials — the point is to end the week with real numbers to train off.",
    days: {
      "2026-09-21": [
        swim(
          1500,
          "Swim — CSS test (400 + 200 TT)",
          "Warm-up 400 (200 free, 4 × 50 drill). Build 4 × 50. Main: 400 yd all-out for time, 5 min full rest, then 200 yd all-out for time. Cool-down 300 easy. CSS seconds per 100 yd = (T400 − T200) ÷ 2. Write both times down — every send-off in this block comes from this number. Result, Sep 21: 7:06 and 3:20, giving CSS 1:53/100 yd.",
        ),
        strength("A", "First session back. Leave two reps in reserve on everything — this is a re-entry week, not a test."),
      ],
      "2026-09-22": [
        run("30–35 min", "Easy run — 5 km", "Track or soft trail, nothing paved. 140–152 bpm, cadence 175–180. This is the only run this week; resist adding another."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-09-23": [
        swim(
          1600,
          "Swim — technique reset with new gear",
          "Warm-up 300. Drill 600 as 12 × 50 with fins — each drill twice: catch-up / 6-1-6 left / 6-1-6 right / fingertip drag / side kick / single-arm. Snorkel for the face-down drills only; take it off for 6-1-6 and side kick, because on your side it floods. Main 10 × 50 on 1:15 aerobic, every 4th one breathing to the left. Cool-down 200. Getting the snorkel to feel normal is the whole job today.",
        ),
        bike("45 min", "Spin bike — Z2 aerobic", "Keiser M3i, 130–145 bpm, cadence 85–95. Note your average watts — you will want the comparison after next week's FTP test. Result, Sep 23: 130–150 W at 140–150 bpm, level 12. Against the FTP that test went on to produce, 186 W, that is 70–81% — so the top half of this ride was tempo, not Z2, which is exactly what the heart rate was saying. Fine once, but these rides exist to add cheap aerobic volume, and if they cost recovery they start competing with the swim and run work that actually matter. Z2 is 104–140 W."),
      ],
      "2026-09-24": [
        run("25 min", "Optional shakeout walk or easy spin", "Only if the legs feel good after Tuesday. Walking counts. Nothing that loads the shins.", { categories: ["cardio"] }),
        mobility("20 min", "Longer mobility session: hips, ankles, calves, and thoracic spine. Add 3 × 45 s soleus wall sits."),
      ],
      "2026-09-25": [
        swim(
          2100,
          "Swim — long aerobic base",
          "Warm-up 300. Main: 1,000 continuous at genuine easy-aerobic (2:05–2:10/100). Then 6 × 100 on 2:30. Cool-down 200. Watch HR on the 1,000 — if it climbs more than ~15 bpm from start to finish, you went out too hard. That drift number is the benchmark we beat all block.",
        ),
      ],
      "2026-09-26": [
        hike("2–3 hr", "Weekend aerobic — long ride or hike", "Your pick: 2–2.5 hr endurance ride or a 2–3 hr hike. Keep it genuinely aerobic; this is volume, not a workout.", { categories: ["cardio", "bike"] }),
        swim(1000, "Technique swim (short)", TECH_SWIM_NOTE),
      ],
      "2026-09-27": [
        mobility("25 min", "Full mobility session plus foot intrinsics: short-foot holds, towel scrunches, and heel/toe walks. Ten minutes of this on Sundays is what keeps the anterior compartment quiet."),
        bike("40–60 min", "Easy spin (optional)", "Recovery spin only if you want the extra aerobic time. Zone 1–2, no intensity.", { categories: ["bike"] }),
      ],
    },
  },

  // ══ WEEK 2 ════════════════════════════════════════════════════════════════
  {
    week: 2,
    start: "2026-09-28",
    phase: "reset",
    theme: "Learn the send-off",
    focus:
      "First real threshold set on the clock, and an FTP test so the bike has numbers too. Running still holds at one session — the orthotics are the gate.",
    // The single run is deliberate: the orthotics are not in yet.
    relaxed: ["run"],
    days: {
      "2026-09-28": [
        swim(
          2200,
          "Swim — threshold 10 × 100",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: catch-up / 6-1-6 / fingertip drag / side kick. Fins throughout; snorkel off for 6-1-6 and side kick. Main: 10 × 100 at CSS on 2:15 (about 22 s rest). Then 4 × 50 breaststroke easy. Cool-down 200. If you cannot hold the last three, the send-off is too tight — add 5 s, do not slow the swimming down.",
        ),
        strength("A", "Second time through. Add load to the RDL if last week's felt easy, but keep the 3 s eccentric honest."),
      ],
      "2026-09-29": [
        run("35–40 min", "Easy run — 6 km + strides", "Track or soft trail. Finish with 4 × 20 s strides on grass, full recovery between. Strides build tendon stiffness without adding volume — they are the safest speed you can do right now."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-09-30": [
        swim(
          1900,
          "Swim — speed + bilateral breathing",
          "Warm-up 300. Drill 400 focused on breathing: 3/5/3 pattern, 6-1-6 both sides. Main 16 × 50 on 1:10, odd ones aerobic and even ones fast. Then 4 × 50 breaststroke working the pull-breathe-kick-glide timing. Cool-down 200.",
        ),
        bike("50 min", "Spin bike — 20 min FTP test", "Keiser M3i. 15 min warm-up with 3 × 1 min builds, then 20 min all-out at an even effort, then 10 min easy. FTP ≈ 95% of your 20 min average watts. Use the same bike as Sep 23 so the comparison means something. Pacing is the whole test: go out too hard and you fade, and the number comes out low. Ignore the level — on a Keiser the level only sets resistance, and the same level gives very different watts at different cadences, so it is never a target. Result, run Oct 1: 205 W for 10 min, 195 W for 5, 180 W for the last 5, averaging 196 W, so FTP = 186 W and 2.56 W/kg. That is inside the 180–200 W predicted from the Sep 23 ride, so estimate and test agree. The 12% fade is a pacing signature rather than the nutrition and rest you suspected — those usually lower the whole curve or cause a late cliff, not a steady slide from minute ten — which means 186 W is, if anything, slightly conservative. Every bike target in this block now reads in watts off that number; it gets re-cut at the Week 8 retest. Note also that the session ran 94 min rather than the 50 prescribed, so the Thursday was a far bigger day than designed — fine once, worth not repeating on a test day."),
      ],
      "2026-10-01": [
        strength("B", "First Strength B. Bulgarian split squats on the Smith machine — find a load where rep 8 is hard but clean. Copenhagen planks will humble you; start on the short lever (knee on bench)."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-02": [
        swim(
          2200,
          "Swim — long aerobic 1,200",
          "Warm-up 300. Main: 1,200 continuous aerobic, then 4 × 100 at CSS on 2:20. Cool-down 300. Result, Oct 2: 2,220 yd in 46:42 at 2:01/100 with an average heart rate of 125 — the top of the aerobic band at a genuinely calm heart rate, which is exactly what this session is for. The left-breathing instruction that was here is withdrawn. It asked you to breathe left for the first 50 of every 200 inside the continuous swim and the hips and feet sank immediately, which is a sequencing error in the plan rather than a failure on your part: you cannot learn a balance skill inside a 1,200 where the effort is constant and there is no chance to reset. What sinks you is almost certainly the lead arm pressing down to lever your face up, plus the kick stopping during the breath, plus air hunger from an incomplete exhale making you lift the head instead of rotating. All three are fixed in drills, not in continuous swimming. The left-side ladder now runs side kick, side kick + breathe, left-breathing single-arm, then easy 50s with rest — and continuous swims do not ask for it again until Week 10.",
        ),
        strength("S-PUSH", "First upper day of the block. Your shoulders do a lot of internal rotation in the water, so the point here is the opposite — press, then row and pull apart to balance it. Keep the overhead press light and strict; if the shoulder pinches at the top, switch to a landmine press."),
      ],
      "2026-10-03": [
        hike("40 min", "Stairmaster + 10 lb pack", "Steady climb, 40 min, 10 lb in the pack. This is Rainier maintenance, not a workout — keep HR under 150 and let the legs do slow steady work."),
        swim(900, "Technique swim (short)", TECH_SWIM_NOTE),
      ],
      "2026-10-04": [
        bike("60 min", "Endurance ride — Z2", "Outdoors while the weather allows. 130–145 bpm and 104–140 W, steady. First ride off the new FTP — the band is narrower than it looks, and Sep 23 proves it: 130–150 W felt easy and still spent half its time above Z2."),
        mobility("20 min", "Mobility plus foot intrinsics. Check knee-to-wall and log the number."),
      ],
    },
  },

  // ══ WEEK 3 ════════════════════════════════════════════════════════════════
  {
    week: 3,
    start: "2026-10-05",
    phase: "reset",
    theme: "Second run — if the orthotics are in",
    focus:
      "The first structural change to the run week. Gate it honestly: no orthotics means you repeat Week 2's single run. Swim moves to 200s to make the threshold set longer.",
    days: {
      "2026-10-05": [
        swim(
          2100,
          "Swim — threshold 5 × 200",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: single-arm / front kick / catch-up / 6-1-6. Fins throughout; snorkel off for 6-1-6. Main: 5 × 200 at CSS on 4:25 (about 39 s rest). Cool-down 300. Longer reps at the same pace — this is where the sprint-to-distance gap actually closes.",
        ),
        strength("A", "Progress the RDL. Log the weight; you want to see this number move across the block."),
      ],
      "2026-10-06": [
        run("28–32 min", "Easy run — 4 km", "ORTHOTIC GATE: if they have not arrived, skip this and run only on Thursday. If they have, this is your first run in them — keep it short deliberately. New orthotics change how your foot loads, and calf soreness in the first two weeks is expected."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-07": [
        swim(
          2200,
          "Swim — speed 20 × 50",
          "Warm-up 300. Drill 400 as 8 × 50, the left-side ladder in order: side kick + breathe (left) ×2 / 6-1-6 ×2 / left-breathing single-arm ×2 / 3/5/3 breathing ×2. Fins throughout and no snorkel at all today — every drill in this block is about getting air, which is exactly what a snorkel removes. Work the ladder in sequence and do not move up until the current rung is calm: if the hips drop on the side kick, stay there. Main: 20 × 50 on 1:10, alternating aerobic and fast. Then 4 × 50 breaststroke. Cool-down 300. The fast ones should be 1:38–1:48/100 pace, not sprints.",
        ),
        bike("50 min", "Spin bike — sweet spot 3 × 8 min", "3 × 8 min at 164–173 W (88–93% of your 186 W FTP) with 4 min easy between. Cadence 85–95. First structured bike session of the block — hold the bottom of the band on the first interval, because the last one is the one that counts."),
      ],
      "2026-10-08": [
        run("32–36 min", "Easy run — 5 km", "Track or soft trail, easy throughout. This is the week's long run even though it is short — that is the point."),
        strength("B", "Bulgarian split squats slightly heavier. If the shins are talking after two runs this week, drop the step-ups and add a third set of soleus raises instead."),
      ],
      "2026-10-09": [
        swim(
          2400,
          "Swim — long aerobic 1,400",
          "Warm-up 300. Main: 1,400 continuous, then 4 × 100 at CSS on 2:20. Cool-down 300. Compare the HR drift on the 1,400 to Week 1's 1,000 — the target is a flatter curve, not a faster swim.",
        ),
        strength("S-BACK", "Upper day, pulling half of the rotation. Everything here is a row or a pull-down, which is the same pattern your catch uses — train it heavy and slow and the stroke gets a stronger anchor. Pull-ups to failure at the end, however many that is."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-10": [
        hike("2.5–3.5 hr", "Weekend aerobic — long ride or hike", "Last of the good fall weather. If it is a hike, take the pack with 10–15 lb. If it is a ride, keep it endurance-paced.", { categories: ["cardio", "bike"] }),
        swim(1100, "Technique swim (short)", TECH_SWIM_NOTE),
      ],
      "2026-10-11": [
        cardio("30 min", "Ski erg — easy aerobic", "No swim, bike or run today, so this is the calorie-and-aerobic topper. 30 min steady on the ski erg, HR under 145, full double-pole. It is the one machine that loads the lats the way swimming does without touching your legs — useful the day after a run."),
        mobility("25 min", "Full mobility plus foot intrinsics and knee-to-wall check. End of the reset phase — take stock: CSS 1:53, FTP 186 W, shins quiet?"),
      ],
    },
  },

  // ══ WEEK 4 ════════════════════════════════════════════════════════════════
  {
    week: 4,
    start: "2026-10-12",
    phase: "build1",
    theme: "Build I opens",
    focus:
      "Swim threshold volume steps up to 12 × 100. Running holds at two sessions while the feet adapt to the orthotics — volume rises, frequency does not.",
    days: {
      "2026-10-12": [
        swim(
          2300,
          "Swim — threshold 12 × 100",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: front scull / single-arm / closed-fist / catch-up. Snorkel and fins throughout. Main: 12 × 100 at CSS on 2:15. Cool-down 300. Log the stroke count on the 100 that felt best — that number is your technique feedback loop for the rest of the block.",
        ),
        strength("A", "Full session, progressing loads. Keep the tibialis raises at 3 × 20 — they matter more now that running is climbing."),
      ],
      "2026-10-13": [
        run("30–35 min", "Easy run — 5 km", "Second week in the orthotics. Calves will be working differently; that is adaptation, not injury. Track or soft trail."),
        swim(1200, "Technique swim (short)", TECH_SWIM_NOTE),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-14": [
        swim(
          1900,
          "Swim — speed 4 × (4 × 50)",
          "Warm-up 300. Drill 400 as 8 × 50, left-side ladder week two: left-breathing single-arm ×3 / side kick + breathe (left) ×1 / front scull ×2 / 6-1-6 ×2. Fins throughout; snorkel on for front scull only. The left-breathing single-arm takes the biggest share now — it is the rung where the left breath starts happening at something close to real stroke rate, and side kick + breathe drops to a single 50 as a check rather than a lesson. Main: 4 rounds of 4 × 50 on 1:05, descending 1 to 4 within each round, 45 s between rounds. Then 4 × 50 breaststroke. Cool-down 200.",
        ),
        bike("55 min", "Spin bike — sweet spot 3 × 10 min", "3 × 10 min at 164–173 W, 4 min easy between. Hold cadence above 85."),
      ],
      "2026-10-15": [
        run("38–42 min", "Easy run — 6 km", "Long run of the week. Flat, soft surface, conversational the whole way. Do not let a good day turn this into 8 km."),
        strength("B", "Progress the split squat. Copenhagen planks should be getting easier — extend the lever (foot on bench) when 30 s feels controlled."),
      ],
      "2026-10-16": [
        swim(
          2800,
          "Swim — long aerobic 1,600",
          "Warm-up 300. Main: 1,600 continuous, then 6 × 100 at CSS on 2:20. Cool-down 300. First time over 1,500 continuous in a 25 yd pool — settle in and let it be boring.",
        ),
        strength("S-PUSH", "Pressing day again. Compare the dumbbell bench load to Week 2 — if rep 8 is still clean, go up 5 lb a hand. The band pull-aparts at the end are not filler: they are the direct antidote to swimming's forward-shoulder posture."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-17": [
        hike("45 min", "Stairmaster + 15 lb pack", "Steady 45 min at 15 lb. Rainier maintenance continues biweekly through the block."),
      ],
      "2026-10-18": [
        bike("75–90 min", "Endurance ride — Z2", "Outdoors if the weather cooperates, spin bike if not. Steady 130–145 bpm."),
        mobility("20 min", "Mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 5 ════════════════════════════════════════════════════════════════
  {
    week: 5,
    start: "2026-10-19",
    phase: "build1",
    theme: "Third run, paddles in",
    focus:
      "Two training changes, both small: a third run added as three short runs rather than one long one, and small paddles introduced with a hard yardage cap. Two structural ones too — strength drops to two full-body sessions from here on, and the weekend is cleared down to the flex slot and the long run. Sunday is the flight to New York.",
    days: {
      "2026-10-19": [
        swim(
          2300,
          "Swim — threshold 4 × 300",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: 6-1-6 / breaststroke timing / front scull / single-arm. Fins throughout; snorkel off for 6-1-6 and breaststroke timing. Main: 4 × 300 at CSS on 6:45. Cool-down 300. The longest threshold reps yet. Pace the first 100 of each 300 deliberately slow — going out hard is what has been capping these.",
        ),
        strength("S-FULL-A", "First full-body session — the hamstring day and the pulling day merged into one, run as supersets so it fits in about 45 minutes. Start the RDL at last Monday's load and the pull-ups at last week's reps; the only new thing today is the pairing. If time is tight, trim the C block, never the tibialis raises."),
      ],
      "2026-10-20": [
        run("25–28 min", "Easy run — 4 km", "Short and easy. Three runs this week, all short — frequency is the adaptation we want, not distance."),
        swim(1200, "Technique swim (short)", TECH_SWIM_NOTE),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-21": [
        swim(
          2300,
          "Swim — speed 20 × 50 + first paddles",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: closed-fist / catch-up / 6-1-6 / breaststroke timing. Fins throughout; snorkel off for 6-1-6 and breaststroke timing. Pull 200 with small paddles and buoy, easy, holding the catch — first time on paddles, so 200 is plenty; stop immediately if the shoulder complains. Main: 20 × 50 on 1:05, alternating aerobic and fast. Then 4 × 50 breaststroke. Cool-down 200.",
        ),
        bike("55 min", "Spin bike — threshold 4 × 8 min", "4 × 8 min at 177–186 W (95–100% FTP), 3 min easy between. 155–165 bpm. First time at threshold rather than sweet spot — the difference is only about 15 W but it is the difference between repeatable and not, so start at 177 W and only drift up if the fourth interval still looks safe."),
      ],
      "2026-10-22": [
        run("28–30 min", "Easy run — 4 km + strides", "Second short run. Finish with 6 × 20 s strides on grass."),
        strength("S-FULL-B", "Second full-body session — the quad day and the pressing day merged. Run first, lift after. The split squat stays heavier than Monday's; the seated calf raise is the soleus and gets the bigger calf dose of the week."),
      ],
      "2026-10-23": [
        swim(
          3000,
          "Swim — long aerobic 1,800",
          "Warm-up 300. Main: 1,800 continuous, then 6 × 100 at CSS on 2:20. Cool-down 300. Biggest swim week so far — roughly {{WEEK_YARDS}} yd. If the shoulders are tired, drop the 6 × 100 rather than the continuous swim.",
        ),
        mobility("15 min", `${MOBILITY_CORE} Friday used to carry the upper-body lift as well; with strength down to two sessions, that time is simply back.`),
      ],
      "2026-10-24": [
        run("35–38 min", "Long run — 5 km", "Third run of the week and the longest of the three, but still short and easy. On Saturday this week because tomorrow is the flight — normally the long run floats between Saturday and Sunday around whatever the flex slot is doing. Run it before the ride or hike, not after."),
        flex("1.5–2.5 hr", "Shorter than usual — you fly tomorrow and the long run is already in the legs. A relaxed ride or hike, or skip it entirely if packing eats the afternoon. Pack 15 lb if hiking."),
      ],
      "2026-10-25": [
        mobility("20 min", "Flight to New York. Mobility plus foot intrinsics before you leave, calf raises and ankle circles in the terminal. Pack running shoes, bands, goggles and a swim cap.", "Travel mobility"),
      ],
    },
  },

  // ══ WEEK 6 ════════════════════════════════════════════════════════════════
  {
    week: 6,
    start: "2026-10-26",
    phase: "build1",
    theme: "New York — city week",
    focus:
      "The whole week is in New York. Two morning swims at the Chinatown YMCA hold the 6,000 yd floor, two band circuits stand in for the full-body lifts, and running carries the rest — three runs, long run Saturday. Sunday is marathon day and the weekend flex slot.",
    travel: "New York all week (arrived Sun Oct 25, staying near Attorney St on the Lower East Side) · flight home Tue Nov 3",
    // Pool: Chinatown YMCA, 273 Bowery — 25 yd, ~14 min walk. Two day-pass swims hold
    // the yardage floor; a third would cost a third pass. No bike beyond the Citi Bike flex day.
    relaxed: ["bike", "swim"],
    days: {
      "2026-10-26": [
        swim(
          3000,
          "Swim — threshold 3 × (6 × 100), Chinatown YMCA",
          "Warm-up 500. Drill 400 as 8 × 50, each drill twice: front scull / single-arm / closed-fist / catch-up. Snorkel and fins if you packed them. Main: 3 rounds of 6 × 100 at CSS on 2:15, 1 min between rounds (1,800 total). Cool-down 300. Chinatown YMCA, 273 Bowery at E Houston — 25 yd, about a 14-minute walk. Go 6:30–9 am, when five lanes are open; lessons cut it to three from 9 to 11. Call 212-912-2460 first to confirm the day-pass price and that it includes lap swim, and bring a home YMCA card if you have one. Backup: Asphalt Green Battery Park City, $35 at the desk, five lanes 7–9 am.",
        ),
        circuit(
          "40 min",
          "Travel circuit A — hinge + pull, the stand-in for Full body A. 3 rounds: single-leg RDL 10/leg, split squat 10/leg, band row 15, band pull-apart 15, straight-leg calf raise 20, tibialis raise 20, dead bug 10/side. If the day pass covers the Y weight room, do it there after the swim with dumbbells; otherwise bands at the apartment.",
        ),
      ],
      "2026-10-27": [
        run("30 min", "Easy run — 4 km", "First New York run, two days after the flight. The East River esplanade is a few blocks east of Attorney St — flat and paved, so keep it easy and the cadence high."),
        mobility("15 min", "Travel mobility: hips, calves, thoracic spine. Flights make the ankles stiff — knee-to-wall check."),
      ],
      "2026-10-28": [
        circuit(
          "40 min",
          "Travel circuit B — single-leg + press, the stand-in for Full body B. 3 rounds: rear-foot-elevated split squat 10/leg (back foot on a chair or bed), step-up 10/leg, push-up 12–15, band row 15, bent-knee calf raise 25 (the soleus dose, hold a bag for load), Copenhagen plank 20 s/side, banded lateral walk 15/side.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-10-29": [
        swim(
          3200,
          "Swim — long aerobic 1,600, Chinatown YMCA",
          "Warm-up 400. Drill 400. Main: 1,600 continuous aerobic, then 8 × 50 on 1:05. Cool-down 400. Morning again — lessons cut the Y to three lanes from 4 to 7:30 pm on Thursdays. Two swims at {{WEEK_YARDS}} yd keep the weekly streak intact; the next swim is Wednesday in Seattle.",
        ),
        run("30–32 min", "Easy run — 4 km", "Swim in the morning, run later. If you are uptown anyway, the Central Park reservoir loop is 2.5 km of soft cinder, the best surface in Manhattan for your shins. Otherwise the esplanade again."),
      ],
      "2026-10-30": [
        mobility("25 min", "Rest day: no training, just walk the city. Full mobility: hips, calves, thoracic spine, foot intrinsics. Fresh legs for tomorrow's long run.", "Rest + mobility"),
      ],
      "2026-10-31": [
        run("42–48 min", "Long run — 6 km", "Longest run of the week. Central Park fills up with marathon-weekend setup, so stay downtown — East River esplanade, easy pace, cadence 175–180. Sunday is the flex slot, so it does not float this week."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-01": [
        flex(
          "1–2 hr",
          "Marathon Sunday. Walk up to First Avenue to watch the race come through, or take a Citi Bike up the Hudson River Greenway — easy either way. No run: three runs and 14 km is this week's cap, and you already hit it.",
          "Weekend flex — Citi Bike or long walk",
        ),
        mobility("15 min", "Mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 7 ════════════════════════════════════════════════════════════════
  {
    week: 7,
    start: "2026-11-02",
    phase: "build1",
    theme: "Back-loaded return",
    focus:
      "New York Monday and Tuesday, then three swims in the three days after the flight home. Re-cut on Nov 4: running drops to one easy weekend run, and from here every week carries two runs, one indoor ride plus the flex slot, and the two lifts. No paddles this week — more than a week out of the water first.",
    travel: "New York Mon–Tue (flight home Tue Nov 3, 4 pm) · Seattle Wed onward",
    days: {
      "2026-11-02": [
        run("30–32 min", "Easy run — 4 km", "Last full New York morning."),
        circuit("40 min", "Travel circuit A again, 3 rounds — same as last Monday. Travel strength is about frequency, not load."),
      ],
      "2026-11-03": [
        mobility("20 min", "Travel day — mobility only, no run. Calf raises in the terminal, ankle circles on the plane.", "Travel mobility"),
      ],
      "2026-11-04": [
        swim(
          1800,
          "Swim — easy re-entry",
          "Warm-up 300. Drill 500 as 10 × 50, each drill twice: 6-1-6 / breaststroke timing / front scull / single-arm / closed-fist — rebuild the feel before asking for pace. Fins throughout; snorkel off for 6-1-6 and breaststroke timing. Main 8 × 100 on 2:30 aerobic. Cool-down 200. NO PADDLES this week; five days out of the water means the shoulders get eased back in.",
        ),
        bike("40 min", "Easy spin", "Zone 2, legs turning over after travel."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-05": [
        swim(
          2400,
          "Swim — technique + threshold",
          "Warm-up 300. Drill 500 as 10 × 50, each drill twice: catch-up / 6-1-6 / 3/5/3 breathing / left-breathing single-arm / breathe-3. Fins throughout; snorkel off for everything except catch-up. This is the ladder's graduation test — five weeks after the left side sank in the Oct 2 long swim, breathe-3 reappears, but only as a 50 with rest on either end. The question to answer honestly: do the hips stay up for a full 50? If yes, the ladder worked and Week 10 puts it back inside continuous swimming.           If no, drop back to left-breathing single-arm and there is no cost to doing so. Main 12 × 50 on 1:15 aerobic, every third one fast. Then 6 × 100 at CSS on 2:15 — this is the week's threshold work, moved here off the old Friday slot so the weekend stays free. Then 4 × 50 breaststroke. Cool-down 200. Result, Nov 5: swum in place of Wednesday's missed re-entry, the first swim in about ten days, and it felt heavy — cut at 2,000 yd (51:09, HR 142 avg), skipping the breaststroke and cool-down. COROS: warm-up 300 at 1:49/100; drill 50s from 0:53 to 1:07, the two slowest being the left-side ones; 12 × 50 at 0:53–0:58 with the fast ones all at 0:50 — well executed; 6 × 100 at 1:52–2:00 against a 1:53 CSS, HR climbing to 177 by the end, which is the ten days off showing rather than lost fitness. 6-1-6 and 3/5/3 held; left-only and breathe-3 sank immediately, with or without the pull buoy. The test answered no, so the plan takes its own fallback: the ladder steps back to the bridge drills (6-3-6, catch-up with a left breath, fins-on left-only 25s) and continuous swimming waits until Week 12 at the earliest. The buoy did not help because it removes the kick, and the kick is what drives the rotation that keeps you level through the breath — fins are the right support for this, not a buoy.",
        ),
        strength("S-FULL-A", "First full-gym lift since New York. Back the loads off about 10% on the RDL and pull-ups — a week of travel strength is not the same stimulus — and build back from there."),
      ],
      "2026-11-06": [
        swim(
          2000,
          "Swim — re-entry + left-side bridge",
          "Re-cut Nov 5 after the heavy Thursday swim. Warm-up 300 easy, breathing right. Drill 400 as 16 × 25 with fins, no snorkel, 15–20 s rest each — the bridge between what works (6-1-6, 3/5/3) and what sank (left-only, breathe-3): 4 × 6-1-6 / 4 × 6-3-6 (three strokes between side-kick holds, breathe left on the last) / 4 × catch-up breathing left every stroke / 4 × left-only freestyle, fins on. On every left breath: keep one goggle in the water, keep the right arm long and reaching forward rather than pressing down, keep kicking through the breath, and exhale steadily the whole time your face is in so you only need to inhale on the turn. If the left-only 25s sink, swap them for more catch-up. Main 1,000 aerobic as 2 × 500 on 30 s rest, breathing right, smooth and easy — this is about getting the water feel back, not pace. Cool-down 300, with 4 × 25 breaststroke kick on the kickboard if the legs feel good.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-07": [
        swim(
          2200,
          "Swim — easy aerobic + bridge drills",
          "Added Nov 5 to keep the 6,000 yd week after Wednesday was missed. Warm-up 300. Drill 300 as 12 × 25 with fins and rest: 4 × 6-3-6 / 4 × catch-up breathing left / 4 × left-only freestyle. Main 1,200 continuous easy, breathing right every 2 — long and relaxed, the week's long swim in miniature. Then 4 × 50 breaststroke: 25 kick on the board, 25 full stroke, holding the glide for a two-count. Cool-down 200. Third swim in three days, so keep every part of it easy.",
          { extra: { rescheduleLocked: true } },
        ),
        flex("1–2 hr", "Optional and easy — ride, hike or ski, after or apart from the swim. It counts as the week's second ride if you do it; skip it without guilt if you do not."),
      ],
      "2026-11-08": [
        run("25–30 min", "Long run — 4 km", "Easy, conversational, soft surface. Called a long run only because it is the weekend run — it is short on purpose. Sunday by default, Saturday if the flex slot wants Sunday."),
        mobility("20 min", "Mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 8 ════════════════════════════════════════════════════════════════
  {
    week: 8,
    start: "2026-11-09",
    phase: "build2",
    theme: "Retest + settle in",
    focus:
      "First full week of the lighter plan. Retest CSS on Tuesday — eat normally the day before, since a deficit day blunts a time trial — and keep everything else easy to repeat: two runs, one indoor ride, two lifts. The FTP retest has moved to January.",
    days: {
      "2026-11-09": [
        swim(1400, "Technique swim (short)", `Swapped with Tuesday's retest on Nov 9: Sunday's 1,000 kcal indoor ride plus 9+ hours of sleep says the tank is low, and the retest resets every send-off for the rest of the block, so it gets the fresher day. Keep this one genuinely easy and eat at maintenance today, carbs included. ${TECH_SWIM_NOTE}`),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-10": [
        swim(
          1600,
          "Swim — CSS RETEST (400 + 200 TT)",
          "Same protocol as Week 1. Warm-up 400, build 4 × 50, 400 all-out, 5 min rest, 200 all-out, cool-down 400. Recalculate CSS and reset every send-off in the second half of the block. Seven weeks of threshold work should show up here — 4–6 s/100 faster is a good outcome, which from the Week 1 baseline of 1:53 means landing between 1:49 and 1:47. CSS is hypersensitive to the 400: hold the 200 at 3:20, take eight seconds off the 400, and you are already at 1:49. Run it identically to Week 1 or the comparison means nothing, and give both efforts everything — an easy 200 flatters the number. Eat at maintenance on Monday and have carbs before this one; the deficit can wait a day. Moved from Monday after the big Sunday ride. Result: 400 in 6:34.5 (−31.5 s, past the Strong target), 200 in 3:19.1 (faded from 22 s to 27.6 s a length, so not a true max). Working CSS reset to 1:45; send-offs re-cut from here.",
                  ),
                  strength("S-FULL-A", "Full body A on retest day — swim first, lift after, and the order matters: the CSS number is the one that cannot be redone."),
                ],
      "2026-11-11": [
        swim(
          2300,
          "Swim — speed 5 × (4 × 50)",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: stroke-count ladder / front scull / 6-3-6 / closed-fist. Fins throughout; snorkel off for 6-3-6. Then 4 × 25 left-only freestyle with fins, 20 s rest — the left-side bridge after the Nov 5 test. Pull 200 with small paddles and buoy, easy, holding the catch. Main: 5 rounds of 4 × 50 on 1:00, 45 s between rounds. Then 4 × 50 breaststroke. Cool-down 200. Tighter send-off than Week 5 — this is where density shows up. It now falls the day after the retest, so if the first round feels flat, cut the main set to 4 rounds.",
        ),
        bike("45 min", "Spin bike — Z2", "Zone 2, 104–140 W or 130–145 bpm. This was the FTP retest slot; the test moves to the first week of January, because a 20 min max ridden in a calorie deficit reads low."),
      ],
      "2026-11-12": [
        run("25–30 min", "Partner tempo run — 4 km", "With your partner. Her tempo is your steady — conversational-plus, not hard. If her plan has a different day, move this one; just keep a day between it and the weekend run."),
        strength("S-FULL-B", "Run first, lift after — the lift does not mind tired legs."),
      ],
      "2026-11-13": [
        swim(
          3000,
          "Swim — long aerobic 1,800",
          "Warm-up 300. Main: 1,800 continuous at the new aerobic pace, 1:55–2:00/100 (about 34:30–36:00), then 6 × 100 at CSS (1:45) on 2:05. Cool-down 300. If the 1,800 drifts past 2:00, let it — the continuous swim is the session; drop the 100s to 2:10 if needed.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-14": [
        flex("1.5–2.5 hr", "Optional — ride, hike or ski, easy. It counts as the week's second ride if you do it. If it is a hike, carry 20 lb for the Rainier pack work. The long run floats: take it today and the flex slot tomorrow if the weather says so."),
      ],
      "2026-11-15": [
        run("30–35 min", "Long run — 5 km", "Easy, soft surface, cadence 175–180. Sunday by default, Saturday if the flex slot wants Sunday. The week is ~9 km, about 5.5 mi."),
        mobility("20 min", "Thorough post-long-run mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 9 ════════════════════════════════════════════════════════════════
  {
    week: 9,
    start: "2026-11-16",
    phase: "build2",
    theme: "Hold steady",
    focus:
      "Not a peak week any more. The swim keeps its biggest sets; running stays at two runs and tops out at a 6 km long run, which is all the 5-mile race needs from legs that are already well behind your cardio.",
    days: {
      "2026-11-16": [
        swim(
          2300,
          "Swim — threshold 6 × 200",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: sighting / breaststroke timing / stroke-count ladder / front scull. Fins throughout; snorkel off for sighting and breaststroke timing. Main: 6 × 200 at CSS (3:30 each) on 4:10. Cool-down 300. 1,200 yd of threshold — the biggest threshold block of the block.",
        ),
        strength("S-FULL-A", "Full body A. If you are flat from the deficit, cut a set rather than skipping."),
      ],
      "2026-11-17": [
        swim(1400, "Technique swim (short)", TECH_SWIM_NOTE),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-18": [
        swim(
          2600,
          "Swim — speed 24 × 50",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: catch-up breathing left / closed-fist / sighting / breaststroke timing. Fins throughout; snorkel off for every drill today. Then 4 × 25 left-only freestyle with fins, 20 s rest — if those are calm, make the last two breathe-3. Pull 300 with small paddles and buoy, easy, holding the catch. Main: 24 × 50 on 1:05, alternating aerobic and fast. Then 4 × 50 breaststroke. Cool-down 200. Long 50s set — the goal is that number 24 looks like number 1.",
        ),
        bike("45 min", "Spin bike — sweet spot 3 × 8 min", "3 × 8 min at sweet spot (164–173 W), 4 min easy between. The one bit of bike intensity this month — if you are under-fuelled or flat, ride it all Z2 instead."),
      ],
      "2026-11-19": [
        run("25–30 min", "Partner tempo run — 4 km", "With your partner — her tempo, your steady. Keep it conversational-plus. Move it to whatever day her plan has, keeping a day clear before the weekend run."),
        strength("S-FULL-B", "Full body B, after the run."),
      ],
      "2026-11-20": [
        swim(
          3200,
          "Swim — long aerobic 2,000",
          "Warm-up 300. Main: 2,000 continuous, then 6 × 100 at CSS. Cool-down 300. Two thousand yards without stopping. Compare the HR drift to the Week 1 1,000 — this is the headline number for whether the plateau broke.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-21": [
        flex("1.5–2.5 hr", "Optional — ride, hike or ski, aerobic. If the long run is today, the flex slot moves to Sunday."),
      ],
      "2026-11-22": [
        run("38–42 min", "Long run — 6 km", "Longest run before the race. Easy pace, soft surface. ~10 km for the week, about 6 mi — the top of the range."),
        mobility("25 min", "Full mobility. Pack for Edmonton."),
      ],
    },
  },

  // ══ WEEK 10 ═══════════════════════════════════════════════════════════════
  {
    week: 10,
    start: "2026-11-23",
    phase: "build2",
    theme: "Edmonton — hold",
    focus:
      "Same gym, so nothing structural changes. The swim holds; running stays at two easy runs. Edmonton in late November means ice — the indoor track is the right call, and this is the one week treadmill running is worth tolerating.",
    travel: "Edmonton Nov 25 – Dec 1 · full gym access",
    days: {
      "2026-11-23": [
        swim(
          2400,
          "Swim — threshold 3 × 400",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: stroke-count ladder / front scull / 6-3-6 / closed-fist. Fins throughout; snorkel off for 6-3-6. Then 4 × 50 with fins, 20 s rest: 25 left-only, 25 breathe-3 — the check on whether the left side is ready for continuous swimming in Week 12. Main: 3 × 400 at CSS (7:00 each) on 7:50. Cool-down 400. Longest threshold reps of the block — essentially a rehearsal for the 70.3 swim distance, broken.",
        ),
        strength("S-FULL-A", "Full body A, last lift in your home gym before Edmonton."),
      ],
      "2026-11-24": [
        swim(1400, "Technique swim (short)", TECH_SWIM_NOTE),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-25": [
        swim(
          2100,
          "Swim — speed (Edmonton)",
          "Travel day. Warm-up 300. Drill 400 as 8 × 50, each drill twice: sighting / breaststroke timing / stroke-count ladder / front scull. Fins throughout; snorkel off for sighting and breaststroke timing. Main: 20 × 50 on 1:05 alternating. 4 × 50 breaststroke. Cool-down 200. Fit it around the flight — same gym, so no adaptation needed.",
        ),
        mobility("15 min", "Travel mobility."),
        bike("40 min", "Spin bike — Z2", "The week's indoor ride, easy. Forty minutes at 130–145 bpm is enough to hold the aerobic base. If the flight eats the day, move it to Friday after the swim."),
      ],
      "2026-11-26": [
        run("25–30 min", "Easy run — 4 km", "Indoor track or treadmill. Your partner is not here, so this is just easy. Edmonton in late November is icy and dark — accept the treadmill rather than risk a fall."),
        strength("S-FULL-B", "Full body B in the Edmonton gym. Same equipment, so nothing needs substituting — find the Smith machine and the box before you start."),
      ],
      "2026-11-27": [
        swim(
          3000,
          "Swim — long aerobic 1,800",
          "Warm-up 300. Main: 1,800 continuous, then 6 × 100 at CSS. Cool-down 300. Breathe right every 2 throughout — left breathing stays in drills this week. It was due back here, but the Nov 5 graduation test sank, so continuous swimming waits until Week 12 at the earliest and only once left-only and breathe-3 25s with fins are calm. The 1,800 is the session.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-11-28": [
        flex("1–2 hr", "Optional. Edmonton edition: a cross-country ski if there is snow, a winter walk with 20 lb in the pack, or an indoor spin if it is brutal out."),
      ],
      "2026-11-29": [
        run("38–42 min", "Long run — 6 km", "Last long run before Saturday's race. Easy. Indoor track if the footing is bad. Floats to Saturday if the flex slot wants Sunday."),
        mobility("20 min", "Mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 11 ═══════════════════════════════════════════════════════════════
  {
    week: 11,
    start: "2026-11-30",
    phase: "build2",
    theme: "Race week — Sat Dec 5",
    focus:
      "One shakeout run and the race. Swimming carries on Mon/Wed/Thu — three swims still clear 6,000 yd — Friday is a rest day, and strength keeps Monday's full-body session only. Eat at maintenance Thursday and Friday; the deficit pauses for race week's back half.",
    travel: "Edmonton Mon–Tue (home Dec 1) · RACE Sat Dec 5",
    // Race week. Strength drops to one session and the bike stays easy — both deliberate.
    relaxed: ["strength", "bike"],
    days: {
      "2026-11-30": [
        swim(
          2000,
          "Swim — threshold 10 × 100 (Edmonton)",
          "Warm-up 400. Drill 300 as 6 × 50, each drill twice: 6-1-6 / closed-fist / sighting. Fins throughout; snorkel off for 6-1-6 and sighting. Main: 10 × 100 at CSS on 2:00 — the tightest send-off yet. Cool-down 300.",
        ),
        strength("S-FULL-A", "The only lift of race week. Normal upper body, but go about 20% lighter on the RDL and split squats — four days out, the legs should leave fresher than they arrived."),
      ],
      "2026-12-01": [
        run("20–25 min", "Easy run — 3 km + strides", "Travel day back to Seattle. Easy 20 min, then 4 × 20 s strides at race feel with a full walk-back between. Whenever it fits around the flight."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-02": [
        swim(
          2000,
          "Swim — speed",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: breaststroke timing / stroke-count ladder / front scull / 6-1-6. Fins throughout; snorkel off for breaststroke timing and 6-1-6. Main: 16 × 50 on 1:05 alternating. 4 × 50 breaststroke. Cool-down 300.",
        ),
        bike("30–40 min", "Spin bike — easy Z2", "Easy spin only. No intensity with a race on Saturday."),
      ],
      "2026-12-03": [
        swim(
          2200,
          "Swim — easy aerobic",
          "Warm-up 300. Drill 300 as 6 × 50: 6-1-6 / breaststroke timing / front scull. Main 1,200 easy continuous — bilateral where it feels good. 4 × 50 breaststroke.           Cool-down 200. Genuinely easy — you race Saturday. This brings the week to 6,200 yd.",
        ),
                  mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-04": [
                  mobility("20 min", "Rest day before the race. Light mobility and foot intrinsics, a short walk if you like. Lay out race kit; run in the orthotics you have trained in, not new ones. Eat normally with a carb-forward dinner.", "Pre-race rest + mobility"),
      ],
      "2026-12-05": [
                  run("50–60 min", "RACE — Redmond Reindeer Romp 5 mile (8 km)", "Warm-up 1 km easy with 3 strides. Race: first mile at about 8:00/mi (5:00/km) and let it come down from there — your cardio is far ahead of your legs, so the classic error is a 7:00 first mile. Target 38–41 min. If the shins speak up, run it as a steady effort and enjoy the morning; it is not the point of the block. Cool-down 1 km walk/jog. Your partner runs the half the same morning.", { rescheduleLocked: true }),
      ],
      "2026-12-06": [
                  flex("45–90 min", "Optional and easy — an easy spin or a walk. Off your feet is fine too."),
                  mobility("25 min", "Thorough post-race mobility. Calves and shins will be the sorest — be gentle, and do not stretch into compartment pain."),
                ],
    },
  },

  // ══ WEEK 12 ═══════════════════════════════════════════════════════════════
  {
    week: 12,
    start: "2026-12-07",
    phase: "travel",
    theme: "Florida — front-load, then travel light",
    focus:
      "Three Seattle swims Monday through Wednesday morning protect the 6,000 yd streak before the 4:30 pm flight. Orlando and Miami get two easy runs and one hotel circuit, with a wedding in the middle — mornings are the only reliable window, and a missed one costs nothing.",
    travel: "Seattle Mon–Wed (flight Wed Dec 9, 4:30 pm) · Orlando Dec 10–11 (wedding) · Miami Dec 12–13",
    // Wedding weekend with no pool, no bike and no real gym from Wednesday evening,
    // and a Miami weekend rather than a home one, so the flex-weekend rule cannot apply.
    relaxed: ["strength", "bike", "weekend"],
    days: {
      "2026-12-07": [
        swim(
          2400,
          "Swim — threshold 8 × 150",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: closed-fist / sighting / breaststroke timing / stroke-count ladder. Fins throughout; snorkel off for sighting and breaststroke timing. Main: 8 × 150 at CSS on 3:00. Cool-down 400.",
        ),
        strength("S-FULL-A", "Full body A, two days after the race — normal loads if the legs feel normal. The only full lift before the trip."),
      ],
      "2026-12-08": [
        swim(
          2000,
          "Swim — speed + breaststroke",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: front scull / 6-1-6 / closed-fist / sighting. Fins throughout; snorkel off for 6-1-6 and sighting. Main: 20 × 50 on 1:05 alternating. Then 200 breaststroke continuous — the Week 12 checkpoint. Cool-down 300.",
        ),
        bike("40–45 min", "Spin bike — Z2", "Easy aerobic ride — the week's only bike."),
      ],
      "2026-12-09": [
        swim(
          2400,
          "Swim — long aerobic 1,400",
          "Warm-up 300. Main: 1,400 continuous, then 4 × 100 at CSS. Cool-down 300. Morning session — flight is at 4:30 pm. Three swims brings the week to about 6,800 yd, so the streak holds through the trip.",
        ),
        mobility("15 min", "Pre-flight mobility."),
      ],
      "2026-12-10": [
        run("25–30 min", "Easy run — 4 km", "Orlando, wedding day one. Get it done early — Florida in December is pleasant at 7 am and the day will get away from you. Easy pace."),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-11": [
        mobility("20 min", "Wedding day two. A walk and a mobility session — calf raises, tibialis raises and the core list — rather than a workout. Enjoy the wedding.", "Walk + mobility"),
      ],
      "2026-12-12": [
        circuit(
          "30–35 min",
          "Miami. 3 rounds of split squat 10/leg, banded RDL 15, calf raise 20, tibialis raise 20, Copenhagen plank 20 s/side, dead bug 10/side, plank 45 s. If the hotel gym has weights, swap in RDLs. Skip it if the day does not allow.",
          "Hotel gym / bodyweight circuit",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-13": [
        run("30–35 min", "Long run — 5 km", "Miami. Beach path or boardwalk, easy. If the hotel has a pool worth swimming in, an easy 800–1,000 yd afterwards is a bonus, not a requirement."),
        mobility("15 min", "Mobility and foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 13 ═══════════════════════════════════════════════════════════════
  {
    week: 13,
    start: "2026-12-14",
    phase: "travel",
    theme: "North Carolina — normal week restored",
    focus:
      "Running is paused until Jan 1 to give the shins a break — swims, bikes, stairs and lifts only. Travel through Friday means one workout a day Wed–Fri: threshold swim, speed swim, long swim (6,800 yd keeps the streak). Doubles return Saturday with Full body B plus the sweet-spot spin; Sunday's long run becomes an easy stairmaster.",
    travel: "North Carolina Dec 14–17 (gym + pool) · then Edmonton (same gym)",
    // Travel: one session a day Wed–Fri, so the lift and spin land on the weekend.
    // Runs paused until Jan 1 (shins).
    relaxed: ["weekend", "run"],
    days: {
      "2026-12-14": [
        strength("S-FULL-A", "First full lift since race week. Back the loads off slightly and rebuild."),
      ],
      "2026-12-15": [
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-16": [
        swim(
          2000,
          "Swim — threshold 5 × 200",
          "Moved from Monday and swum Wed 8 am (no pool Mon–Tue). Warm-up 400. Drill 300 as 6 × 50: breaststroke timing / stroke-count ladder / front scull. Main: 5 × 200 on ~4:10 — went 3:35–3:38, even splits, SWOLF 37. Cool-down 300. Travel week: one session a day through Friday.",
        ),
      ],
      "2026-12-17": [
        swim(
          2200,
          "Swim — speed 20 × 50",
          "Moved from Wednesday; today's one workout. Warm-up 300. Drill 400 as 8 × 50, each drill twice: 6-1-6 / closed-fist / sighting / breaststroke timing. Fins throughout; snorkel off for 6-1-6, sighting and breaststroke timing. Main: 20 × 50 on 1:05 alternating. 4 × 50 breaststroke. Cool-down 300.",
        ),
        mobility("10 min", "Travel mobility — calves, hips, thoracic. Not a workout; do it at the gate."),
      ],
      "2026-12-18": [
        swim(
          2600,
          "Swim — long aerobic 1,600",
          "Moved from Saturday; last single-session travel day. Warm-up 300. Main: 1,600 continuous at 1:55–2:00 per 100, then 4 × 100 at CSS. Cool-down 300 at 2:05+. Back-to-back swim days: if the shoulders are heavy, cut the 4 × 100 and keep the 1,600. This closes the week's swimming at 6,800 yd.",
        ),
      ],
      "2026-12-19": [
        strength("S-FULL-B", "Back in from Monday's lift — doubles resume today. Single-leg work, calf raises and tibialis raises are the priority while running is paused. Moderate loads; nothing to failure."),
        bike("40–45 min", "Spin bike — sweet spot 3 × 8 min", "After the lift or later in the day. 3 × 8 min at sweet spot (165–175 W), 4 min easy between. Ride it Z2 if the lift left the legs heavy."),
      ],
      "2026-12-20": [
        cardio("30–40 min", "Stairmaster — easy aerobic", "Replaces the long run — no running until Jan 1 to give the shins a break. Conversational effort (HR ≤145), slow-to-moderate step rate, full foot on each step, no hands on the rails. Stop and swap to the bike or ski erg at the first sign of anterior shin or calf tightness."),
        mobility("20 min", "Mobility plus foot intrinsics."),
      ],
    },
  },

  // ══ WEEK 14 ═══════════════════════════════════════════════════════════════
  {
    week: 14,
    start: "2026-12-21",
    phase: "winterbase",
    theme: "Edmonton — holidays, kept honest",
    focus:
      "A full week in Edmonton, same gym. Still no running. Rebuilt around the gym's holiday hours: one discipline per day where possible — swims Mon/Wed/Sat, lifts Tue/Thu, a quick home session on Christmas Day (gym closed), and the long Keiser ride on Sunday. Sunday's ride is the bridge into the Victoria build, whose first long ride on Sun Jan 3 is the same 1:30. Swim targets use CSS ~1:50 until the Dec 29 retest.",
    travel: "Edmonton all week (fly home Mon Dec 28) · full gym access (closed Christmas Day)",
    // Holiday week: the weekend rides are real Keiser sessions rather than flex slots,
    // so the weekend rule is relaxed. Runs paused until Jan 1 (shins). Strength is relaxed
    // because the gym is closed Christmas Day and a short home abs + arms session is the third.
    relaxed: ["weekend", "run", "strength"],
    days: {
      "2026-12-21": [
        swim(
          2300,
          "Swim — threshold 4 × 300",
          "Warm-up 400. Drill 400 as 8 × 50, each drill twice: stroke-count ladder / front scull / 6-1-6 / closed-fist. Fins throughout; snorkel off for 6-1-6. Main: 4 × 300 at CSS on 5:50 — tighter than Week 5's version of this set. Cool-down 300. Swim only today; the lift moves to Tuesday.",
        ),
      ],
      "2026-12-22": [
        strength("S-FULL-A", "Moved from Monday. Full body A in the Edmonton gym — same equipment, so nothing needs substituting. Lift first, then ride."),
        bike("40–45 min", "Spin bike — sweet spot 3 × 8 min", "Keiser, after the lift. 10 min easy, then 3 × 8 min at sweet spot (165–175 W), 4 min easy between, cool down to the end. Ride it by watts, not feel. Drop to Z2 (130–145 bpm, ~115–140 W) if the lift left the legs heavy. Note the watts — they feed the January FTP test."),
      ],
      "2026-12-23": [
        swim(
          2400,
          "Swim — speed",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: sighting / breaststroke timing / stroke-count ladder / front scull. Fins throughout; snorkel off for sighting and breaststroke timing. Main: 24 × 50 on 1:10 alternating — fast ones at 52–54 s (~16 s rest), easy ones around 60 s (~10 s rest, enough for a sip). If an easy one drifts past 62 s, pick it up a touch so the next fast one still gets its rest. 4 × 50 breaststroke. Cool-down 300. Swim only today. Check the gym's hours for Dec 24–27.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-24": [
        strength("S-FULL-B", "Full body B on Christmas Eve — go early for holiday hours. With running paused, give the calf raises, tibialis raises and single-leg work full attention; they are what makes the January run restart stick."),
        cardio("30–40 min", "Stairmaster — easy aerobic", "After the lift. HR ≤145, steady step rate, full foot on each step, no hands on the rails. Swap to an easy Keiser spin (Z2, ~110–135 W) if the shins or calves tighten, or if the stairmaster keeps pushing HR past 145."),
      ],
      "2026-12-25": [
        circuit("20–25 min", "Christmas Day — the gym is closed. Quick dumbbell session at home: 3 rounds of dead bugs ×10/side, side plank 30 s/side, hollow hold 20–30 s, bicep curls ×12, overhead triceps extension ×12, push-ups ×10, bent-over rows ×12/side. Moderate weight, nothing to failure. Then stretch and enjoy the day.", "Home dumbbells — abs + arms"),
      ],
      "2026-12-26": [
        swim(
          2800,
          "Swim — long aerobic 1,800",
          "Warm-up 300. Main: 1,800 continuous at 2:00–2:05 per 100 (easy-conversational), then 4 × 100 at CSS (1:48–1:52) on 2:10. Cool-down 300. Boxing Day — check the pool's hours. Judge effort by feel and the HR spike when you stop, not in-water HR. Swim only today.",
        ),
        mobility("15 min", MOBILITY_CORE),
      ],
      "2026-12-27": [
        bike("75–90 min", "Keiser long ride — Z2", "Steady Z2 the whole way: 130–145 bpm, ~115–140 W, cadence 85–95. A 5-min off-bike break mid-ride is fine. Practise fuelling: a bottle of carb drink or a gel every 30–40 min. This is the dress rehearsal for the Victoria plan's first long ride (1:30 on Sun Jan 3)."),
        mobility("20 min", "Mobility plus foot intrinsics."),
      ],
    },
  },
  // ══ WEEK 15 ═══════════════════════════════════════════════════════════════
  {
    week: 15,
    start: "2026-12-28",
    phase: "winterbase",
    theme: "Close the block",
    focus:
      "Bridge week into the Victoria build (Mon Jan 4). Retest CSS on Tuesday in your home pool — the same water as Weeks 1 and 8, so the numbers are comparable — and that result sets January's swim paces. Full body A on Monday, Back & Arms on Friday, one longer ride, three swims (6,400 yd keeps the 6k streak), a ski day and a true rest day. Still no running; the restart is Fri Jan 8.",
    travel: "Home in Seattle all week",
    // Bridge week (Mon Dec 28 – Sun Jan 3) set by Abid: two lifts, one ride, a ski day
    // and active rest. Runs paused until Jan 8 (shins); Saturday is a ski day, not the flex slot.
    relaxed: ["strength", "bike", "run", "mobility", "weekend"],
    days: {
      "2026-12-28": [
        strength("S-FULL-A", "Full body A. Log the RDL and split squat loads next to the Week 1 numbers. Keep it crisp, not to failure — tomorrow is the CSS test."),
        cardio("30 min", "Stairmaster — easy aerobic", "After the lift. HR ≤145, steady step rate, full foot on each step, no hands on the rails. Swap to an easy spin or the ski erg if the shins or calves tighten."),
      ],
      "2026-12-29": [
        swim(
          1600,
          "Swim — FINAL CSS TEST (400 + 200 TT)",
          "Same protocol as Weeks 1 and 8, in the home pool. Warm-up 400, build 4 × 50, 400 all-out, 5 min rest, 200 all-out, cool-down 400. This is the block's headline number and it sets the Victoria swim paces. Compare all three tests side by side — Week 1, Week 8, and today. Swim only today.",
        ),
      ],
      "2026-12-30": [
        swim(
          2200,
          "Swim — speed",
          "Warm-up 300. Drill 400 as 8 × 50, each drill twice: 6-1-6 / closed-fist / sighting / breaststroke timing. Fins throughout; snorkel off for 6-1-6, sighting and breaststroke timing. Main: 20 × 50 on 1:10 alternating — fast ones at 52–54 s, easy ones around 60 s (≥10 s rest every rep). Then 200 breaststroke continuous. Cool-down 300.",
        ),
        bike("90 min", "Spin bike — endurance Z2", "Steady Z2 the whole way: 130–145 bpm, ~115–140 W, cadence 85–95. Swim first or ride first — whichever the day allows; if you ride after the swim, keep the first 10 min very easy. Practise fuelling: a bottle of carb drink or a gel every 30–40 min. A 5-min off-bike break mid-ride is fine."),
      ],
      "2026-12-31": [
        swim(
          2600,
          "Swim — long aerobic 2,000",
          "Warm-up 300. Main: 2,000 continuous at the new aerobic pace. Cool-down 300. Fifteen weeks ago a 1,000 was the long swim. Finish the year with double it. Swim only today.",
        ),
      ],
      "2027-01-01": [
        strength("S-BACK-ARMS", "Keep your legs fresh for Saturday’s ski day. Leave 3 good reps in reserve, especially after Thursday’s swim. Rest 2 min between back sets and 60–90 sec between arm sets. Check holiday gym hours."),
      ],
      "2027-01-02": [
        hike("Half or full day", "Ski day", "Downhill or cross-country — easy, social, no agenda. Fuel and hydrate like a long ride. Warm up the calves before the first run and stop if the shins or anterior compartment tighten in the boots."),
      ],
      "2027-01-03": [
        mobility("20–30 min", "Active rest. A relaxed walk if you feel like it, then ankle dorsiflexion (knee-to-wall), calf and soleus stretch, hip flexors, thoracic rotation and 3 × 20 tibialis raises. Then step on the scale, log the CSS and lift numbers, and get ready for Week 1 of the Victoria build tomorrow.", "Active rest — walk + mobility"),
      ],
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Derived structures
// ─────────────────────────────────────────────────────────────────────────────

// A few notes reference their own week's swim total. Resolve that from the
// sessions themselves so the prose can never drift from the prescriptions.
planWeeks.forEach((weekEntry) => {
  const sessions = Object.values(weekEntry.days).flat();
  const weekYards = sessions.reduce((total, session) => total + (session.yards ?? 0), 0);
  sessions.forEach((session) => {
    if (session.note?.includes("{{WEEK_YARDS}}")) {
      session.note = session.note.replaceAll("{{WEEK_YARDS}}", fmt(weekYards));
    }
  });
});

/** Flattened { "YYYY-MM-DD": [session, ...] } map used by the calendar. */
export const plannedSessionsByDate = (() => {
  const map = {};
  planWeeks.forEach((weekEntry) => {
    Object.entries(weekEntry.days).forEach(([dateKey, sessions]) => {
      map[dateKey] = sessions.map((session, index) => ({
        ...session,
        id: session.id ?? `w${weekEntry.week}-${dateKey}-${index + 1}`,
        week: weekEntry.week,
      }));
    });
  });
  return map;
})();

/** Phase key lookup by date, driven by the week definitions themselves. */
export const phaseKeyByDate = (() => {
  const map = {};
  planWeeks.forEach((weekEntry) => {
    Object.keys(weekEntry.days).forEach((dateKey) => {
      map[dateKey] = weekEntry.phase;
    });
  });
  return map;
})();

export const calendarPhaseLabels = {
  reset: "Reset + measure",
  build1: "Build I — swim volume, run ramp",
  build2: "Build II — hold the swim, lighten everything else",
  travel: "Travel maintenance",
  winterbase: "Winter base → January on-ramp",
};

/** Weekly swim yardage, computed from the sessions so it can never drift from the plan. */
export const weeklySwimYards = planWeeks.map((weekEntry) => {
  const yards = Object.values(weekEntry.days)
    .flat()
    .reduce((total, session) => total + (session.yards ?? 0), 0);
  const dates = Object.keys(weekEntry.days).sort();
  return {
    week: weekEntry.week,
    start: dates[0],
    end: dates[dates.length - 1],
    theme: weekEntry.theme,
    phase: weekEntry.phase,
    yards,
    sessions: Object.values(weekEntry.days).flat().filter((session) => session.yards).length,
  };
});

export const weekByDateKey = (() => {
  const map = {};
  planWeeks.forEach((weekEntry) => {
    Object.keys(weekEntry.days).forEach((dateKey) => {
      map[dateKey] = weekEntry;
    });
  });
  return map;
})();
