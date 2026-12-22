// Sends the coach's daily brief (coach/log/<date>.md) to Abid's phone.
// Usage: node scripts/send-brief.mjs [YYYY-MM-DD] [--dry-run] [--full] [--sms]
//                                    [--provider twilio|ntfy|pushover|telegram] [--max N]
//
// Provider and credentials come from environment variables or the git-ignored
// coach/notify.local.json (env wins). Never commit tokens or phone numbers.
// Short mode (default) condenses the brief to ~600 chars; --full sends the whole
// brief as plain text, split into several messages if the channel needs it.
// Exit codes: 0 sent / dry run, 1 provider rejected the send, 2 setup or input error.

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createCipheriv, createHmac, randomBytes } from "node:crypto";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(ROOT, "coach", "notify.local.json");
const PROVIDERS = ["pushover", "ntfy", "telegram", "twilio"];
// Per-message limits, kept a little under each API's hard cap.
const LIMITS = { pushover: 1000, ntfy: 3900, telegram: 4000, twilio: 1500, none: 4000 };

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const opt = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

if (has("--help") || has("-h")) {
  console.log(
    "Usage: node scripts/send-brief.mjs [YYYY-MM-DD] [--dry-run] [--full] [--sms] [--provider P] [--max N]\n" +
      `Providers: ${PROVIDERS.join(", ")} (COACH_NOTIFY env or "provider" in coach/notify.local.json).`,
  );
  process.exit(0);
}

const localKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const date = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) ?? localKey(new Date());
const dryRun = has("--dry-run");

function fail(msg, code = 2) {
  console.error(`send-brief: ${msg}`);
  process.exit(code);
}

// ---------- config ----------

let fileCfg = {};
if (existsSync(CONFIG_PATH)) {
  try {
    fileCfg = JSON.parse(await readFile(CONFIG_PATH, "utf8"));
  } catch (e) {
    fail(`could not parse ${path.relative(ROOT, CONFIG_PATH)}: ${e.message}`);
  }
}
const env = (name) => process.env[name]?.trim() || undefined;
const cfg = {
  provider: (opt("--provider") ?? env("COACH_NOTIFY") ?? fileCfg.provider)?.toLowerCase(),
  mode: has("--full") ? "full" : (env("COACH_NOTIFY_MODE") ?? fileCfg.mode ?? "short"),
  max: Number(opt("--max") ?? env("COACH_NOTIFY_MAX") ?? fileCfg.maxChars ?? 600),
  pushover: {
    token: env("PUSHOVER_TOKEN") ?? fileCfg.pushover?.token,
    user: env("PUSHOVER_USER") ?? fileCfg.pushover?.user,
    e2eeKey: env("PUSHOVER_E2EE_KEY") ?? fileCfg.pushover?.e2eeKey,
  },
  ntfy: {
    server: (env("NTFY_SERVER") ?? fileCfg.ntfy?.server ?? "https://ntfy.sh").replace(/\/+$/, ""),
    topic: env("NTFY_TOPIC") ?? fileCfg.ntfy?.topic,
    token: env("NTFY_TOKEN") ?? fileCfg.ntfy?.token,
  },
  telegram: {
    botToken: env("TELEGRAM_BOT_TOKEN") ?? fileCfg.telegram?.botToken,
    chatId: env("TELEGRAM_CHAT_ID") ?? fileCfg.telegram?.chatId,
  },
  twilio: {
    accountSid: env("TWILIO_ACCOUNT_SID") ?? fileCfg.twilio?.accountSid,
    authToken: env("TWILIO_AUTH_TOKEN") ?? fileCfg.twilio?.authToken,
    from: env("TWILIO_FROM") ?? fileCfg.twilio?.from,
    messagingServiceSid: env("TWILIO_MESSAGING_SERVICE_SID") ?? fileCfg.twilio?.messagingServiceSid,
    to: env("COACH_SMS_TO") ?? fileCfg.twilio?.to,
  },
};

