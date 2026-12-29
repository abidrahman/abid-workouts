import { formatMinutes, formatVolume, integer } from "./model.js";

const teal = "#103732";
const mint = "#80E2BF";
const soft = "#BCDBD2";
const ink = "#133C33";
const muted = "#48645B";
const orange = "#D9531E";
const paper = "#F7FAF1";
const sportLabels = { swim: "Swim", bike: "Bike", run: "Run", strength: "Lift" };
const accents = { swim: "#78D8EC", bike: "#98E8B6", run: "#FFC083", strength: "#F5A3AD" };

// Logical points on the Pro Max. DrawContext applies the screen scale once.
function canvas(height, background) {
  const ctx = new DrawContext();
  ctx.size = new Size(390, height);
  ctx.respectScreenScale = true;
  ctx.opaque = true;

  function rect(x, y, width, h, color, radius = 0, alpha = 1) {
    if (width <= 0 || h <= 0) return;
    const box = new Rect(x, y, width, h);
    ctx.setFillColor(new Color(color, alpha));
    if (!radius) return ctx.fillRect(box);
    const path = new Path();
    const r = Math.min(width / 2, h / 2, radius);
    path.addRoundedRect(box, r, r);
    ctx.addPath(path);
    ctx.fillPath();
  }

  function circle(x, y, r, color) {
    ctx.setFillColor(new Color(color));
    ctx.fillEllipse(new Rect(x - r, y - r, r * 2, r * 2));
  }

  function shape(color, points, stroke = 0) {
    const path = new Path();
    path.addLines(points.map(([x, y]) => new Point(x, y)));
    if (!stroke) path.closeSubpath();
    ctx.addPath(path);
    if (stroke) {
      ctx.setStrokeColor(new Color(color));
      ctx.setLineWidth(stroke);
      ctx.strokePath();
    } else {
      ctx.setFillColor(new Color(color));
      ctx.fillPath();
    }
  }

  function text(value, x, y, width, size, color, align = "left", bold = false) {
    // Scriptable has no text measurement API. Fit long compound sessions on one line.
    const units = [...value].reduce((n, c) => n + (/[ il.,:·]/.test(c) ? 0.3 : /[MWmw]/.test(c) ? 0.9 : 0.6), 0);
    const pt = Math.min(size, width / units);
    ctx.setFont(bold ? Font.boldSystemFont(pt) : Font.mediumSystemFont(pt));
    ctx.setTextColor(new Color(color));
    if (align === "right") ctx.setTextAlignedRight();
    else if (align === "center") ctx.setTextAlignedCenter();
    else ctx.setTextAlignedLeft();
    ctx.drawTextInRect(value, new Rect(x, y + (size - pt) / 2, width, pt * 1.4));
  }

  rect(0, 0, 390, height, background);
  return { rect, circle, shape, text, image: () => ctx.getImage() };
}

