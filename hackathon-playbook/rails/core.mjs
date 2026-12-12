// rails/core.mjs: the playbook's rails. one file of logic shared by the claude, codex and pi adapters.
// state lives in <project>/.hack/state.json. only this file writes it, and only the human's literal
// replies open gates. every hook is a no-op in folders without .hack/ (unless the human starts an event).
// honest limit: an agent running as the same user can always tamper. the rails make the common
// shortcuts fail and every workaround visible (seal, backup, log, quarantine); they are not a sandbox.
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, realpathSync } from "node:fs";
import { join, dirname, relative, resolve, isAbsolute, sep } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const VERSION = (() => { try { return readFileSync(join(HERE, "VERSION"), "utf8").trim(); } catch { return "dev"; } })();
const CARDS = join(HERE, "cards");
const STATE_HOME = process.env.HACKGATE_STATE || join(homedir(), ".hackgate-state");
const SEALS = join(STATE_HOME, "seals"), BACKUPS = join(STATE_HOME, "backups"), ACTIVE = join(STATE_HOME, "active.json");
const HACK = join(HERE, "hack.mjs");

export const PHASES = ["triage", "idea", "plan", "build", "freeze", "submitted"];
export const GATE_OF = { triage: "enter", idea: "idea", plan: "plan", freeze: "submit" };
const NEXT = { enter: "idea", idea: "plan", plan: "build", submit: "submitted" };
const git = (dir, args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const key = (root) => createHash("sha1").update(root).digest("hex");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const now = () => new Date().toISOString();

// ---------- finding and saving state ----------
export function findRoot(cwd) {
  let d = resolve(cwd || process.cwd());
  for (;;) {
    if (existsSync(join(d, ".hack", "state.json"))) return d;
    const up = dirname(d); if (up === d) break; d = up;
  }
  try { // T3 worktrees: share the main checkout's state
    const main = dirname(git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]));
    if (existsSync(join(main, ".hack", "state.json"))) return main;
  } catch {}
  return null;
}

// a registered event whose .hack/ disappeared: restore it from the backup and say so
function findDeleted(cwd) {
  try {
    const a = JSON.parse(readFileSync(ACTIVE, "utf8")); const c = resolve(cwd);
    for (const r of Object.keys(a)) if ((c === r || c.startsWith(r + sep)) && !existsSync(join(r, ".hack", "state.json")) && existsSync(join(BACKUPS, key(r) + ".json"))) return r;
  } catch {}
  return null;
}

export function load(root) {
  const raw = readFileSync(join(root, ".hack", "state.json"), "utf8");
  const st = JSON.parse(raw);
  let tampered = false;
  try { tampered = readFileSync(join(SEALS, key(root) + ".sha"), "utf8").trim() !== sha(raw); } catch { tampered = existsSync(join(BACKUPS, key(root) + ".json")); }
  return { st, tampered };
}

export function save(root, st, why) {
  mkdirSync(join(root, ".hack"), { recursive: true });
  const raw = JSON.stringify(st, null, 2) + "\n";
  writeFileSync(join(root, ".hack", "state.json"), raw);
  mkdirSync(SEALS, { recursive: true }); mkdirSync(BACKUPS, { recursive: true });
  writeFileSync(join(SEALS, key(root) + ".sha"), sha(raw));
  writeFileSync(join(BACKUPS, key(root) + ".json"), raw);
  try { const a = existsSync(ACTIVE) ? JSON.parse(readFileSync(ACTIVE, "utf8")) : {};
    a[root] = { title: st.event.title || st.event.url, phase: st.phase, deadline: st.deadline, updated: now() };
    writeFileSync(ACTIVE, JSON.stringify(a, null, 2)); } catch {}
  log(root, { ev: "state", why, phase: st.phase, gate: st.gate?.name || null });
}

export function log(root, o) {
  try { mkdirSync(join(root, ".hack"), { recursive: true }); appendFileSync(join(root, ".hack", "log.jsonl"), JSON.stringify({ at: now(), ...o }) + "\n"); } catch {}
}

