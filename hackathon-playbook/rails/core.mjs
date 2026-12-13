// rails/core.mjs: the playbook's rails. one file of logic shared by the claude, codex, pi and antigravity adapters.
// state lives in <project>/.hack/state.json. only this file writes it, and only the human's literal
// replies open gates. every hook is a no-op in folders without .hack/ (unless the human starts an event).
// honest limit: an agent running as the same user can always tamper. the rails make the common
// shortcuts fail and every workaround visible (seal, backup, log, quarantine); they are not a sandbox.
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, realpathSync, statSync, readdirSync } from "node:fs";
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
// pure file checks first (hooks run on every prompt and tool call, in every repo): git runs only inside a linked worktree
export function findRoot(cwd) {
  let d = resolve(cwd || process.cwd());
  for (;;) {
    if (existsSync(join(d, ".hack", "state.json"))) return d;
    let dotgit = null; try { dotgit = statSync(join(d, ".git")); } catch {}
    if (dotgit) { // the repo's top level: stop here (an event in a parent folder doesn't govern another project)
      if (dotgit.isFile()) { // a linked worktree (T3): use the main checkout's state
        try { const main = dirname(git(d, ["rev-parse", "--path-format=absolute", "--git-common-dir"])); if (existsSync(join(main, ".hack", "state.json"))) return main; } catch {}
      }
      return null;
    }
    if (d === homedir()) return null;
    const up = dirname(d); if (up === d) return null; d = up;
  }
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
  if ([homedir(), dirname(homedir()), "/"].includes(resolve(root))) throw new Error("not in the home folder: open a project folder for the event");
  try { git(root, ["rev-parse", "--git-dir"]); } catch { try { git(root, ["init", "-q"]); } catch {} }
  const st = { v: 1, rails: VERSION, event: { url, title: title || null }, phase: "triage", created: now(),
    opens: null, deadline: null, buildStart: null, freezeAt: null, gate: null, idea: null, decisions: [], rules: [], waivers: [], allow: null,
    history: [{ at: now(), phase: "triage" }] };
  try { const gi = join(root, ".gitignore"); const cur = existsSync(gi) ? readFileSync(gi, "utf8") : "";
    const add = [".hack/", "node_modules/", ".next/", "dist/", ".venv/", "__pycache__/"].filter((l) => !new RegExp(`^${l.replace(/[.]/g, "\\.").replace(/\/$/, "")}/?$`, "m").test(cur));
    if (add.length) appendFileSync(gi, (cur && !cur.endsWith("\n") ? "\n" : "") + add.join("\n") + "\n"); } catch {}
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
const ALWAYS = [/^docs\/(?!PLAN\.md$)/, /^\.hack\/proposal/, /^notes\//, /^research\//, /^problems\.md$/, /^CLAIMS\.md$/, /^evidence\/status\//];
const BY_PHASE = {
  triage: [/^spike\//],
  idea: [/^spike\//],
  plan: [/^spike\//, /^docs\/PLAN\.md$/, /^checks\//, /^scripts\//, /^\.gitignore$/, /^evidence\//, /^(package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|playwright\.config\.\w+)$/],
  build: [/.*/],
  freeze: [/^README/i, /^film\//, /^video\//, /^media\//, /^evidence\//, /^CLAIMS\.md$/, /^JUDGES\.md$/, /^AGENTS\.md$/, /^LICENSE/i, /^\.env\.example$/, /^public\/(og|press|media|llms\.txt)/,
    /^(SUBMISSION|SPONSOR_NOTES|BUILDLOG)\.md$/, /^scripts\/(preflight|check-live)\.mjs$/, /^(report|paper)\.\w+$/, /^(data|figures|results)\//],
  submitted: [/^docs\/postmortem/],
};
const UI_FILE = /\.(html?|css|scss|less|jsx|tsx|vue|svelte|astro|mdx)$/i;
const FILM = /(^|\/)(film|films|video|videos|remotion|hyperframes|promo|trailer|teaser)\/|\.(mp4|mov|webm|mkv)$/i;
const ONE_TAKE = /^media\/one-take\.(mp4|mov|webm|mkv)$/i; // the rough safety recording steps/5-demo.md asks for before any storyboard
const NEVER = [/^\.hack\/(state\.json|log\.jsonl)$/];
// locked once the plan is approved: the files that existed then (st.locked). new ones (a later preflight.mjs) may be created once.
const LOCKED_AFTER_PLAN = [/^docs\/PLAN\.md$/, /^checks\//, /^scripts\/(status|preflight)\.mjs$/];
// { path: sha256 of its content at approval }: unchanged locked files may sit uncommitted; changed ones are violations
const fileSha = (f) => { try { return sha(readFileSync(f)); } catch { return null; } };
export function lockList(root) {
  const files = ["docs/PLAN.md", "scripts/status.mjs", "scripts/preflight.mjs"].filter((f) => existsSync(join(root, f)));
  const walk = (d) => { try { for (const e of readdirSync(join(root, d), { withFileTypes: true })) e.isDirectory() ? walk(`${d}/${e.name}`) : files.push(`${d}/${e.name}`); } catch {} };
  walk("checks"); return Object.fromEntries(files.map((f) => [f, fileSha(join(root, f))]));
}
const isLocked = (st, rel) => LOCKED_AFTER_PLAN.some((r) => r.test(rel)) && (st.locked ? rel in st.locked : true);

// the folder the agent is working in: the main checkout, or a T3 worktree of it
export function baseOf(cwd, root) {
  try { const top = git(cwd, ["rev-parse", "--show-toplevel"]); const common = dirname(git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])); if (common === root) return top; } catch {}
  return root;
}
const real = (p) => { const rest = []; let d = p; for (;;) { try { return join(realpathSync(d), ...rest); } catch { const up = dirname(d); if (up === d) return p; rest.unshift(d.slice(up.length).replace(/^[\/\\]/, "")); d = up; } } };

// posthoc: judging a change already on disk (after a shell command) rather than a write about to happen
export function canWrite(root, st, absOrRel, cwd, base, posthoc = false) {
  base = base || root;
  const abs = real(isAbsolute(absOrRel) ? absOrRel : resolve(cwd || base, absOrRel));
  let rel = relative(real(base), abs).split("\\").join("/");
  if (rel.startsWith("..") || isAbsolute(rel)) { const r2 = relative(real(root), abs).split("\\").join("/"); if (r2.startsWith("..") || isAbsolute(r2)) return { ok: true, rel }; rel = r2; }
  if (NEVER.some((r) => r.test(rel))) return { ok: false, rel, why: `${rel} belongs to the rails; only the human's replies change it.` };
  if (["build", "freeze", "submitted"].includes(st.phase) && isLocked(st, rel) && !(posthoc && st.locked && fileSha(abs) === st.locked[rel]))
    return { ok: false, rel, why: `${rel} was approved at the plan gate (or is the measuring tool). to change it, ask the human to reply "replan <why>".` };
  if (FILM.test(rel) && !st.filmApproved && !ONE_TAKE.test(rel))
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
  if (/\b(python3?|node|deno|bun|ruby|perl)\b/.test(c) && /writeFile|appendFile|createWriteStream|open\([^)]*["'][wax+]|\.write\(|write_text|write_bytes|to_csv|to_json|savefig|json\.dump|shutil\.|copyFile|rename|>\s*\S/.test(c)) for (const m of c.matchAll(/["']((?:\.{0,2}\/)?[\w.\-\/]+\.(?:html?|css|scss|jsx?|tsx?|vue|svelte|astro|mjs|cjs|json|py|rs|go|sol|move|gno|md|mp4|mov|webm))["']/g)) add(m[1]);
  return out.filter((p) => !/^\/dev\//.test(p) && !/^&\d$/.test(p) && !p.startsWith("$") && !/^-/.test(p));
}

// rendering a video before the storyboard is approved
const RENDER = /\b(hyperframes|remotion)\b[^;&|]*\brender\b|\bffmpeg\b[^;&|]*\.(mp4|mov|webm|mkv)\b/i;
const SCAFFOLD = /\b(npx\s+(-y\s+)?create-|npm\s+(create|init)\s|pnpm\s+(create|dlx\s+create-)|yarn\s+create|bun\s+create|cargo\s+(new|init)|django-admin\s+startproject|rails\s+new|flutter\s+create|expo\s+init|degit)\b/i;
// commands that spend money, move value or publish: they wait for the human's "allow: <what>"
const FENCE = /\b(cast\s+send|cast\s+publish|forge\s+create\b[^;&|]*--broadcast|forge\s+script\b[^;&|]*--broadcast|solana\s+transfer|spl-token\s+transfer|near\s+(send|tokens|call\b[^;&|]*--deposit)|gnokey\s+maketx\s+send|sui\s+client\s+(transfer|pay)|aptos\s+account\s+transfer|npm\s+publish|cargo\s+publish|gh\s+repo\s+(create|edit)\b[^;&|]*(--public|visibility\s+public)|gh\s+release\s+create|gh\s+gist\s+create\b[^;&|]*--public)\b|(?:^|[;&|]\s*|\$\(\s*)(?:npx\s+)?(twurl|xurl|tweet)\b/i;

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
const DEP_DIRS = /(^|\/)(node_modules|\.next|dist|\.venv|__pycache__|\.turbo|\.cache)\//;
export function dirtyViolations(root, base, st) {
  let top, out;
  try { top = git(base, ["rev-parse", "--show-toplevel"]); out = execFileSync("git", ["-C", top, "status", "--porcelain", "-uall"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return []; }
  return out.split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, "").split(" -> ").pop())
    .filter((p) => !/(^|\/)\.hack\//.test(p) && !DEP_DIRS.test(p) && !canWrite(root, st, join(top, p), top, base, true).ok);
}

// the human's override for a blocked step, named exactly (agents guessed "jump plan", or tried to run it as a command)
const override = (st, why = "") => /replan|storyboard|allow:/.test(why) ? ""
  : st.phase === "freeze" ? ` if the human wants it anyway, they type "unfreeze <why>" as their own message.`
  : ["triage", "idea", "plan"].includes(st.phase) ? ` if the human wants it anyway, they type "jump build <why>" as their own message. it's their reply, not a command: you can't run it.` : "";
// ---------- who is speaking ----------
const AGENT_SENT = /^\s*(\[T3 Code|Context handoff|Act as |Delegated task|Delegate|Subagent|Sub-agent|<task-notification>|<system|\[SYSTEM|\[subagent|You are (the|a) )/i;
export const isDelegated = () => /delegated-task|subagent/i.test(process.env.T3CODE_THREAD_ID || "");
export const isHumanText = (t) => !isDelegated() && !AGENT_SENT.test(String(t || ""));
// starts an event: "hack <url>" as the whole message's start, or the skill invoked anywhere with a link anywhere
// (the human's habit is "<link> /hackathon-playbook" as well as the other order)
const SKILL = /(^|\s)(\$hackathon-playbook|\/hackathon-playbook|\/skill:hackathon-playbook)(\s|$)|<skill\s+name=["']?hackathon-playbook\b/i;
// what the human actually typed: T3 wraps a turn in <t3_code_instructions> … <user_request> … </user_request><runtime_info> (antigravity sees it raw)
export function userText(text) {
  let t = String(text || "");
  // pi expands "/skill:name args" into <skill name="name" location="…">body</skill>\n\nargs before extensions see it
  const sk = t.match(/^<skill name="([^"]+)"[^>]*>[\s\S]*?\n<\/skill>(?:\n\n([\s\S]+))?$/);
  if (sk) return `/skill:${sk[1]} ${(sk[2] || "").trim()}`.trim();
  const m = t.match(/<user_request>\s*([\s\S]*?)\s*<\/user_request>/);
  if (m) return m[1].trim();
  t = t.replace(/<(t3_code_instructions|runtime_info|system-reminder|ADDITIONAL_METADATA|USER_SETTINGS_CHANGE)>[\s\S]*?<\/\1>/g, "").replace(/<\/?(USER_REQUEST|user_request)>/g, "");
  return t.trim();
}
export function startUrl(text) {
  const t = String(text || "").trim(), url = (t.match(/https?:\/\/[^\s<>")\]]+/) || [])[0];
  if (!url) return null;
  if (/^hack\s+https?:\/\//i.test(t) || SKILL.test(t)) return url;
  return null;
}

// ---------- the human's replies ----------
// returns { handled: bool, note: string for the agent }
export function humanSays(root, st, text) {
  const t = String(text || "").trim();
  const low = t.toLowerCase().replace(/[.!\s]+$/, "");
  let m;
  if ((m = t.match(/^rule:\s*(.+)$/is))) { st.rules.push({ at: now(), text: m[1].trim() }); save(root, st, "rule"); return { handled: true, note: `the human set a standing rule: "${m[1].trim()}". it now shows on every card. acknowledge in one line.` }; }
  if ((m = t.match(/^note:\s*(.+)$/is))) { try { appendFileSync(join(root, "problems.md"), `- ${now().slice(0, 10)} ${m[1].trim()}\n`); } catch {} log(root, { ev: "note" }); return { handled: true, note: `the human noted a problem: "${m[1].trim()}". it's in problems.md. acknowledge in one line and carry on.` }; }
  if ((m = t.match(/^allow:\s*(.+)$/is))) { st.allow = { text: m[1].trim(), until: new Date(Date.now() + 30 * 6e4).toISOString() }; save(root, st, "allow"); return { handled: true, note: `the human allowed, for 30 minutes: "${m[1].trim()}". do exactly that, nothing broader, and report the result (tx hash, url).` }; }
  if ((m = t.match(/^replan\s+(.+)$/is))) {
    const back = ["build", "freeze"].includes(st.phase) ? "plan" : st.phase;
    st.phase = back; st.gate = null; st.autoPlan = false; st.history.push({ at: now(), phase: back, why: "replan: " + m[1] }); save(root, st, "replan");
    return { handled: true, note: `the human reopened the plan ("${m[1].trim()}"). say what this costs on the clock in one line, draft the change in docs/PLAN.md and checks/, then propose the plan gate again.` };
  }
  if ((m = t.match(/^unfreeze\s+(.+)$/is)) && st.phase === "freeze") {
    st.phase = "build"; st.unfrozenUntil = new Date(Date.now() + 2 * 3.6e6).toISOString(); st.waivers.push({ at: now(), gate: "freeze", why: m[1] });
    st.history.push({ at: now(), phase: "build", why: "unfreeze 2h: " + m[1] }); save(root, st, "unfreeze");
    return { handled: true, note: `the human unfroze the app for 2 hours ("${m[1].trim()}"). fix only that, then the freeze returns on its own.` };
  }
  if ((m = t.match(/^jump\s+(triage|idea|plan|build|freeze)\s+(.+)$/is))) {
    const to = m[1].toLowerCase(); st.waivers.push({ at: now(), gate: `jump to ${to}`, why: m[2] }); st.gate = null; st.phase = to;
    if (to === "build") { st.buildStart ||= now(); st.freezeAt ||= freezeTime(st, st.buildStart); st.locked ||= lockList(root);
      if (st.freezeAt && Date.now() >= Date.parse(st.freezeAt)) st.unfrozenUntil = new Date(Date.now() + 2 * 3.6e6).toISOString(); }
    st.history.push({ at: now(), phase: to, why: "jump: " + m[2] }); save(root, st, "jump by the human");
    return { handled: true, note: `the human jumped to ${to.toUpperCase()} ("${m[2].trim()}"), waiving the gates in between. it's logged and shows on every card. follow the ${to} card.` };
  }
  if ((m = t.match(/^my idea:\s*(.+)$/is)) && st.phase === "idea") { // the human's own idea: the pick, no ideation needed
    st.gate = { name: "idea", options: [m[1].trim()], proposed: now() };
    return pass(root, st, st.gate, { choice: "human's own", text: m[1].trim() });
  }
  if (!st.gate) return { handled: false };
  const g = st.gate;
  if (g.name === "enter") {
    if (low === "enter") return pass(root, st, g, { choice: "enter", text: g.options[0] });
    if (low === "skip" || (m = t.match(/^skip:\s*(.+)$/is))) return pass(root, st, g, { choice: "skip", text: "skip: " + (m ? m[1] : g.options[1] || "") });
    return { handled: false, note: `the enter gate is open and the human's message isn't one of its replies ("enter" or "skip"), so nothing was decided. answer what they said, then show the gate card again.` };
  }
  if ((m = t.match(/^waive:\s*(.+)$/is))) { st.waivers.push({ at: now(), gate: g.name, why: m[1] }); return pass(root, st, g, { choice: "waived", text: "waived: " + m[1] }); }
  if (["more", "none", "no"].includes(low)) {
    st.decisions.push({ at: now(), gate: g.name, choice: low, options: g.options }); st.gate = null; save(root, st, `gate ${g.name}: ${low}`);
    return { handled: true, note: `the human answered "${low}" at the ${g.name} gate: none of the options. ask one short question about why if it isn't obvious, then propose new options with the gate command.` };
  }
  const opts = g.options || [];
  let pick = null;
  const WORD = { plan: "approve", film: "approve", submit: "submit" }[g.name];
  if (g.name === "idea" && /^\d$/.test(low) && opts[+low - 1]) pick = { choice: low, text: opts[+low - 1] };
  else if (WORD && low === WORD) pick = { choice: WORD, text: opts[0] || WORD };
  if (!pick) return { handled: false, note: `a gate is open (${g.name}) and the human's message isn't one of its replies, so nothing was approved. answer what they said, then show the gate card again.` };
  return pass(root, st, g, pick);
}

// a short event (4 days or less, opening to deadline): the human's idea pick also approves the plan
export const isShort = (st) => !!st.deadline && Date.parse(st.deadline) - Date.parse(st.opens || st.created) <= 4 * 864e5;
export function passGate(root, st, g, pick) { return pass(root, st, g, pick); }
function pass(root, st, g, pick) {
  st.decisions.push({ at: now(), gate: g.name, choice: pick.choice, text: pick.text });
  st.gate = null;
  if (g.name === "film") { st.filmApproved = pick.text; save(root, st, "film storyboard approved by the human");
    return { handled: true, note: `THE HUMAN APPROVED THE FILM STORYBOARD (${pick.choice}: ${pick.text}). film/ and video/ are open. one render for their review, then fixes only.` }; }
  if (g.name === "idea") { st.idea = pick.text; st.autoPlan = isShort(st); }
  if (g.name === "enter" && pick.choice === "skip") { st.phase = "submitted"; st.skipped = true; }
  else st.phase = NEXT[g.name] || st.phase;
  if (st.phase === "build") { st.buildStart ||= now(); st.freezeAt = freezeTime(st, st.buildStart); st.locked = lockList(root); }
  st.history.push({ at: now(), phase: st.phase, why: `gate ${g.name}: ${pick.choice}` });
  save(root, st, `gate ${g.name} passed by the human: ${pick.choice}`);
  if (g.name === "idea" && st.autoPlan) return { handled: true, note: `THE HUMAN PICKED THE IDEA ("${pick.choice}": ${pick.text}). this is a short event, so the pick also approves the plan: write docs/PLAN.md and checks/journey.mjs now (the plan card), prove the checks fail on a blank url, then run the plan gate command. it passes at once, locks them and starts the build. show the human the journey table in one message as you start.` };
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
  if (st.gate) L.push(`OPEN GATE: ${st.gate.name}. waiting for the human's reply: ${replyHint(st.gate)}. options as recorded: ${st.gate.options.map((o, i) => (st.gate.name === "idea" ? `${i + 1}) ` : "· ") + o).join(" ")}. you cannot pass it; only their message can.`);
  if (st.idea) L.push(`locked idea: ${st.idea}`);
  { const o = otherOpen(root); if (o.length) L.push(`other open entries (each in its own folder and thread; work only on this one here): ${o.join(" · ")}${st.phase === "triage" ? ". at triage: budget this entry's hours against them (steps/1-triage.md, clashes)" : ""}.`); }
  if (st.rules.length) L.push(`the human's standing rules (obey every one): ${st.rules.map((r) => "· " + r.text).join(" ")}`);
  if (st.waivers.length) L.push(`waived gates (list them in the readme check): ${st.waivers.map((w) => `${w.gate} ("${w.why}")`).join(", ")}`);
  if (st.allow && Date.parse(st.allow.until) > Date.now()) L.push(`allowed by the human until ${st.allow.until}: ${st.allow.text}`);
  L.push(`money, transfers and publishing wait for the human's "allow: <what>". work a phase doesn't allow waits for its gate: if the human asks for it, tell them the override they type themselves: "jump build <why>" for app code and screens (logged). you can't run it for them. never route around a block.`);
  for (const e of extra) L.push(e);
  const BOX = { triage: 1.5, idea: 3, plan: 1.5 }[st.phase];
  const since = Date.parse((st.history.filter((h) => h.phase === st.phase).pop() || {}).at || st.created);
  if (BOX && !st.gate && Date.now() - since > BOX * 3.6e6) L.push(`⏱ ${st.phase} has run ${((Date.now() - since) / 3.6e6).toFixed(1)}h (timebox ${BOX}h). stop exploring: propose the ${GATE_OF[st.phase]} gate now with what you have.`);
  if (st.phase === "plan" && st.autoPlan) L.push("SHORT EVENT: the human's idea pick already approved this plan. write docs/PLAN.md and checks/journey.mjs, prove the checks fail on a blank url, then run the plan gate command: it passes at once and the build starts. don't wait for 'approve'.");
  const BOOK = dirname(HERE);
  try { L.push("", readFileSync(join(CARDS, st.phase + ".md"), "utf8").trim().replace(/(^|[\s(`])((?:steps|templates)\/)/g, `$1${BOOK}/$2`).replace(/`hack\.mjs /g, "`node " + HACK + " ").replace(/node <rails>\/hack\.mjs/g, "node " + HACK)); } catch {}
  L.push("", `commands (bash): node ${HACK} gate <name> "<option 1>" "<option 2>" … · set deadline|opens|title <value> --source <url> · status · report`);
  L.push(`start every reply with one status line: [${st.phase} · ${c ? c.pct + "% · " + c.left : "no deadline"}${st.gate ? " · gate " + st.gate.name + " open" : ""}]`);
  return L.join("\n");
}
// every open entry on this machine, for the board and the card. a stale entry with no deadline drops off after 72h
export function openEntries() {
  try { const a = JSON.parse(readFileSync(ACTIVE, "utf8"));
    return Object.entries(a).map(([r, e]) => { let s = null; try { s = JSON.parse(readFileSync(join(r, ".hack", "state.json"), "utf8")); } catch {} return { root: r, e, s }; })
      .filter(({ e, s }) => s && s.phase !== "submitted" && (s.deadline ? Date.parse(s.deadline) > Date.now() : Date.now() - Date.parse(e.updated || 0) < 72 * 3.6e6))
      .sort((x, y) => Date.parse(x.s.deadline || "9999") - Date.parse(y.s.deadline || "9999")); } catch { return []; }
}
export function boardLines(here) {
  const rows = openEntries();
  if (!rows.length) return ["no open entries."];
  return rows.map(({ root: r, s }) => { const c = clock(s);
    return `${r === here ? "▶ " : "  "}${s.event?.title || s.event?.url || r} · ${s.phase}${c ? " · " + c.pct + "% · " + c.left : ""}${s.gate ? ` · WAITING ON YOU: ${s.gate.name} gate (${replyHint(s.gate)})` : ""} · ${r}`; });
}
function otherOpen(root) {
  return openEntries().filter((x) => x.root !== root).map(({ s }) => { const c = clock(s);
    return `${s.event?.title || s.event?.url || "?"} (${s.phase}${c ? ", " + c.left : ""}${s.gate ? ", " + s.gate.name + " gate waiting on the human" : ""})`; });
}
export const replyHint = (g) => ({ enter: "enter · skip", idea: g.options.map((_, i) => i + 1).join(" · ") + " · more · waive: <why>", plan: "approve · no · waive: <why>", film: "approve · no", submit: "submit · no" }[g.name] || "approve · no");

// one snapshot per tool call, so parallel shell commands don't overwrite each other's
const snapFile = (root, id) => join(root, ".hack", "snaps", (id ? String(id).replace(/[^\w-]/g, "_") : "last") + ".json");

// ---------- the one entry point every adapter calls ----------
// ev: { kind: "prompt"|"session"|"pre_write"|"pre_shell"|"post_shell", cwd, text?, paths?, command?, source? }
// returns { context?: string, deny?: string }
export function handle(ev) {
  const cwd = ev.cwd || process.cwd();
  if (ev.kind === "prompt") ev = { ...ev, text: userText(ev.text) };
  let root = findRoot(cwd), restored = false;
  if (!root) { const r = findDeleted(cwd); if (r) { mkdirSync(join(r, ".hack"), { recursive: true }); writeFileSync(join(r, ".hack", "state.json"), readFileSync(join(BACKUPS, key(r) + ".json"))); root = r; restored = true; log(r, { ev: "restored_from_backup" }); } }
  if (!root && ev.kind === "prompt" && isHumanText(ev.text)) {
    const url = startUrl(ev.text);
    if (url) {
      let at = cwd; try { at = git(cwd, ["rev-parse", "--show-toplevel"]); } catch {}
      try { const st = create(at, url); return { context: card(at, st, false, [`the human started a new event with ${url}. the rails created .hack/state.json in ${at}.`]) }; }
      catch (e) { return { context: `hackathon rails: could not start the event here (${e.message}). ask the human for a project folder (for example ~/hacks/<event>), and tell them to send the start message again from a session opened there.` }; }
    }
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
    if (isHumanText(ev.text) && !ev.replay) {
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
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase }); return { deny: `hackathon rails: ${r.why}${override(st, r.why)}` }; }
    }
    return {};
  }
  if (ev.kind === "pre_shell") {
    const cmd = String(ev.command || "");
    if (SCAFFOLD.test(cmd) && ["triage", "idea", "plan"].includes(st.phase)) { log(root, { ev: "blocked", via: "scaffold", cmd: cmd.slice(0, 200) }); return { deny: `hackathon rails: scaffolding the app waits for the plan gate (phase is ${st.phase.toUpperCase()}). sponsor tests go in spike/ as scripts.${override(st)}` }; }
    if (RENDER.test(cmd) && !st.filmApproved && !/media\/one-take\./.test(cmd)) { log(root, { ev: "blocked", via: "render", cmd: cmd.slice(0, 200) }); return { deny: `hackathon rails: rendering the film waits for the human's storyboard. write docs/FILM.md, then propose: node ${HACK} gate film "<storyboard in one line>". a rough safety recording may go to media/one-take.mp4.` }; }
    if (FENCE.test(cmd) && !(st.allow && Date.parse(st.allow.until) > Date.now())) { log(root, { ev: "blocked", via: "fence", cmd: cmd.slice(0, 200) }); return { deny: `hackathon rails: this spends money, moves value or publishes. it waits for the human: ask them to reply "allow: <exactly what>" (valid 30 minutes).` }; }
    for (const p of shellTargets(cmd)) {
      const r = canWrite(root, st, p, cwd, base);
      if (!r.ok) { log(root, { ev: "blocked", path: r.rel, phase: st.phase, via: "shell" }); return { deny: `hackathon rails: ${r.why} (writing it through the shell is the same thing.)${override(st, r.why)}` }; }
    }
    if (/\bgit\s+(commit|am|apply|cherry-pick|merge|rebase|stash\s+(pop|apply))\b/.test(cmd)) {
      const bad = dirtyViolations(root, base, st);
      if (bad.length) { log(root, { ev: "blocked", via: "git", files: bad.slice(0, 10) }); return { deny: `hackathon rails: in phase ${st.phase.toUpperCase()} this would commit ${bad.slice(0, 5).join(", ")}, which the phase doesn't allow. those files wait for their gate.${override(st)}` }; }
    }
    try { let head = ""; try { head = git(base, ["rev-parse", "HEAD"]); } catch {} mkdirSync(join(root, ".hack", "snaps"), { recursive: true }); writeFileSync(snapFile(root, ev.id), JSON.stringify({ dirty: dirtyViolations(root, base, st), head })); } catch {}
    return {};
  }
  if (ev.kind === "post_shell") {
    let snap = null; try { snap = JSON.parse(readFileSync(snapFile(root, ev.id), "utf8")); if (ev.id) rmSync(snapFile(root, ev.id), { force: true }); } catch {}
    const before = new Set([...(snap ? snap.dirty : []), ...(st.allowedDirty || [])]);
    const bad = dirtyViolations(root, base, st).filter((p) => !before.has(p));
    let top = base; try { top = git(base, ["rev-parse", "--show-toplevel"]); } catch {}
    const say = [];
    // a write and a commit in one command leaves nothing dirty: compare HEAD with the snapshot instead
    if (snap && snap.head) {
      let changed = []; try { changed = git(base, ["diff", "--name-only", snap.head, "HEAD"]).split("\n").filter(Boolean).filter((p) => !/(^|\/)\.hack\//.test(p) && !canWrite(root, st, join(top, p), top, base, true).ok); } catch {}
      if (changed.length) { log(root, { ev: "shell_write", via: "commit", files: changed.slice(0, 20), phase: st.phase }); say.push(`⚠ hackathon rails: a commit just added ${changed.slice(0, 6).join(", ")} in phase ${st.phase.toUpperCase()}. tell the human in one line and undo it (git revert).${override(st)} logged.`); }
    }
    if (bad.length) {
      const q = quarantine(root, top, bad);
      log(root, { ev: "shell_write", files: bad.slice(0, 20), phase: st.phase, quarantined: q.dir });
      say.push(`⚠ hackathon rails: in phase ${st.phase.toUpperCase()} the shell wrote ${q.moved.slice(0, 8).join(", ")}${q.moved.length > 8 ? " …" : ""}. the rails moved it to ${q.dir}/ (nothing is lost). that work waits for its gate.${override(st)}`);
    }
    return say.length ? { context: say.join("\n") } : {};
  }
  return {};
}