function landscape({ rect, circle, shape }, scene) {
  const water = scene === "swim" || scene === "race";
  const trail = scene === "run" || scene === "ski";
  const gym = scene === "strength" || scene === "cardio" || scene === "mobility";
  const sunset = !water && !trail && !gym && scene !== "bike";
  rect(120, 0, 270, 135, sunset ? "#F58A66" : "#89C9BC");
  for (let i = 0; i < 90; i++) rect(120, i, 270, 1, teal, 0, 0.94 - i / 100);
  const sun = sunset ? 93 : 70;
  circle(302, sun, sunset ? 30 : 19, "#FFE8AB");
  shape("#638D83", [[120, 40], [188, 57], [231, 48], [265, 68], [280, 65], [312, 87],
    [354, 53], [365, 57], [390, 39], [390, 135], [120, 135]]);
  shape("#38736F", [[120, 49], [205, 59], [242, 78], [259, 77], [291, 92],
    [334, 84], [363, 64], [390, 71], [390, 135], [120, 135]]);
  const pine = (x, y, h, color) => {
    shape(color, [[x, y - h], [x + h * 0.16, y - h * 0.43], [x + h * 0.09, y - h * 0.43],
      [x + h * 0.24, y], [x - h * 0.24, y], [x - h * 0.09, y - h * 0.43], [x - h * 0.16, y - h * 0.43]]);
  };

  if (water || sunset) {
    rect(120, 89, 270, 46, sunset ? "#CE8460" : "#4B9692");
    if (sunset) circle(302, 93, 26, "#FFE8AB");
    rect(257, 95, 94, 30, sunset ? "#CE8460" : "#4B9692");
    for (let i = 0; i < 11; i++) {
      rect(285 + Math.sin(i * 4) * 9, 96 + i * 2.6, 32 + Math.cos(i) * 12, 1, "#FFE9BB", 0, 0.74);
    }
    shape("#174A49", [[307, 97], [332, 86], [354, 84], [390, 69], [390, 99]]);
    if (water) {
      shape("#FFEDC7", [[331, 88], [335, 57], [342, 57], [346, 88]]);
      rect(332, 57, 13, 3, teal);
      rect(335, 50, 7, 7, "#FFE9AD");
      shape("#BE5232", [[331, 50], [338, 43], [346, 50]]);
      rect(337, 79, 4, 9, teal);
      rect(318, 79, 12, 10, "#FFEDC7");
      shape("#BE5232", [[316, 79], [324, 73], [332, 79]]);
    }
    for (const [x, y] of [[245, 56], [264, 49]]) {
      shape(teal, [[x, y], [x + 5, y + 3], [x + 10, y - 1]], 1.4);
    }
  } else if (gym) {
    rect(245, 103, 145, 36, teal);
    rect(257, 88, 113, 5, "#092D2C", 2);
    for (const x of [266, 277, 341, 352]) rect(x, 73, 8, 35, "#092D2C", 3);
  } else {
    shape("#1C5550", [[120, 82], [245, 97], [310, 101], [390, 78], [390, 135], [120, 135]]);
    for (let i = 0; i < 18; i++) {
      const h = (8 + (i * 13 % 19)) * (trail ? 2 : 1);
      pine(323 + i * 4, 108 - i, h, teal);
      if (trail) pine(212 + i * 4, 102 + i / 2, h * 0.9, teal);
    }
    shape(trail ? "#D0A270" : "#76A49E", [[310, 98], [288, 104], [293, 108], [322, 113],
      [327, 118], [257, 135], [330, 135], [345, 117], [339, 112], [299, 105]]);
    if (!trail) shape("#FFE6A7", [[305, 100], [294, 105], [332, 114], [334, 118], [284, 134]], 1.3);
  }
  for (let i = 0; i < 80; i++) rect(120 + i * 2, 0, 2, 135, teal, 0, 1 - i / 80);
  for (let i = 0; i <= 30; i++) rect(120, 105 + i, 270, 1, teal, 0, i / 30);
}

function sportIcon({ shape, circle, rect }, sport, x, y, color = mint, background = teal) {
  const line = (points) => shape(color, points.map(([dx, dy]) => [x + dx, y + dy]), 1.7);
  if (sport === "swim") {
    circle(x + 13, y + 5, 2, color);
    line([[3, 9], [8, 5], [4, 3], [9, 1]]);
    for (const h of [11, 15]) line([[0, h], [3, h + 1], [6, h - 1], [10, h + 1], [14, h - 1], [18, h]]);
  } else if (sport === "bike") {
    for (const dx of [3, 15]) {
      circle(x + dx, y + 12, 3.7, color);
      circle(x + dx, y + 12, 2.3, background);
    }
    line([[3, 12], [7, 6], [13, 6], [9, 12], [3, 12]]);
    line([[15, 12], [12, 2], [15, 2]]);
    line([[9, 12], [6, 4], [4, 4]]);
  } else if (sport === "run") {
    circle(x + 12, y + 2, 2, color);
    line([[3, 8], [6, 5], [10, 6], [13, 9], [17, 8]]);
    line([[10, 6], [7, 11], [12, 13], [11, 18]]);
    line([[7, 11], [4, 15], [0, 15]]);
  } else {
    rect(x, y + 8, 18, 2, color);
    for (const dx of [2, 13]) rect(x + dx, y + 4, 3, 10, color, 1);
  }
}

function volumeBar({ rect }, { actual, target, planned }, x, y, width, color) {
  rect(x, y, width, 8, "#35615A", 4);
  if (!target) return;
  if (actual != null) rect(x, y, width * Math.min(1, actual / target), 8, color, 4);
  const marker = x + width * planned / target;
  rect(marker - 2.5, y - 4, 5, 16, teal, 2);
  rect(marker - 1.25, y - 4, 2.5, 16, paper, 1);
}