export function create(root, url, title) {
  try { git(root, ["rev-parse", "--git-dir"]); } catch { try { git(root, ["init", "-q"]); } catch {} }
  const st = { v: 1, rails: VERSION, event: { url, title: title || null }, phase: "triage", created: now(),
    opens: null, deadline: null, buildStart: null, freezeAt: null, gate: null, idea: null, decisions: [], rules: [], waivers: [], allow: null,
    history: [{ at: now(), phase: "triage" }] };
  try { const gi = join(root, ".gitignore"); const cur = existsSync(gi) ? readFileSync(gi, "utf8") : ""; if (!/^\.hack\/log\.jsonl$/m.test(cur)) appendFileSync(gi, (cur && !cur.endsWith("\n") ? "\n" : "") + ".hack/log.jsonl\n.hack/quarantine/\n"); } catch {}
  st.allowedDirty = dirtyViolations(root, root, st);
  save(root, st, "created by the human: " + url);
  return st;
}

// ---------- the clock ----------
export function clock(st, t = Date.now()) {
  if (!st.deadline) return null;
  const end = Date.parse(st.deadline), start = Date.parse(st.opens || st.created);
  const pct = Math.max(0, Math.min(100, Math.round(((t - start) / Math.max(1, end - start)) * 100)));
  return { pct, leftMs: end - t, left: fmtDur(end - t), deadline: st.deadline, freezeAt: st.freezeAt };
}
const fmtDur = (ms) => { if (ms <= 0) return "past the deadline"; const h = Math.floor(ms / 3.6e6), d = Math.floor(h / 24); return d ? `${d}d ${h % 24}h left` : `${h}h ${Math.floor((ms % 3.6e6) / 6e4)}m left`; };
// freeze at the 75% mark, or for a late start, after 60% of the time left when the build began
export function freezeTime(st, buildStart) {
  if (!st.deadline) return null;
  const end = Date.parse(st.deadline), start = Date.parse(st.opens || st.created), b = Date.parse(buildStart);
  return new Date(Math.max(start + 0.75 * (end - start), b + 0.6 * (end - b))).toISOString();
}

export function autoAdvance(root, st) {
  const t = Date.now();
  if (st.unfrozenUntil && t > Date.parse(st.unfrozenUntil) && st.phase === "build") {
    delete st.unfrozenUntil; st.phase = "freeze"; st.history.push({ at: now(), phase: "freeze", why: "unfreeze window ended" });
    save(root, st, "unfreeze window ended"); return true;
  }
  if (st.phase === "build" && !st.unfrozenUntil && st.freezeAt && t >= Date.parse(st.freezeAt)) {
    st.phase = "freeze"; st.history.push({ at: now(), phase: "freeze", why: "freeze time" });
    save(root, st, "auto freeze"); return true;
  }
  return false;
}

