// rails/core.mjs: the playbook's rails. one file of logic shared by the claude, codex and pi adapters.
// state lives in <project>/.hack/state.json. only this file writes it, and only the human's literal
// replies open gates. every hook is a no-op in folders without .hack/ (unless the human starts an event).
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, relative, resolve, isAbsolute } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const VERSION = (() => { try { return readFileSync(join(HERE, "VERSION"), "utf8").trim(); } catch { return "dev"; } })();
const CARDS = join(HERE, "cards");
const SEALS = join(process.env.HACKGATE_STATE || join(homedir(), ".hackgate-state"), "seals");

export const PHASES = ["triage", "idea", "plan", "build", "freeze", "submitted"];
const GATE_OF = { triage: "enter", idea: "idea", plan: "plan", freeze: "submit" };
const NEXT = { enter: "idea", idea: "plan", plan: "build", submit: "submitted" };

// ---------- finding and saving state ----------
export function findRoot(cwd) {
  let d = resolve(cwd || process.cwd());
  for (;;) {
    if (existsSync(join(d, ".hack", "state.json"))) return d;
    const up = dirname(d); if (up === d) break; d = up;
  }
  try { // T3 worktrees: share the main checkout's state
    const common = execFileSync("git", ["-C", cwd, "rev-parse", "--path-format=absolute", "--git-common-dir"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const main = dirname(common);
    if (existsSync(join(main, ".hack", "state.json"))) return main;
  } catch {}
  return null;
}

const sealPath = (root) => join(SEALS, createHash("sha1").update(root).digest("hex") + ".sha");
const sha = (s) => createHash("sha256").update(s).digest("hex");

export function load(root) {
  const raw = readFileSync(join(root, ".hack", "state.json"), "utf8");
  const st = JSON.parse(raw);
  let tampered = false;
  try { tampered = readFileSync(sealPath(root), "utf8").trim() !== sha(raw); } catch { tampered = false; }
  return { st, tampered };
}

export function save(root, st, why) {
  mkdirSync(join(root, ".hack"), { recursive: true });
  const raw = JSON.stringify(st, null, 2) + "\n";
  writeFileSync(join(root, ".hack", "state.json"), raw);
  mkdirSync(SEALS, { recursive: true });
  writeFileSync(sealPath(root), sha(raw));
  try { const f = join(SEALS, "..", "active.json"); const a = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
    a[root] = { title: st.event.title || st.event.url, phase: st.phase, deadline: st.deadline, updated: new Date().toISOString() };
    writeFileSync(f, JSON.stringify(a, null, 2)); } catch {}
  log(root, { ev: "state", why, phase: st.phase, gate: st.gate?.name || null });
}

export function log(root, o) {
  try { mkdirSync(join(root, ".hack"), { recursive: true }); appendFileSync(join(root, ".hack", "log.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...o }) + "\n"); } catch {}
}

export function create(root, url, title) {
  const now = new Date().toISOString();
  const st = { v: 1, rails: VERSION, event: { url, title: title || null }, phase: "triage", created: now,
    opens: null, deadline: null, buildStart: null, gate: null, idea: null, decisions: [], rules: [], waivers: [], history: [{ at: now, phase: "triage" }] };
  try { st.allowedDirty = shellViolations(root, st); } catch {}
  save(root, st, "created by the human: " + url);
  try { const gi = join(root, ".gitignore"); const cur = existsSync(gi) ? readFileSync(gi, "utf8") : ""; if (!/^\.hack\/log\.jsonl$/m.test(cur)) appendFileSync(gi, (cur && !cur.endsWith("\n") ? "\n" : "") + ".hack/log.jsonl\n"); } catch {}
  return st;
}

// ---------- the clock ----------
export function clock(st, now = Date.now()) {
  if (!st.deadline) return null;
  const end = Date.parse(st.deadline);
  const start = Date.parse(st.opens || st.created);
  const pct = Math.max(0, Math.min(100, Math.round(((now - start) / (end - start)) * 100)));
  const left = end - now;
  return { pct, leftMs: left, left: fmtDur(left), deadline: st.deadline };
}
const fmtDur = (ms) => { if (ms <= 0) return "past the deadline"; const h = Math.floor(ms / 3.6e6), d = Math.floor(h / 24); return d ? `${d}d ${h % 24}h left` : `${h}h ${Math.floor((ms % 3.6e6) / 6e4)}m left`; };

// freeze starts on its own at 75% of the window
export function autoAdvance(root, st) {
  const c = clock(st);
  if (st.phase === "build" && c && c.pct >= 75 && !st.unfrozenUntil) {
    st.phase = "freeze"; st.history.push({ at: new Date().toISOString(), phase: "freeze", why: "75% mark" });
    save(root, st, "auto freeze at 75%"); return true;
  }
  if (st.unfrozenUntil && Date.now() > Date.parse(st.unfrozenUntil) && st.phase === "build") {
    delete st.unfrozenUntil; st.phase = "freeze"; st.history.push({ at: new Date().toISOString(), phase: "freeze", why: "unfreeze window ended" });
    save(root, st, "unfreeze window ended"); return true;
  }
  return false;
}

// ---------- what each phase may edit ----------
const ALWAYS = [/^docs\/(?!PLAN\.md$)/, /^\.gitignore$/, /^\.hack\/proposal/, /^notes\//, /^research\//, /^problems\.md$/];
const BY_PHASE = {
  triage: [/^spike\//],
  idea: [/^spike\//],
  plan: [/^spike\//, /^docs\/PLAN\.md$/, /^checks\//, /^scripts\//],
  build: [/.*/],
  freeze: [/^README/i, /^film\//, /^video\//, /^media\//, /^demo\//, /^public\/(og|press|media)/, /^\.github\//],
  submitted: [/^docs\/postmortem/],
};
const UI_FILE = /\.(html?|css|scss|jsx|tsx|vue|svelte|astro)$/i;
const NEVER = [/^\.hack\/state\.json$/, /^\.hack\/log\.jsonl$/];
const LOCKED_IN_BUILD = [/^docs\/PLAN\.md$/, /^checks\//];

export function canWrite(root, st, absOrRel, cwd) {
  const abs = isAbsolute(absOrRel) ? absOrRel : resolve(cwd || root, absOrRel);
  const rel = relative(root, abs).split("\\").join("/");
  if (rel.startsWith("..") || isAbsolute(rel)) return { ok: true, rel }; // outside the project: not ours
  if (NEVER.some((r) => r.test(rel))) return { ok: false, rel, why: `${rel} belongs to the rails; only the human's replies change it.` };
  if ((st.phase === "build" || st.phase === "freeze") && LOCKED_IN_BUILD.some((r) => r.test(rel)))
    return { ok: false, rel, why: `${rel} was approved at the plan gate. to change it, ask the human to reply "replan <why>".` };
  if (/^(film|video)\//.test(rel) && !st.filmApproved)
    return { ok: false, rel, why: `the film waits for the human's storyboard. write the storyboard in docs/FILM.md (scenes, voice, music, length vs the rules), then propose: hack.mjs gate film "<storyboard in one line>"` };
  if (/^spike\//.test(rel) && UI_FILE.test(rel) && ["triage", "idea", "plan"].includes(st.phase))
    return { ok: false, rel, why: `spike/ is for testing the sponsor call (scripts, requests, receipts), not for building the app's screens. ui waits for the plan gate.` };
  if (ALWAYS.some((r) => r.test(rel)) || (BY_PHASE[st.phase] || []).some((r) => r.test(rel))) return { ok: true, rel };
  const hint = { triage: "triage writes docs/BRIEF.md and spike/ only", idea: "the idea isn't approved yet: write ideas in docs/ and test the sponsor in spike/", plan: "the plan isn't approved yet: draft docs/PLAN.md and checks/", freeze: `the build is frozen (75% mark): only README, docs/, film/ and media change now. app fixes need the human's "unfreeze <why>"`, submitted: "the entry is submitted" }[st.phase];
  return { ok: false, rel, why: `phase is ${st.phase.toUpperCase()}: ${hint}.` };
}

export function patchPaths(patch) {
  return [...String(patch || "").matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm), ...String(patch || "").matchAll(/^\*\*\* Move to: (.+)$/gm)].map((m) => m[1].trim());
}

// paths a shell command obviously writes to (redirects, tee, cp/mv/touch targets). a heuristic, backed by quarantine.
export function shellTargets(command) {
  const c = String(command || ""), out = [];
  for (const m of c.matchAll(/(?:^|[^0-9&<>])>>?\s*(["']?)([^\s;&|"'<>]+)\1/g)) out.push(m[2]);
  for (const m of c.matchAll(/\btee\s+(?:-a\s+)?(["']?)([^\s;&|"']+)\1/g)) out.push(m[2]);
  for (const m of c.matchAll(/\btouch\s+([^;&|]+)/g)) out.push(...m[1].trim().split(/\s+/));
  for (const m of c.matchAll(/\b(?:cp|mv|install|rsync)\s+(?:-\S+\s+)*[^;&|]*?\s(["']?)([^\s;&|"']+)\1\s*(?=$|[;&|])/g)) out.push(m[2]);
  return out.filter((p) => p && !/^\/dev\//.test(p) && !/^&\d$/.test(p) && !p.startsWith("$"));
}

// move out-of-phase changes aside (never deleted): new files go to .hack/quarantine/<time>/, edited tracked files are restored
export function quarantine(root, files) {
  const dir = join(root, ".hack", "quarantine", new Date().toISOString().replace(/[:.]/g, "-"));
  const moved = [];
  for (const f of files) {
    const src = join(root, f);
    try {
      let tracked = true; try { execFileSync("git", ["-C", root, "ls-files", "--error-unmatch", f], { stdio: "ignore" }); } catch { tracked = false; }
      if (existsSync(src)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), readFileSync(src)); }
      if (tracked) execFileSync("git", ["-C", root, "checkout", "--", f], { stdio: "ignore" });
      else if (existsSync(src)) rmSync(src);
      moved.push(f);
    } catch {}
  }
  return { dir: relative(root, dir), moved };
}

// files changed in git that the phase doesn't allow (catches shell writes after the fact)
export function shellViolations(root, st) {
  if (st.phase === "build") return [];
  let out = "";
  try { out = execFileSync("git", ["-C", root, "status", "--porcelain", "-uall"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return []; }
  const seen = new Set(st.allowedDirty || []);
  return out.split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop())
    .filter((p) => !seen.has(p) && !p.startsWith(".hack/") && !canWrite(root, st, p, root).ok);
}

// ---------- the human's replies ----------
const AGENT_SENT = /^\s*(\[T3 Code: the agent|Context handoff|Act as the |Delegated task |<task-notification>|\[SYSTEM)/i;
export const isHumanText = (t) => !AGENT_SENT.test(String(t || ""));
const START = /(?:^|\s)(?:hack|\$hackathon-playbook|\/hackathon-playbook|\/skill:hackathon-playbook)\s+(https?:\/\/\S+)/i;

// returns { handled: bool, note: string for the agent }
export function humanSays(root, st, text) {
  const t = String(text || "").trim();
  const low = t.toLowerCase().replace(/[.!]+$/, "");
  const now = new Date().toISOString();
  let m;
  if ((m = t.match(/^rule:\s*(.+)$/is))) { st.rules.push({ at: now, text: m[1].trim() }); save(root, st, "rule"); return { handled: true, note: `the human set a standing rule: "${m[1].trim()}". it now shows on every card. acknowledge in one line.` }; }
  if ((m = t.match(/^replan\s+(.+)$/is))) {
    const back = st.phase === "build" || st.phase === "freeze" ? "plan" : st.phase;
    st.phase = back; st.gate = null; st.history.push({ at: now, phase: back, why: "replan: " + m[1] }); save(root, st, "replan");
    return { handled: true, note: `the human reopened the plan ("${m[1].trim()}"). say what this costs on the clock in one line, draft the change in docs/PLAN.md and checks/, then propose the plan gate again.` };
  }
  if ((m = t.match(/^unfreeze\s+(.+)$/is)) && st.phase === "freeze") {
    st.phase = "build"; st.unfrozenUntil = new Date(Date.now() + 2 * 3.6e6).toISOString(); st.waivers.push({ at: now, gate: "freeze", why: m[1] });
    st.history.push({ at: now, phase: "build", why: "unfreeze 2h: " + m[1] }); save(root, st, "unfreeze");
    return { handled: true, note: `the human unfroze the app for 2 hours ("${m[1].trim()}"). fix only that, then the freeze returns on its own.` };
  }
  if ((m = t.match(/^jump\s+(triage|idea|plan|build|freeze)\s+(.+)$/is))) {
    const to = m[1].toLowerCase(); st.waivers.push({ at: now, gate: `jump to ${to}`, why: m[2] }); st.gate = null; st.phase = to;
    if (to === "build" && !st.buildStart) st.buildStart = now;
    st.history.push({ at: now, phase: to, why: "jump: " + m[2] }); save(root, st, "jump by the human");
    return { handled: true, note: `the human jumped to ${to.toUpperCase()} ("${m[2].trim()}"), waiving the gates in between. it's logged and shows on every card. follow the ${to} card.` };
  }
  if (!st.gate) return { handled: false };
  const g = st.gate;
  if ((m = t.match(/^skip:\s*(.+)$/is))) {
    st.waivers.push({ at: now, gate: g.name, why: m[1] }); return pass(root, st, g, { choice: "skipped", text: "waived: " + m[1] });
  }
  if (low === "more" || low === "none" || low === "no") {
    g.rejected = (g.rejected || 0) + 1; g.open = false; st.decisions.push({ at: now, gate: g.name, choice: low }); save(root, st, `gate ${g.name}: ${low}`);
    return { handled: true, note: `the human answered "${low}" at the ${g.name} gate: none of the options. ask one short question about why if it isn't obvious, then propose new options with the gate command.` };
  }
  const opts = g.options || [];
  let pick = null;
  if (/^\d$/.test(low) && opts[+low - 1]) pick = { choice: low, text: opts[+low - 1] };
  else if (["yes", "y", "go", "enter", "approve", "approved", "ok"].includes(low) && opts.length <= 1) pick = { choice: "yes", text: opts[0] || "yes" };
  else if (low === "skip" ) pick = null;
  if (!pick) return { handled: false, note: `a gate is open (${g.name}) and the human's message isn't one of its replies, so nothing was approved. answer what they said, then show the gate card again.` };
  return pass(root, st, g, pick);
}

function pass(root, st, g, pick) {
  const now = new Date().toISOString();
  st.decisions.push({ at: now, gate: g.name, choice: pick.choice, text: pick.text });
  if (g.name === "idea") st.idea = pick.text;
  if (g.name === "film") { st.filmApproved = pick.text; st.gate = null; save(root, st, "film storyboard approved by the human");
    return { handled: true, note: `THE HUMAN APPROVED THE FILM STORYBOARD ("${pick.choice}"). film/ and video/ are open. one render for their review, then fixes only.` }; }
  if (g.name === "enter" && /^skip|^no/i.test(pick.text)) { st.phase = "submitted"; st.skipped = true; }
  else st.phase = NEXT[g.name] || st.phase;
  if (st.phase === "build" && !st.buildStart) st.buildStart = now;
  st.gate = null; st.history.push({ at: now, phase: st.phase, why: `gate ${g.name}: ${pick.choice}` });
  save(root, st, `gate ${g.name} passed by the human: ${pick.choice}`);
  return { handled: true, note: `THE HUMAN PASSED THE ${g.name.toUpperCase()} GATE with "${pick.choice}"${pick.text ? `: ${pick.text}` : ""}. recorded by the rails. phase is now ${st.phase.toUpperCase()}; follow the new card.` };
}

// ---------- the card injected into every prompt ----------
export function card(root, st, tampered, extra = []) {
  const c = clock(st);
  const lines = [];
  lines.push(`━━ hackathon rails ${VERSION} · ${st.event.title || st.event.url} · PHASE: ${st.phase.toUpperCase()} ━━`);
  if (tampered) lines.push(`⚠ .hack/state.json was edited outside the rails. tell the human this first.`);
  lines.push(c ? `clock ${c.pct}% · ${c.left} · deadline ${st.deadline}${st.opens ? ` · opened ${st.opens}` : ""}` : `clock: no deadline yet. find the official deadline and set it: node ${join(HERE, "hack.mjs")} set deadline <ISO time UTC> --source <url>`);
  if (st.gate && st.gate.open !== false) lines.push(`OPEN GATE: ${st.gate.name}. waiting for the human's reply: ${replyHint(st.gate)}. you cannot pass it; only their message can. don't start the next phase's work.`);
  if (st.idea) lines.push(`locked idea: ${st.idea}`);
  if (st.phase === "triage" || st.phase === "idea") { const o = otherOpen(root); if (o.length) lines.push(`OTHER OPEN ENTRIES (law 6: one at a time): ${o.join(" · ")}. ask the human which one waits.`); }
  if (st.rules.length) lines.push(`the human's standing rules (obey every one): ${st.rules.map((r) => "· " + r.text).join(" ")}`);
  if (st.waivers.length) lines.push(`waived gates (say so in the readme check): ${st.waivers.map((w) => `${w.gate} ("${w.why}")`).join(", ")}`);
  const last = st.decisions.filter((d) => d.choice !== "skipped").slice(-3);
  if (last.length) lines.push(`recent decisions: ${last.map((d) => `${d.gate}=${d.choice}`).join(", ")}`);
  lines.push(`if the human asks for work this phase doesn't allow, don't do it another way: tell them the override, "jump <phase> <why>" (logged as a waiver).`);
  for (const e of extra) lines.push(e);
  try { lines.push("", readFileSync(join(CARDS, st.phase + ".md"), "utf8").trim()); } catch {}
  lines.push("", `commands (bash): node ${join(HERE, "hack.mjs")} gate <name> "<option 1>" "<option 2>" … · set deadline|opens|title <value> --source <url> · status`);
  lines.push(`start every reply with one status line: [${st.phase} · ${c ? c.pct + "% · " + c.left : "no deadline"}${st.gate ? " · gate " + st.gate.name + " open" : ""}]`);
  return lines.join("\n");
}
function otherOpen(root) {
  try { const a = JSON.parse(readFileSync(join(SEALS, "..", "active.json"), "utf8"));
    return Object.entries(a).filter(([r, e]) => r !== root && e.phase !== "submitted" && existsSync(join(r, ".hack", "state.json")) && (!e.deadline || Date.parse(e.deadline) > Date.now()))
      .map(([, e]) => `${e.title} (${e.phase}${e.deadline ? ", due " + e.deadline.slice(0, 10) : ""})`); } catch { return []; }
}
const replyHint = (g) => (g.options && g.options.length > 1 ? g.options.map((_, i) => i + 1).join(" · ") + " · more · skip: <why>" : "yes · no · skip: <why>");

// ---------- the one entry point every adapter calls ----------
// ev: { kind: "prompt"|"session"|"pre_write"|"post_shell", cwd, text?, paths? }
// returns { context?: string, deny?: string }
export function handle(ev) {
  const cwd = ev.cwd || process.cwd();
  let root = findRoot(cwd);
  if (!root && ev.kind === "prompt" && isHumanText(ev.text)) {
    const m = String(ev.text || "").match(START);
    if (m) { root = cwd; const st = create(root, m[1]); return { context: card(root, st, false, [`the human started a new event with ${m[1]}. the rails created .hack/state.json here.`]) }; }
  }
  if (!root) return {};
  let st, tampered;
  try { ({ st, tampered } = load(root)); } catch (e) { return { context: `⚠ hackathon rails: .hack/state.json is unreadable (${e.message}). tell the human.` }; }
  if (tampered) log(root, { ev: "tampered" });
  autoAdvance(root, st);
  if (ev.kind === "prompt") {
    const extra = [];
    if (isHumanText(ev.text)) {
      const r = humanSays(root, st, ev.text);
      if (r.note) extra.push("→ " + r.note);
      log(root, { ev: "prompt", human: true, handled: !!r.handled });
    } else log(root, { ev: "prompt", human: false });
    return { context: card(root, st, tampered, extra) };
  }
  if (ev.kind === "session") { log(root, { ev: "session", source: ev.source }); return { context: card(root, st, tampered, [`(re-injected after ${ev.source || "session start"}: this card is the source of truth, not the summary above.)`]) }; }
  if (ev.kind === "pre_write") {
    for (const p of ev.paths || []) {
      const r = canWrite(root, st, p, cwd);
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase }); return { deny: `hackathon rails: ${r.why}` }; }
    }
    return {};
  }
  if (ev.kind === "pre_shell") {
    for (const p of shellTargets(ev.command)) {
      const r = canWrite(root, st, p, cwd);
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase, via: "shell" }); return { deny: `hackathon rails: ${r.why} (writing it through the shell is the same thing.)` }; }
    }
    return {};
  }
  if (ev.kind === "post_shell") {
    const bad = shellViolations(root, st);
    if (bad.length) {
      const q = quarantine(root, bad);
      log(root, { ev: "shell_write", files: bad.slice(0, 20), phase: st.phase, quarantined: q.dir });
      return { context: `⚠ hackathon rails: in phase ${st.phase.toUpperCase()} the shell wrote ${q.moved.slice(0, 8).join(", ")}${q.moved.length > 8 ? " …" : ""}. the rails moved it to ${q.dir}/ (nothing is lost). that work waits for its gate. if the human wants it now, tell them the override: "jump ${st.phase === "freeze" ? "build" : "build"} <why>".` };
    }
    return {};
  }
  return {};
}