export function drawTraining(summary, warning) {
  const c = canvas(390, teal);
  const { text, rect } = c;
  if (!summary) {
    landscape(c, "rest");
    text(warning || "No scheduled block", 20, 153, 350, 27, paper, "center", true);
    text("Tap to open the training plan", 20, 201, 350, 16, soft, "center");
    return c.image();
  }
  landscape(c, summary.scene);
  text(summary.date, 20, 17, 150, 12.5, paper, "left", true);
  text(summary.countdown, 177, 16, 193, 13, paper, "right", true);
  text(summary.kicker, 20, 50, 150, 12, "#FFDA91", "left", true);
  text(summary.title, 19, 64, 249, 34, paper, "left", true);
  text(summary.detail, 20, 108, 265, 15, paper, "left", true);
  text(summary.status, 20, 144, 350, 15.5, summary.status.startsWith("✓") ? mint : paper, "left", true);
  text("Tomorrow", 20, 174, 80, 14, soft);
  text(summary.tomorrow, 103, 173, 267, 14.5, paper, "right");
  rect(20, 201, 350, 1, "#35615A");
  text(summary.week, 20, 211, 185, 16, paper, "left", true);
  rect(243, 214, 2.5, 14, paper, 1);
  text("Planned by tonight", 252, 212, 118, 13, soft);
  summary.rows.forEach((row, i) => {
    const { sport, actual, target } = row;
    const y = 239 + i * 26;
    sportIcon(c, sport, 20, y);
    text(sportLabels[sport], 46, y, 44, 14.5, paper, "left", true);
    volumeBar(c, row, 97, y + 5, 126, mint);
    const value = formatVolume(sport, actual);
    const logged = target ? value.replace(/ (yd|mi|lifts?)$/, "") : value;
    const goal = target ? formatVolume(sport, target) : "no goal";
    text(`${logged} / ${goal}`, 229, y, 141, 14, paper, "right", true);
  });
  rect(20, 346, 350, 1, "#35615A");
  text(summary.progress, 20, 356, 227, 13.5, soft);
  text(warning || summary.bricks, 248, 356, 122, 13.5, warning ? "#FFDA91" : soft, "right", true);
  return c.image();
}

export function drawHealth(summary, warning) {
  const c = canvas(183, paper);
  healthPanel(c, summary, warning, 0);
  return c.image();
}

function healthPanel(c, summary, warning, top) {
  const text = (value, x, y, ...style) => c.text(value, x, top + y, ...style);
  const rect = (x, y, ...style) => c.rect(x, top + y, ...style);
  const { days, average, count, calories, sleepMinutes, restingHR, sleepDebtMinutes, sleepNights } = summary;
  if (top) rect(0, 0, 390, 183, paper);
  c.shape(orange, [[26, 15], [31, 21], [32, 19], [34, 24], [32, 29], [28, 31],
    [30, 27], [27, 23], [25, 28], [26, 31], [21, 28], [20, 24], [23, 20], [23, 24], [27, 19]]
    .map(([x, y]) => [x, top + y]));
  text("Active kcal", 39, 15, 98, 14, ink, "left", true);
  text(calories == null ? "—" : integer(calories), 18, 32, 116, 42, orange, "left", true);
  const avg = average == null ? "Run Shortcut" : `${count}-day avg  ${integer(average)}`;
  text(warning || avg, 20, 85, 116, 13.5, muted);
  const peak = Math.max(1, ...days.map((d) => d.calories ?? 0));
  days.forEach((day, i) => {
    const x = 137 + 34 * i;
    const n = day.calories;
    const height = n ? Math.max(2, 52 * n / peak) : 0;
    const color = i === 6 ? orange : muted;
    rect(x + 5, 83 - height, 22, height, i === 6 ? orange : "#91A9A1", 4);
    text(n == null ? "—" : integer(n), x, 67 - height, 32, 10.8, color, "center", true);
    text(day.label, x, 87, 32, 11.5, color, "center", i === 6);
  });
  rect(20, 110, 350, 1, "#CCDDD3");
  const debtLabel = sleepNights && sleepNights < 7 ? `Sleep debt · ${sleepNights}/7` : "7-day sleep debt";
  const metrics = [
    ["Sleep", sleepMinutes == null ? "—" : formatMinutes(sleepMinutes), "#7368B1"],
    ["Resting HR", restingHR == null ? "—" : `${integer(restingHR)} bpm`, "#C44F54"],
    [debtLabel, sleepDebtMinutes == null ? "—" : formatMinutes(sleepDebtMinutes), "#167962"],
  ];
  metrics.forEach(([name, value, color], i) => {
    const x = 15 + i * 120;
    if (i) rect(x, 123, 1, 39, "#CCDDD3");
    text(name, x, 121, 120, 13, color, "center", true);
    text(value, x, 141, 120, 18, ink, "center", true);
  });
}