const SETUP = {
  pushover: `Pushover (push, optional end-to-end encryption):
  1. Install Pushover on the phone, create an account, copy the User Key from pushover.net.
  2. pushover.net/apps/build: create an app "Coach", copy its API token.
  3. Optional e2ee: generate a key with
       node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     and paste the same 64-char hex key into the Pushover app's encryption setting.
  4. Put { "provider": "pushover", "pushover": { "token": "...", "user": "...", "e2eeKey": "..." } }
     in coach/notify.local.json, or set PUSHOVER_TOKEN / PUSHOVER_USER / PUSHOVER_E2EE_KEY.`,
  ntfy: `ntfy (free push, no account):
  1. Install the ntfy app and subscribe to a long random topic, e.g. the output of
       node -e "console.log('coach-' + require('crypto').randomBytes(12).toString('hex'))"
     The topic name is the password: anyone who knows it can read the messages.
  2. Put { "provider": "ntfy", "ntfy": { "topic": "coach-..." } } in coach/notify.local.json,
     or set NTFY_TOPIC (plus NTFY_SERVER / NTFY_TOKEN for a self-hosted or reserved topic).`,
  telegram: `Telegram bot:
  1. In Telegram, message @BotFather: /newbot, copy the bot token.
  2. Send any message to the new bot, then open
       https://api.telegram.org/bot<TOKEN>/getUpdates  and copy "chat":{"id": ...}.
  3. Put { "provider": "telegram", "telegram": { "botToken": "...", "chatId": "..." } }
     in coach/notify.local.json, or set TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID.`,
  twilio: `Twilio SMS (real text message):
  1. Upgrade a Twilio account, buy a number, and finish US A2P 10DLC Sole Proprietor
     registration (texts to US phones are blocked until the campaign is approved).
  2. Put { "provider": "twilio", "twilio": { "accountSid": "AC...", "authToken": "...",
     "from": "+1...", "to": "+1..." } } in coach/notify.local.json, or set
     TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM (or TWILIO_MESSAGING_SERVICE_SID) / COACH_SMS_TO.`,
};

function missingCreds(p) {
  const c = cfg[p];
  const need = {
    pushover: { token: c?.token, user: c?.user },
    ntfy: { topic: c?.topic },
    telegram: { botToken: c?.botToken, chatId: c?.chatId },
    twilio: { accountSid: c?.accountSid, authToken: c?.authToken, "from or messagingServiceSid": c?.from ?? c?.messagingServiceSid, to: c?.to },
  }[p];
  return Object.entries(need).filter(([, v]) => !v).map(([k]) => k);
}

// ---------- markdown → text ----------

const inline = (s) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[\s(])[*_]([^*_\s][^*_]*?)[*_](?=[\s).,:;!?]|$)/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^>\s?/, "")
    .replace(/\s+/g, " ")
    .trim();