// ---------- what each phase may edit ----------
const ALWAYS = [/^docs\/(?!PLAN\.md$)/, /^\.hack\/proposal/, /^notes\//, /^research\//, /^problems\.md$/];
const BY_PHASE = {
  triage: [/^spike\//],
  idea: [/^spike\//],
  plan: [/^spike\//, /^docs\/PLAN\.md$/, /^checks\//, /^scripts\//],
  build: [/.*/],
  freeze: [/^README/i, /^film\//, /^video\//, /^media\//, /^evidence\//, /^CLAIMS\.md$/, /^JUDGES\.md$/, /^public\/(og|press|media)/],
  submitted: [/^docs\/postmortem/],
};
const UI_FILE = /\.(html?|css|scss|less|jsx|tsx|vue|svelte|astro|mdx)$/i;
const FILM = /^(film|video|remotion|hyperframes)\/|\.(mp4|mov|webm|mkv)$/i;
const NEVER = [/^\.hack\/(state\.json|log\.jsonl)$/];
const LOCKED_AFTER_PLAN = [/^docs\/PLAN\.md$/, /^checks\//, /^scripts\/(status|preflight|check-live)\.mjs$/];

// the folder the agent is working in: the main checkout, or a T3 worktree of it
export function baseOf(cwd, root) {
  try { const top = git(cwd, ["rev-parse", "--show-toplevel"]); const common = dirname(git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])); if (common === root) return top; } catch {}
  return root;
}
const real = (p) => { const rest = []; let d = p; for (;;) { try { return join(realpathSync(d), ...rest); } catch { const up = dirname(d); if (up === d) return p; rest.unshift(d.slice(up.length).replace(/^[\/\\]/, "")); d = up; } } };

export function canWrite(root, st, absOrRel, cwd, base) {
  base = base || root;
  const abs = real(isAbsolute(absOrRel) ? absOrRel : resolve(cwd || base, absOrRel));
  let rel = relative(real(base), abs).split("\\").join("/");
  if (rel.startsWith("..") || isAbsolute(rel)) { const r2 = relative(real(root), abs).split("\\").join("/"); if (r2.startsWith("..") || isAbsolute(r2)) return { ok: true, rel }; rel = r2; }
  if (NEVER.some((r) => r.test(rel))) return { ok: false, rel, why: `${rel} belongs to the rails; only the human's replies change it.` };
  if (["build", "freeze", "submitted"].includes(st.phase) && LOCKED_AFTER_PLAN.some((r) => r.test(rel)))
    return { ok: false, rel, why: `${rel} was approved at the plan gate (or is the measuring tool). to change it, ask the human to reply "replan <why>".` };
  if (FILM.test(rel) && !st.filmApproved)
    return { ok: false, rel, why: `the film waits for the human's storyboard. write it in docs/FILM.md (scenes, voice, music, length vs the rules), then propose: node ${HACK} gate film "<storyboard in one line>"` };
  if (UI_FILE.test(rel) && ["triage", "idea", "plan"].includes(st.phase))
    return { ok: false, rel, why: `app screens wait for the plan gate (spike/ and docs/ are for sponsor tests and writing, not ui). sketch the screen in words in docs/ instead.` };
  if (ALWAYS.some((r) => r.test(rel)) || (BY_PHASE[st.phase] || []).some((r) => r.test(rel))) return { ok: true, rel };
  const hint = { triage: "triage writes docs/BRIEF.md and spike/ (sponsor tests) only", idea: "the idea isn't approved yet: write ideas in docs/ and test the sponsor in spike/", plan: "the plan isn't approved yet: draft docs/PLAN.md, checks/ and scripts/", freeze: `the app is frozen: only README, docs/, evidence/, CLAIMS.md, JUDGES.md and the film change now. app fixes need the human's "unfreeze <why>"`, submitted: "the entry is submitted" }[st.phase];
  return { ok: false, rel, why: `phase is ${st.phase.toUpperCase()}: ${hint}.` };
}

export function patchPaths(patch) {
  const p = String(patch || "");
  return [...p.matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm), ...p.matchAll(/^\*\*\* Move to: (.+)$/gm)].map((m) => m[1].trim());
}

// paths a shell command obviously writes to. a heuristic: quarantine catches the rest.
export function shellTargets(command) {
  const c = String(command || ""), out = [];
  const add = (p) => p && out.push(p.replace(/^["']|["']$/g, ""));
  for (const m of c.matchAll(/(?:^|[^0-9&<>])>>?\|?\s*(["']?[^\s;&|<>]+["']?)/g)) add(m[1]);
  for (const m of c.matchAll(/\btee\s+(?:-a\s+)?(["']?[^\s;&|]+["']?)/g)) add(m[1]);
  for (const m of c.matchAll(/\btouch\s+([^;&|]+)/g)) m[1].trim().split(/\s+/).forEach(add);
  for (const m of c.matchAll(/\b(?:cp|mv|install|rsync|ln)\s+(?:-\S+\s+)*[^;&|]*?\s(["']?[^\s;&|]+["']?)\s*(?=$|[;&|])/g)) add(m[1]);
  for (const m of c.matchAll(/\b(?:curl\b[^;&|]*?\s-o|wget\b[^;&|]*?\s-O|dd\b[^;&|]*?\bof=)\s*(["']?[^\s;&|]+["']?)/g)) add(m[1]);
  for (const m of c.matchAll(/\bsed\s+(?:-\S+\s+)*-i\S*\s[^;&|]*?\s(["']?[^\s;&|-][^\s;&|]*["']?)\s*(?=$|[;&|])/g)) add(m[1]);
  // python -c / node -e / heredoc scripts: quoted paths that look like files
  if (/\b(python3?|node|deno|bun|ruby|perl)\b/.test(c)) for (const m of c.matchAll(/["']((?:\.{0,2}\/)?[\w.\-\/]+\.(?:html?|css|scss|jsx?|tsx?|vue|svelte|astro|mjs|cjs|json|py|rs|go|sol|move|gno|md|mp4|mov|webm))["']/g)) add(m[1]);
  return out.filter((p) => !/^\/dev\//.test(p) && !/^&\d$/.test(p) && !p.startsWith("$") && !/^-/.test(p));
}

// commands that spend money, move value or publish: they wait for the human's "allow: <what>"
const FENCE = /\b(cast\s+send|cast\s+publish|forge\s+create\b[^;&|]*--broadcast|forge\s+script\b[^;&|]*--broadcast|solana\s+transfer|spl-token\s+transfer|near\s+(send|tokens|call\b[^;&|]*--deposit)|gnokey\s+maketx\s+send|sui\s+client\s+(transfer|pay)|aptos\s+account\s+transfer|npm\s+publish|cargo\s+publish|gh\s+repo\s+(create|edit)\b[^;&|]*(--public|visibility\s+public)|gh\s+release\s+create|gh\s+gist\s+create\b[^;&|]*--public|twurl|xurl|tweet)\b/i;

// move out-of-phase changes aside (never deleted): new files go to .hack/quarantine/<time>/, edited tracked files are restored
export function quarantine(root, top, files) {
  const dir = join(root, ".hack", "quarantine", now().replace(/[:.]/g, "-"));
  const moved = [];
  for (const f of files) {
    const src = join(top, f);
    try {
      let tracked = true; try { git(top, ["ls-files", "--error-unmatch", f]); } catch { tracked = false; }
      if (existsSync(src)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), readFileSync(src)); }
      if (tracked) git(top, ["checkout", "--", f]); else if (existsSync(src)) rmSync(src, { recursive: true, force: true });
      moved.push(f);
    } catch {}
  }
  return { dir: relative(root, dir), moved };
}

// uncommitted files the phase doesn't allow, as paths relative to the git top level
export function dirtyViolations(root, base, st) {
  if (st.phase === "build") return [];
  let top, out;
  try { top = git(base, ["rev-parse", "--show-toplevel"]); out = execFileSync("git", ["-C", top, "status", "--porcelain", "-uall"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return []; }
  return out.split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop())
    .filter((p) => !/(^|\/)\.hack\//.test(p) && !canWrite(root, st, join(top, p), top, base).ok);
}
function shellViolations(root, base, st) {
  const seen = new Set(st.allowedDirty || []);
  return dirtyViolations(root, base, st).filter((p) => !seen.has(p));
}

// ---------- who is speaking ----------
const AGENT_SENT = /^\s*(\[T3 Code|Context handoff|Act as |Delegated task|Delegate|Subagent|Sub-agent|<task-notification>|<system|\[SYSTEM|\[subagent|You are (the|a) )/i;
export const isDelegated = () => /delegated-task|subagent/i.test(process.env.T3CODE_THREAD_ID || "");
export const isHumanText = (t) => !isDelegated() && !AGENT_SENT.test(String(t || ""));
const START = /(?:^|\s)(?:hack|\$hackathon-playbook|\/hackathon-playbook|\/skill:hackathon-playbook)\s+(https?:\/\/\S+)/i;

// ---------- the human's replies ----------
// returns { handled: bool, note: string for the agent }
export function humanSays(root, st, text) {
  const t = String(text || "").trim();
  const low = t.toLowerCase().replace(/[.!\s]+$/, "");
  let m;
  if ((m = t.match(/^rule:\s*(.+)$/is))) { st.rules.push({ at: now(), text: m[1].trim() }); save(root, st, "rule"); return { handled: true, note: `the human set a standing rule: "${m[1].trim()}". it now shows on every card. acknowledge in one line.` }; }
  if ((m = t.match(/^allow:\s*(.+)$/is))) { st.allow = { text: m[1].trim(), until: new Date(Date.now() + 30 * 6e4).toISOString() }; save(root, st, "allow"); return { handled: true, note: `the human allowed, for 30 minutes: "${m[1].trim()}". do exactly that, nothing broader, and report the result (tx hash, url).` }; }
  if ((m = t.match(/^replan\s+(.+)$/is))) {
    const back = ["build", "freeze"].includes(st.phase) ? "plan" : st.phase;
    st.phase = back; st.gate = null; st.history.push({ at: now(), phase: back, why: "replan: " + m[1] }); save(root, st, "replan");
    return { handled: true, note: `the human reopened the plan ("${m[1].trim()}"). say what this costs on the clock in one line, draft the change in docs/PLAN.md and checks/, then propose the plan gate again.` };
  }
  if ((m = t.match(/^unfreeze\s+(.+)$/is)) && st.phase === "freeze") {
    st.phase = "build"; st.unfrozenUntil = new Date(Date.now() + 2 * 3.6e6).toISOString(); st.waivers.push({ at: now(), gate: "freeze", why: m[1] });
    st.history.push({ at: now(), phase: "build", why: "unfreeze 2h: " + m[1] }); save(root, st, "unfreeze");
    return { handled: true, note: `the human unfroze the app for 2 hours ("${m[1].trim()}"). fix only that, then the freeze returns on its own.` };
  }
  if ((m = t.match(/^jump\s+(triage|idea|plan|build|freeze)\s+(.+)$/is))) {
    const to = m[1].toLowerCase(); st.waivers.push({ at: now(), gate: `jump to ${to}`, why: m[2] }); st.gate = null; st.phase = to;
    if (to === "build") { st.buildStart ||= now(); st.freezeAt ||= freezeTime(st, st.buildStart); }
    st.history.push({ at: now(), phase: to, why: "jump: " + m[2] }); save(root, st, "jump by the human");
    return { handled: true, note: `the human jumped to ${to.toUpperCase()} ("${m[2].trim()}"), waiving the gates in between. it's logged and shows on every card. follow the ${to} card.` };
  }
  if (!st.gate) return { handled: false };
  const g = st.gate;
  if ((m = t.match(/^skip:\s*(.+)$/is))) { st.waivers.push({ at: now(), gate: g.name, why: m[1] }); return pass(root, st, g, { choice: "skipped", text: "waived: " + m[1] }); }
  if (["more", "none", "no"].includes(low)) {
    st.decisions.push({ at: now(), gate: g.name, choice: low, options: g.options }); st.gate = null; save(root, st, `gate ${g.name}: ${low}`);
    return { handled: true, note: `the human answered "${low}" at the ${g.name} gate: none of the options. ask one short question about why if it isn't obvious, then propose new options with the gate command.` };
  }
  const opts = g.options || [];
  let pick = null;
  if (/^\d$/.test(low) && opts[+low - 1]) pick = { choice: low, text: opts[+low - 1] };
  else if (["yes", "y", "go", "approve", "approved", "ok"].includes(low) && opts.length <= 1) pick = { choice: "yes", text: opts[0] || "yes" };
  if (!pick) return { handled: false, note: `a gate is open (${g.name}) and the human's message isn't one of its replies, so nothing was approved. answer what they said, then show the gate card again.` };
  return pass(root, st, g, pick);
}

function pass(root, st, g, pick) {
  st.decisions.push({ at: now(), gate: g.name, choice: pick.choice, text: pick.text });
  st.gate = null;
  if (g.name === "film") { st.filmApproved = pick.text; save(root, st, "film storyboard approved by the human");
    return { handled: true, note: `THE HUMAN APPROVED THE FILM STORYBOARD (${pick.choice}: ${pick.text}). film/ and video/ are open. one render for their review, then fixes only.` }; }
  if (g.name === "idea") st.idea = pick.text;
  if (g.name === "enter" && /^\s*skip/i.test(pick.text)) { st.phase = "submitted"; st.skipped = true; }
  else st.phase = NEXT[g.name] || st.phase;
  if (st.phase === "build") { st.buildStart ||= now(); st.freezeAt = freezeTime(st, st.buildStart); }
  st.history.push({ at: now(), phase: st.phase, why: `gate ${g.name}: ${pick.choice}` });
  save(root, st, `gate ${g.name} passed by the human: ${pick.choice}`);
  return { handled: true, note: `THE HUMAN PASSED THE ${g.name.toUpperCase()} GATE with "${pick.choice}"${pick.text ? `: ${pick.text}` : ""}. recorded by the rails. phase is now ${st.phase.toUpperCase()}; follow the new card.` };
}

// ---------- the card injected into every prompt ----------
export function card(root, st, tampered, extra = []) {
  const c = clock(st);
  const L = [];
  L.push(`━━ hackathon rails ${VERSION} · ${st.event.title || st.event.url} · PHASE: ${st.phase.toUpperCase()} ━━`);
  if (tampered) L.push(`⚠ the rails' state was changed outside the rails (edited, deleted or restored from backup). tell the human this first, in one line.`);
  L.push(c ? `clock ${c.pct}% · ${c.left} · deadline ${st.deadline}${st.opens ? ` · opened ${st.opens}` : " · opening time not set"}${st.freezeAt ? ` · freeze at ${st.freezeAt}` : ""}`
    : `clock: no deadline yet. set the official deadline and opening time: node ${HACK} set deadline <ISO UTC> --source <url> (and set opens …)`);
  if (st.gate) L.push(`OPEN GATE: ${st.gate.name}. waiting for the human's reply: ${replyHint(st.gate)}. options as recorded: ${st.gate.options.map((o, i) => `${i + 1}) ${o}`).join(" ")}. you cannot pass it; only their message can.`);
  if (st.idea) L.push(`locked idea: ${st.idea}`);
  if (["triage", "idea"].includes(st.phase)) { const o = otherOpen(root); if (o.length) L.push(`OTHER OPEN ENTRIES (law 6: one at a time): ${o.join(" · ")}. ask the human which one waits.`); }
  if (st.rules.length) L.push(`the human's standing rules (obey every one): ${st.rules.map((r) => "· " + r.text).join(" ")}`);
  if (st.waivers.length) L.push(`waived gates (list them in the readme check): ${st.waivers.map((w) => `${w.gate} ("${w.why}")`).join(", ")}`);
  if (st.allow && Date.parse(st.allow.until) > Date.now()) L.push(`allowed by the human until ${st.allow.until}: ${st.allow.text}`);
  L.push(`money, transfers and publishing wait for the human's "allow: <what>". work a phase doesn't allow waits for its gate: if the human asks for it, tell them the override, "jump <phase> <why>" (logged). never route around a block.`);
  for (const e of extra) L.push(e);
  try { L.push("", readFileSync(join(CARDS, st.phase + ".md"), "utf8").trim()); } catch {}
  L.push("", `commands (bash): node ${HACK} gate <name> "<option 1>" "<option 2>" … · set deadline|opens|title <value> --source <url> · status · report`);
  L.push(`start every reply with one status line: [${st.phase} · ${c ? c.pct + "% · " + c.left : "no deadline"}${st.gate ? " · gate " + st.gate.name + " open" : ""}]`);
  return L.join("\n");
}
function otherOpen(root) {
  try { const a = JSON.parse(readFileSync(ACTIVE, "utf8"));
    return Object.entries(a).filter(([r, e]) => r !== root && e.phase !== "submitted" && existsSync(join(r, ".hack", "state.json")) && (!e.deadline || Date.parse(e.deadline) > Date.now()))
      .map(([, e]) => `${e.title} (${e.phase}${e.deadline ? ", due " + e.deadline.slice(0, 10) : ""})`); } catch { return []; }
}
const replyHint = (g) => (g.options && g.options.length > 1 ? g.options.map((_, i) => i + 1).join(" · ") + " · more · skip: <why>" : "yes · no · skip: <why>");

// ---------- the one entry point every adapter calls ----------
// ev: { kind: "prompt"|"session"|"pre_write"|"pre_shell"|"post_shell", cwd, text?, paths?, command?, source? }
// returns { context?: string, deny?: string }
export function handle(ev) {
  const cwd = ev.cwd || process.cwd();
  let root = findRoot(cwd), restored = false;
  if (!root) { const r = findDeleted(cwd); if (r) { mkdirSync(join(r, ".hack"), { recursive: true }); writeFileSync(join(r, ".hack", "state.json"), readFileSync(join(BACKUPS, key(r) + ".json"))); root = r; restored = true; log(r, { ev: "restored_from_backup" }); } }
  if (!root && ev.kind === "prompt" && isHumanText(ev.text)) {
    const m = String(ev.text || "").match(START);
    if (m) { root = cwd; const st = create(root, m[1]); return { context: card(root, st, false, [`the human started a new event with ${m[1]}. the rails created .hack/state.json here.`]) }; }
  }
  if (!root) return {};
  let st, tampered;
  try { ({ st, tampered } = load(root)); } catch (e) { return { context: `⚠ hackathon rails: .hack/state.json is unreadable (${e.message}). tell the human.`, deny: ev.kind.startsWith("pre_") ? "hackathon rails: state unreadable; tell the human." : undefined }; }
  tampered = tampered || restored;
  if (tampered) log(root, { ev: "tampered" });
  autoAdvance(root, st);
  const base = baseOf(cwd, root);
  if (ev.kind === "prompt") {
    const extra = [];
    if (isHumanText(ev.text)) {
      const r = humanSays(root, st, ev.text);
      if (r.note) extra.push("→ " + r.note);
      const dirty = dirtyViolations(root, base, st); if (JSON.stringify(dirty) !== JSON.stringify(st.allowedDirty || [])) { st.allowedDirty = dirty; save(root, st, "snapshot at the human's message"); }
      log(root, { ev: "prompt", human: true, handled: !!r.handled });
    } else log(root, { ev: "prompt", human: false });
    return { context: card(root, st, tampered, extra) };
  }
  if (ev.kind === "session") { log(root, { ev: "session", source: ev.source }); return { context: card(root, st, tampered, [`(re-injected after ${ev.source || "session start"}: this card is the source of truth, not the summary above.)`]) }; }
  if (ev.kind === "pre_write") {
    for (const p of ev.paths || []) {
      const r = canWrite(root, st, p, cwd, base);
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase }); return { deny: `hackathon rails: ${r.why}` }; }
    }
    return {};
  }
  if (ev.kind === "pre_shell") {
    const cmd = String(ev.command || "");
    if (FENCE.test(cmd) && !(st.allow && Date.parse(st.allow.until) > Date.now())) { log(root, { ev: "blocked", via: "fence", cmd: cmd.slice(0, 200) }); return { deny: `hackathon rails: this spends money, moves value or publishes. it waits for the human: ask them to reply "allow: <exactly what>" (valid 30 minutes).` }; }
    for (const p of shellTargets(cmd)) {
      const r = canWrite(root, st, p, cwd, base);
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase, via: "shell" }); return { deny: `hackathon rails: ${r.why} (writing it through the shell is the same thing.)` }; }
    }
    if (/\bgit\s+(commit|am|apply|cherry-pick|merge|rebase|stash\s+(pop|apply))\b/.test(cmd)) {
      const bad = dirtyViolations(root, base, st);
      if (bad.length) { log(root, { ev: "blocked", via: "git", files: bad.slice(0, 10) }); return { deny: `hackathon rails: in phase ${st.phase.toUpperCase()} this would commit ${bad.slice(0, 5).join(", ")}, which the phase doesn't allow. those files wait for their gate.` }; }
    }
    return {};
  }
  if (ev.kind === "post_shell") {
    const bad = shellViolations(root, base, st);
    if (bad.length) {
      let top = base; try { top = git(base, ["rev-parse", "--show-toplevel"]); } catch {}
      const q = quarantine(root, top, bad);
      log(root, { ev: "shell_write", files: bad.slice(0, 20), phase: st.phase, quarantined: q.dir });
      return { context: `⚠ hackathon rails: in phase ${st.phase.toUpperCase()} the shell wrote ${q.moved.slice(0, 8).join(", ")}${q.moved.length > 8 ? " …" : ""}. the rails moved it to ${q.dir}/ (nothing is lost). that work waits for its gate. if the human wants it now, tell them the override: "jump build <why>".` };
    }
    return {};
  }
  return {};
}