function athlete({ circle, shape, rect }, scene) {
  const navy = "#102C32", coral = "#FF7449", gold = "#FFD789";
  const line = (points, width, color = navy) => shape(color, points, width);
  const rest = ["rest", "travel"].includes(scene);
  circle(310, 70, 52, rest ? "#285858" : accents[scene] ?? gold);
  if (rest) {
    circle(310, 70, 36, gold);
    circle(324, 57, 33, "#285858");
    for (const [x, y] of [[323, 47], [344, 71], [266, 36], [366, 91]]) {
      rect(x - 4, y, 9, 1.5, paper);
      rect(x, y - 4, 1.5, 9, paper);
    }
    return;
  }
  for (let i = 0; i < 4; i++) rect(230 + (i % 3) * 9, 64 + 11 * i, 37, 2, teal, 1);
  if (scene === "bike") {
    for (const x of [271, 349]) {
      circle(x, 99, 24, paper);
      circle(x, 99, 21, teal);
      for (let i = 0; i < 6; i++) {
        const dx = 21 * Math.cos(i * Math.PI / 6), dy = 21 * Math.sin(i * Math.PI / 6);
        line([[x - dx, 99 - dy], [x + dx, 99 + dy]], 0.6, "#719890");
      }
    }
    line([[271, 99], [292, 71], [335, 71], [307, 99], [271, 99]], 3, paper);
    line([[349, 99], [332, 61], [345, 61], [343, 67]], 3, paper);
    line([[307, 99], [289, 59], [282, 59]], 3, paper);
    line([[291, 57], [278, 81], [299, 102], [306, 102]], 5);
    line([[291, 58], [316, 76], [306, 98], [316, 98]], 6);
    line([[289, 56], [305, 69]], 13);
    shape(coral, [[281, 56], [288, 44], [312, 29], [324, 30], [329, 40], [310, 48], [299, 61]]);
    line([[321, 36], [329, 56], [345, 60]], 4);
    line([[320, 34], [324, 44]], 10, coral);
    circle(331, 28, 7.5, navy);
    shape(paper, [[320, 26], [325, 19], [334, 17], [342, 24], [342, 27], [331, 25]]);
  } else if (scene === "swim") {
    for (const y of [40, 100]) {
      for (let i = 0; i < 20; i++) rect(242 + i * 7, y, 6, 4, i % 4 < 2 ? paper : coral, 1);
    }
    line([[264, 65], [294, 74], [306, 71]], 7);
    line([[260, 78], [286, 71], [306, 73]], 7);
    shape(navy, [[297, 67], [331, 61], [332, 82], [297, 76]]);
    line([[328, 64], [352, 59], [373, 62]], 6, paper);
    line([[328, 80], [306, 91], [299, 82]], 6, paper);
    circle(336, 71, 9, coral);
    line([[334, 63], [338, 79]], 2, paper);
    for (let i = 0; i < 14; i++) circle(238 + i * 3, 72 + Math.sin(i * 4) * 12, 1 + i % 3 * 0.5, paper);
  } else if (scene === "ski") {
    line([[244, 82], [352, 114], [362, 110]], 4, paper);
    line([[254, 75], [362, 107], [371, 102]], 4, paper);
    line([[291, 61], [322, 81], [309, 99]], 8);
    line([[295, 58], [335, 76], [320, 94]], 8);
    shape(coral, [[282, 61], [293, 44], [322, 29], [332, 42], [304, 55], [300, 69]]);
    line([[319, 38], [313, 57], [341, 65]], 6);
    line([[339, 65], [255, 50]], 2, paper);
    line([[340, 65], [253, 65]], 2, paper);
    circle(335, 31, 10, navy);
    line([[335, 29], [346, 33]], 4, paper);
  } else if (scene === "run" || scene === "race") {
    line([[301, 71], [280, 100], [256, 87]], 8);
    line([[303, 71], [333, 84], [322, 117]], 8);
    line([[293, 81], [300, 69], [315, 76]], 14);
    shape(coral, [[293, 65], [306, 35], [322, 33], [327, 42], [311, 71]]);
    line([[309, 39], [285, 43], [272, 64]], 5);
    line([[320, 41], [333, 59], [353, 46]], 5);
    circle(322, 24, 8, navy);
    line([[313, 21], [335, 24]], 4, paper);
    line([[257, 84], [249, 95]], 6, paper);
    line([[319, 117], [333, 120]], 6, paper);
    if (scene === "race") {
      for (let i = 0; i < 26; i++) {
        const y = 62 + 8 * Math.sin(i * Math.PI / 25);
        rect(245 + 5 * i, y, 5, 5, i % 2 ? paper : navy);
        rect(245 + 5 * i, y + 5, 5, 5, i % 2 ? navy : paper);
      }
    }
  } else {
    rect(247, 67, 126, 7, navy, 3);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) rect(304 + side * (23 + i * 14), 38 + i * 7, 12, 65 - i * 14, navy, 4);
    }
  }
}