const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c));
const isSep = (line) => /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-");
const clip = (s, n) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:·—–-]+$/, "")}…`;
};
const dropParens = (s) => s.replace(/\s*\([^)]*\)/g, "").replace(/\s+([,.])/g, "$1");

function sections(md) {
  const out = [{ level: 0, heading: "", lines: [] }];
  for (const line of md.split(/\r?\n/)) {
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) out.push({ level: m[1].length, heading: inline(m[2]), lines: [] });
    else out.at(-1).lines.push(line);
  }
  return out;
}

// Top-level bullets of a section (sub-bullets ignored).
const bullets = (sec) => (sec?.lines ?? []).filter((l) => /^[-*]\s+/.test(l)).map((l) => l.replace(/^[-*]\s+/, ""));

function readiness(secs) {
  for (const sec of secs) {
    const i = sec.lines.findIndex((l) => /^\s*\*\*Readiness:?\*\*:?/.test(l));
    if (i < 0) continue;
    const parts = [inline(sec.lines[i].replace(/^\s*\*\*Readiness:?\*\*:?/, ""))];
    for (let j = i + 1; j < sec.lines.length && /^\s*[-*]\s+/.test(sec.lines[j]); j++) {
      parts.push(inline(sec.lines[j].replace(/^\s*[-*]\s+/, "")));
    }
    let text = parts.filter(Boolean).join(" · ").replace(/^(\S+) · /u, "$1 ");
    if (text.length > 140) text = dropParens(text);
    return text;
  }
  return undefined;
}

function todayVerdicts(secs) {
  const withTable = secs.filter((s) => s.lines.some((l) => /\|\s*Verdict\s*\|/i.test(l)));
  const sec = withTable.find((s) => /^today/i.test(s.heading)) ?? withTable[0];
  if (!sec) return undefined;
  const start = sec.lines.findIndex((l) => /\|\s*Verdict\s*\|/i.test(l));
  const rows = [];
  for (let j = start + 1; j < sec.lines.length && sec.lines[j].trim().startsWith("|"); j++) {
    if (isSep(sec.lines[j])) continue;
    const c = cells(sec.lines[j]);
    const planned = clip(c[0].split(/\s+[(—·]|\(/)[0], 30);
    rows.push(`${planned} ${clip(c.at(-1), 34)}`);
  }
  return rows.length ? { sec, label: sec.heading.split(/[,:]/)[0].trim(), text: rows.join(" · ") } : undefined;
}

function nextCall(secs, skip) {
  const pick = (re) => secs.find((s) => s !== skip && re.test(s.heading) && bullets(s).length);
  const sec = pick(/^tomorrow/i) ?? pick(/^rest of today/i) ?? pick(/^today/i) ?? pick(/^next few days/i);
  if (!sec) return undefined;
  const label = /^tomorrow/i.test(sec.heading)
    ? sec.heading.replace(/\s*[:—–-]\s*/, " ").replace(/\s+/g, " ")
    : sec.heading.split(/[,:]/)[0].trim();
  const items = bullets(sec).map((b) => {
    const t = inline(b).replace(/^Planned:\s*/i, "Plan: ").replace(/^Coach call:\s*/i, "Call: ");
    return { text: clip(t, 140), key: /^(Plan|Call):/.test(t) };
  });
  return { label, items };
}

function flags(secs) {
  const sec = secs.find((s) => /^flags/i.test(s.heading));
  return bullets(sec).map((b) => {
    const bold = /^(\S+\s+)?\*\*(.+?)\*\*/u.exec(b);
    // A short bold lead-in ("**Sleep:** better, ...") needs the sentence after it.
    const t = bold && bold[2].length >= 25 ? `${bold[1] ?? ""}${bold[2]}` : inline(b).split(/(?<=\.)\s/)[0];
    return clip(inline(t).replace(/[:.]$/, ""), 90);
  });
}

function condense(md, max) {
  const secs = sections(md);
  const title = secs.find((s) => s.level && s.level <= 2)?.heading ?? `Coach ${date}`;
  const lines = [{ text: dropParens(title).replace(/\s*[,:]\s*$/, ""), pri: 0 }];
  const r = readiness(secs);
  if (r) lines.push({ text: `Readiness: ${r}`, pri: 1 });
  const tv = todayVerdicts(secs);
  if (tv) lines.push({ text: `${tv.label}: ${tv.text}`, pri: 3.5 });
  const nc = nextCall(secs, tv?.sec);
  if (nc) {
    lines.push({ text: `${nc.label}:`, pri: 1 });
    nc.items.forEach((it, i) => lines.push({ text: `- ${it.text}`, pri: it.key ? 1 : 3 + i * 0.01 }));
  }
  const fl = flags(secs).slice(0, 3);
  if (fl.length) {
    lines.push({ text: "Flags:", pri: 2, header: true });
    fl.forEach((f, i) => lines.push({ text: `- ${f}`, pri: i === 0 ? 2 : 4 + i * 0.01 }));
  }
  const total = () => lines.reduce((n, l) => n + l.text.length + 1, -1);
  while (total() > max) {
    const worst = lines.reduce((w, l, i) => (l.pri > lines[w].pri && !l.header ? i : w), 0);
    if (lines[worst].pri <= 2) break;
    lines.splice(worst, 1);
  }
  // Still too long: shorten the longest must-keep lines instead of cutting off the end.
  while (total() > max) {
    const longest = lines.slice(1).reduce((a, l) => (l.text.length > a.text.length ? l : a), { text: "" });
    if (longest.text.length <= 50) break;
    longest.text = clip(longest.text, Math.max(50, longest.text.length - (total() - max)));
  }
  if (lines.at(-1).header) lines.pop();
  const text = lines.map((l) => l.text).join("\n");
  return text.length > max ? clip(text, max) : text;
}

function toPlain(md) {
  const out = [];
  for (const raw of md.split(/\r?\n/)) {
    const h = /^(#{1,6})\s+(.*)$/.exec(raw);
    if (h) {
      out.push("", h[1].length <= 2 ? inline(h[2]) : `— ${inline(h[2])} —`);
    } else if (raw.trim().startsWith("|")) {
      if (!isSep(raw)) out.push(`• ${cells(raw).join(" | ")}`);
    } else if (/^\s*[-*]\s+/.test(raw)) {
      const depth = Math.floor(raw.match(/^\s*/)[0].length / 2);
      out.push(`${"  ".repeat(depth)}${depth ? "◦" : "•"} ${inline(raw.replace(/^\s*[-*]\s+/, ""))}`);
    } else {
      out.push(inline(raw));
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function split(text, limit) {
  if (text.length <= limit) return [text];
  const chunks = [];
  let cur = "";
  for (const para of text.split(/\n(?=\n|— )/)) {
    const pieces = para.length > limit ? para.match(new RegExp(`[\\s\\S]{1,${limit}}`, "g")) : [para];
    for (const p of pieces) {
      if (cur && cur.length + p.length + 1 > limit) {
        chunks.push(cur.trim());
        cur = "";
      }
      cur += (cur ? "\n" : "") + p;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.length > 1 ? chunks.map((c, i) => `(${i + 1}/${chunks.length}) ${c}`) : chunks;
}

// ---------- SMS (GSM-7) ----------

const GSM = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXT = "^{}\\[~]|€";
const SMS_MAP = [
  [/\uFE0F/g, ""],
  [/🟢/gu, "GREEN"], [/🟡/gu, "YELLOW"], [/🔴/gu, "RED"],
  [/✅/gu, "OK"], [/❌/gu, "MISS"], [/⚠/gu, "!"], [/✏/gu, "CHANGE:"], [/⏳/gu, "(pending)"], [/❓/gu, "?"],
  [/🏊/gu, "Swim:"], [/🚴/gu, "Bike:"], [/🏃/gu, "Run:"], [/❤/gu, "HR:"], [/😴/gu, "Sleep:"], [/🦵/gu, "Shins:"],
  [/ · /g, "; "], [/[·•◦]/g, "-"], [/[–—]/g, "-"], [/×/g, "x"], [/≤/g, "<="], [/≥/g, ">="], [/→/g, "->"],
  [/[‘’]/g, "'"], [/[“”]/g, '"'], [/…/g, "..."], [/°/g, " deg"], [/\u00A0/g, " "],
];

function toSms(text) {
  const [first, ...rest] = text.split("\n");
  let s = [first.replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").trim(), ...rest].join("\n");
  for (const [re, to] of SMS_MAP) s = s.replace(re, to);
  s = [...s].filter((ch) => GSM.includes(ch) || GSM_EXT.includes(ch)).join("");
  return s.replace(/[ \t]+/g, " ").replace(/ +\n/g, "\n").replace(/:\s*:/g, ":").replace(/\b(\w+): \1:/gi, "$1:").trim();
}

function segments(text) {
  const gsm = [...text].every((ch) => GSM.includes(ch) || GSM_EXT.includes(ch));
  if (gsm) {
    const n = [...text].reduce((t, ch) => t + (GSM_EXT.includes(ch) ? 2 : 1), 0);
    return { encoding: "GSM-7", count: n <= 160 ? 1 : Math.ceil(n / 153) };
  }
  return { encoding: "UCS-2", count: text.length <= 70 ? 1 : Math.ceil(text.length / 67) };
}

// ---------- providers ----------

async function post(url, init, label) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, method: "POST", signal: AbortSignal.timeout(20000) });
      const body = await res.text();
      if (res.ok) return body;
      if (res.status < 500 || attempt === 2) throw new Error(`${label} HTTP ${res.status}: ${body.slice(0, 300)}`);
    } catch (e) {
      if (e.message.startsWith(label) || attempt === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
}

function pushoverEncrypt(text, hexKey) {
  const key = Buffer.from(hexKey, "hex");
  if (key.length !== 32) fail("pushover e2eeKey must be a 64-character hex string.");
  const iv = randomBytes(16);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  const ct = Buffer.concat([cipher.update(gzipSync(Buffer.from(text, "utf8"))), cipher.final()]);
  const mac = createHmac("sha256", key).update(Buffer.concat([iv, ct])).digest();
  return Buffer.concat([iv, ct, mac]).toString("base64");
}

const send = {
  async pushover(title, msg) {
    const c = cfg.pushover;
    const enc = (s) => (c.e2eeKey ? pushoverEncrypt(s, c.e2eeKey) : s);
    const form = new URLSearchParams({ token: c.token, user: c.user, title: enc(title), message: enc(msg) });
    if (c.e2eeKey) form.set("encrypted", "1");
    await post("https://api.pushover.net/1/messages.json", { body: form }, "Pushover");
  },
  async ntfy(title, msg) {
    const c = cfg.ntfy;
    const headers = { "Content-Type": "application/json" };
    if (c.token) headers.Authorization = `Bearer ${c.token}`;
    const body = JSON.stringify({ topic: c.topic, title, message: msg, tags: ["swimmer"] });
    await post(c.server, { headers, body }, "ntfy");
  },
  async telegram(title, msg) {
    const c = cfg.telegram;
    const body = JSON.stringify({ chat_id: c.chatId, text: title ? `${title}\n${msg}` : msg, disable_web_page_preview: true });
    await post(`https://api.telegram.org/bot${c.botToken}/sendMessage`, { headers: { "Content-Type": "application/json" }, body }, "Telegram");
  },
  async twilio(_title, msg) {
    const c = cfg.twilio;
    const form = new URLSearchParams({ To: c.to, Body: msg });
    if (c.messagingServiceSid) form.set("MessagingServiceSid", c.messagingServiceSid);
    else form.set("From", c.from);
    const auth = Buffer.from(`${c.accountSid}:${c.authToken}`).toString("base64");
    await post(
      `https://api.twilio.com/2010-04-01/Accounts/${c.accountSid}/Messages.json`,
      { headers: { Authorization: `Basic ${auth}` }, body: form },
      "Twilio",
    );
  },
};

