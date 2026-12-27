import { formatMinutes, formatVolume, integer } from "./model.js";

const teal = "#103732";
const mint = "#80E2BF";
const soft = "#BCDBD2";
const ink = "#133C33";
const muted = "#48645B";
const orange = "#D9531E";
const paper = "#F7FAF1";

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

function sportIcon({ shape, circle, rect }, sport, x, y) {
  const line = (points) => shape(mint, points.map(([dx, dy]) => [x + dx, y + dy]), 1.7);
  if (sport === "swim") {
    circle(x + 13, y + 5, 2, mint);
    line([[3, 9], [8, 5], [4, 3], [9, 1]]);
    for (const h of [11, 15]) line([[0, h], [3, h + 1], [6, h - 1], [10, h + 1], [14, h - 1], [18, h]]);
  } else if (sport === "bike") {
    for (const dx of [3, 15]) {
      circle(x + dx, y + 12, 3.7, mint);
      circle(x + dx, y + 12, 2.3, teal);
    }
    line([[3, 12], [7, 6], [13, 6], [9, 12], [3, 12]]);
    line([[15, 12], [12, 2], [15, 2]]);
    line([[9, 12], [6, 4], [4, 4]]);
  } else if (sport === "run") {
    circle(x + 12, y + 2, 2, mint);
    line([[3, 8], [6, 5], [10, 6], [13, 9], [17, 8]]);
    line([[10, 6], [7, 11], [12, 13], [11, 18]]);
    line([[7, 11], [4, 15], [0, 15]]);
  } else {
    rect(x, y + 8, 18, 2, mint);
    for (const dx of [2, 13]) rect(x + dx, y + 4, 3, 10, mint, 1);
  }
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
  const labels = { swim: "Swim", bike: "Bike", run: "Run", strength: "Lift" };
  summary.rows.forEach(({ sport, actual, target, planned }, i) => {
    const y = 239 + i * 26;
    sportIcon(c, sport, 20, y);
    text(labels[sport], 46, y, 44, 14.5, paper, "left", true);
    rect(97, y + 5, 126, 8, "#35615A", 4);
    if (target > 0) {
      if (actual != null) rect(97, y + 5, 126 * Math.min(1, actual / target), 8, mint, 4);
      const marker = 97 + 126 * planned / target;
      rect(marker - 2.5, y + 1, 5, 16, teal, 2);
      rect(marker - 1.25, y + 1, 2.5, 16, paper, 1);
    }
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
  const { text, rect } = c;
  const { days, average, count, calories, sleepMinutes, restingHR, sleepDebtMinutes, sleepNights } = summary;
  c.shape(orange, [[26, 15], [31, 21], [32, 19], [34, 24], [32, 29], [28, 31],
    [30, 27], [27, 23], [25, 28], [26, 31], [21, 28], [20, 24], [23, 20], [23, 24], [27, 19]]);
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
  return c.image();
}