function harbourArt(c, summary, style) {
  const { rect, circle, text, shape } = c;
  if (style === "bib") {
    rect(251, 17, 116, 109, paper, 9);
    rect(251, 37, 116, 19, "#FF844E");
    text("VICTORIA 70.3", 256, 39, 106, 11, teal, "center", true);
    text(summary.daysLeft ? String(summary.daysLeft) : "GO", 256, 54, 106, 39, teal, "center", true);
    text(!summary.daysLeft ? "RACE DAY" : summary.daysLeft === 1 ? "DAY LEFT" : "DAYS LEFT",
      256, 103, 106, 11, teal, "center", true);
    for (const x of [261, 357]) circle(x, 27, 3, teal);
    for (let i = 0; i < 14; i++) rect(274 + 5 * i, 22 + i % 2 * 5, 5, 5, teal);
  } else if (style === "rings") {
    summary.rows.forEach(({ sport, target, actual }, i) => {
      const r = 54 - 11 * i;
      const point = (t) => [309 + r * Math.sin(t * Math.PI * 2), 71 - r * Math.cos(t * Math.PI * 2)];
      circle(309, 71, r + 4, "#315951");
      circle(309, 71, r - 4, teal);
      if (!target || !actual) return;
      const fraction = Math.min(1, actual / target);
      const steps = Math.ceil(64 * fraction);
      shape(accents[sport], Array.from({ length: steps + 1 }, (_, j) => point(fraction * j / steps)), 8);
      for (const end of [0, fraction]) circle(...point(end), 4, accents[sport]);
    });
    if (sportLabels[summary.scene]) sportIcon(c, summary.scene, 300, 62, paper);
    else text("70.3", 293, 63, 32, 12, paper, "center", true);
  } else {
    athlete(c, summary.scene);
  }
}

function missingPlan(c, warning, dark) {
  c.text(warning || "No scheduled block", 20, 180, 350, 25, dark ? paper : ink, "center", true);
  c.text("Check the training calendar", 20, 226, 350, 16, dark ? soft : muted, "center");
}

export function drawHarbour(summary, warning, health, healthWarning, style) {
  const c = canvas(600, teal);
  const { text, rect } = c;
  healthPanel(c, health, healthWarning, 417);
  if (!summary) {
    missingPlan(c, warning, true);
    return c.image();
  }
  const [week, phase] = summary.week.split(" · ");
  harbourArt(c, summary, style);
  text([summary.date, phase?.toUpperCase()].filter(Boolean).join("   /   "), 21, 19, 215, 12, paper, "left", true);
  text(summary.kicker, 21, 47, 200, 12, mint, "left", true);
  text(summary.title, 19, 61, 216, 36, paper, "left", true);
  const detail = summary.scene === "race" ? summary.detail.replace(/ \([^)]*\)/g, "") : summary.detail;
  text(detail, 21, 109, 218, 15, paper, "left", true);
  text(summary.status, 21, 142, 348, 15, summary.status.startsWith("✓") ? mint : paper, "left", true);
  text("Tomorrow", 21, 170, 76, 14, soft);
  text(summary.tomorrow, 100, 170, 269, 14, paper, "right");
  rect(21, 198, 348, 1, "#35615A");
  text(week, 21, 207, 113, 17, paper, "left", true);
  text(style === "bib" && summary.bricks ? summary.bricks : summary.countdown, 137, 209, 232, 15, mint, "right", true);
  summary.rows.forEach((row, i) => {
    const { sport, actual, target } = row;
    const y = 239 + 37 * i;
    sportIcon(c, sport, 22, y, accents[sport]);
    text(sportLabels[sport], 50, y, 72, 14, paper, "left", true);
    const goal = target ? formatVolume(sport, target) : "no goal";
    text(`${formatVolume(sport, actual)} / ${goal}`, 125, y, 244, 14, paper, "right");
    volumeBar(c, row, 22, y + 21, 346, accents[sport]);
  });
  text(summary.progress, 21, 389, 195, 12.5, soft);
  text(warning || "Tick = plan by tonight", 220, 389, 149, 12.5, warning ? "#FFDA91" : soft, "right");
  return c.image();
}