// ---------- main ----------

const provider = cfg.provider;
if (provider && !PROVIDERS.includes(provider)) fail(`unknown provider "${provider}". Use one of: ${PROVIDERS.join(", ")}.`);

const logPath = path.join(ROOT, "coach", "log", `${date}.md`);
if (!existsSync(logPath)) fail(`no brief for ${date} (${path.relative(ROOT, logPath)} not found). Run /coach first.`);
const md = await readFile(logPath, "utf8");

const sms = provider === "twilio" || has("--sms");
let text = cfg.mode === "full" ? toPlain(md) : condense(md, cfg.max);
if (sms) text = toSms(text);

// Push channels show the first line as the notification title.
const [titleLine, ...bodyLines] = text.split("\n");
const usesTitle = ["pushover", "ntfy"].includes(provider);
const title = usesTitle ? titleLine : "";
const body = usesTitle ? bodyLines.join("\n").trim() : text;
const parts = split(body, LIMITS[provider ?? "none"]);

if (dryRun) {
  const via = provider ?? "(no provider configured)";
  console.log(`--- dry run: ${cfg.mode} brief for ${date} via ${via}, not sent ---`);
  if (title) console.log(`[title] ${title}`);
  parts.forEach((p, i) => console.log(`${parts.length > 1 && i ? "\n" : ""}${p}`));
  const total = parts.reduce((n, p) => n + p.length, 0) + title.length;
  const seg = sms ? `, ${parts.map((p) => segments(p)).map((s) => `${s.count} ${s.encoding} segment(s)`).join(" + ")}` : "";
  console.log(`--- ${total} chars, ${parts.length} message(s)${seg} ---`);
  if (provider && missingCreds(provider).length) {
    console.log(`note: ${provider} is missing ${missingCreds(provider).join(", ")}; a real send would fail.`);
  }
  process.exit(0);
}

if (!provider) {
  fail(`no provider set. Pick one and set COACH_NOTIFY or "provider" in coach/notify.local.json.\n\n${Object.values(SETUP).join("\n\n")}`);
}
const missing = missingCreds(provider);
if (missing.length) fail(`${provider} is missing ${missing.join(", ")}.\n\n${SETUP[provider]}`);

try {
  for (const p of parts) await send[provider](title, p);
  const extra = provider === "pushover" && cfg.pushover.e2eeKey ? ", end-to-end encrypted" : "";
  console.log(`Sent ${cfg.mode} brief for ${date} via ${provider} (${parts.length} message(s), ${text.length} chars${extra}).`);
} catch (e) {
  fail(`send via ${provider} failed: ${e.message}`, 1);
}