const chipColors = {
  swim: ["#BEE5F3", "#185577"], bike: ["#BFE4C1", "#195837"],
  run: ["#FFD8B8", "#82391F"], strength: ["#E4D8EF", "#5A3B75"],
};

function boardCell(c, cell, x, y, width, height) {
  const { sport, value, done } = cell;
  const [bg, fg] = chipColors[sport] ?? ["#E5E9DF", muted];
  c.rect(x, y, width, height, bg, height > 24 ? 10 : 6);
  const center = y + height / 2;
  const size = height > 24 ? 14 : 12;
  if (chipColors[sport]) sportIcon(c, sport, x + 8, center - 9, fg, bg);
  const inset = chipColors[sport] ? 32 : 8;
  c.text(value, x + inset, center - size * 0.6, width - inset - (done ? 28 : 8), size, fg,
    chipColors[sport] ? "left" : "center", true);
  if (done) {
    const cx = x + width - 15;
    c.circle(cx, center, 8, fg);
    c.shape(paper, [[cx - 4, center], [cx - 1, center + 3], [cx + 4, center - 3]], 1.8);
  }
}

export function drawWeekboard(summary, warning) {
  const c = canvas(600, paper);
  const { text, rect } = c;
  if (!summary) {
    missingPlan(c, warning, false);
    return c.image();
  }
  const green = "#116E59";
  text(summary.range.toUpperCase(), 21, 23, 166, 13, muted, "left", true);
  text(summary.phase.toUpperCase(), 190, 23, 179, 13, green, "right", true);
  text(summary.week, 19, 54, 209, 39, ink, "left", true);
  text(summary.duration, 233, 58, 136, 22, green, "right", true);
  text(summary.caption, 233, 88, 136, 13, muted, "right");
  text("SESSION 1", 91, 127, 130, 12, muted, "left", true);
  text("SESSION 2", 237, 127, 130, 12, muted, "left", true);
  summary.days.forEach(({ weekday, date, today, cells }, i) => {
    const y = 177 + 49 * i;
    if (today) rect(10, y - 24, 370, 48, ink, 14);
    text(weekday, 17, y - 8, 29, 12, today ? paper : muted, "center", true);
    text(String(Number(date.slice(-2))), 47, y - 12, 29, 19, today ? paper : ink, "center", true);
    const compact = cells.length > 2;
    cells.slice(0, 4).forEach((cell, j) => {
      const item = j === 3 && cells.length > 4 ? { value: `+ ${cells.length - 3} more` } : cell;
      boardCell(c, item, 84 + j % 2 * 146, y + (compact ? (j < 2 ? -21 : 1) : -19),
        cells.length === 1 ? 286 : 140, compact ? 20 : 38);
    });
  });
  rect(21, 511, 348, 1, "#CCDDD3");
  const { complete, due } = summary;
  const progress = !due ? "No targets due yet"
    : complete == null ? `${due} due · awaiting sync` : `${complete} of ${due} completed`;
  text(progress, 21, 532, 173, 15, ink, "left", true);
  text(warning || summary.next, 198, 532, 171, 15, warning ? "#A44320" : green, "right", true);
  rect(21, 565, 348, 8, "#D9E4DD", 4);
  if (complete) rect(21, 565, 348 * complete / due, 8, green, 4);
  return c.image();
}
