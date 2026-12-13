#!/usr/bin/env node
// rails/install.mjs: install the playbook and its rails once, globally, for claude code, codex, pi and antigravity.
//   node rails/install.mjs --dry-run     show what would change
//   node rails/install.mjs               install this version (a frozen copy, not the working tree)
//   node rails/install.mjs --uninstall   remove the hooks and the pi extension (skill links are left as they are)
// the hooks do nothing in folders without .hack/, so other projects are untouched.
import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, symlinkSync, lstatSync, readlinkSync, unlinkSync, renameSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn } from "node:child_process";

const H = homedir();
const DRY = process.argv.includes("--dry-run"), UN = process.argv.includes("--uninstall");
const RAILS = dirname(fileURLToPath(import.meta.url));
const BOOK = dirname(RAILS);
const VERSION = readFileSync(join(RAILS, "VERSION"), "utf8").trim();
let rev = "nogit"; try { rev = execFileSync("git", ["-C", BOOK, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); const dirty = execFileSync("git", ["-C", BOOK, "status", "--porcelain", "--", "."], { encoding: "utf8" }).trim(); if (dirty) rev += "-dirty"; } catch {}
const REL = join(H, ".hackgate-releases", `${VERSION}-${rev}`);
const LINK = join(H, ".hackgate");
const HOOK = `node ${join(LINK, "adapters", "hook.mjs")}`;
const say = (m) => console.log((DRY ? "[dry-run] " : "") + m);
const act = (m, f) => { say(m); if (!DRY) f(); };

// a settings file that exists but doesn't parse stops the install: never overwrite what we can't read
const readJSON = (f, d) => {
  if (!existsSync(f)) return d;
  const t = readFileSync(f, "utf8"); if (!t.trim()) return d;
  try { return JSON.parse(t); } catch (e) { console.error(`stop: ${f} is not valid JSON (${e.message}). fix it by hand, then run the install again. nothing was changed there.`); process.exit(1); }
};
const STAMP = new Date().toISOString().replace(/[:.]/g, "-");
const backup = (f) => { if (existsSync(f)) { cpSync(f, `${f}.bak-${STAMP}`); say(`backup ${f}.bak-${STAMP}`); } };
const writeSafe = (f, text) => { mkdirSync(dirname(f), { recursive: true }); backup(f); writeFileSync(f + ".tmp", text); renameSync(f + ".tmp", f); };
const isOurs = (h) => JSON.stringify(h).includes(".hackgate/adapters/hook.mjs");
function mergeHooks(hooks, add) {
  hooks = hooks || {};
  for (const k of Object.keys(hooks)) { hooks[k] = hooks[k].filter((g) => !isOurs(g)); if (!hooks[k].length) delete hooks[k]; }
  if (add) for (const [k, groups] of Object.entries(add)) hooks[k] = [...(hooks[k] || []), ...groups];
  return hooks;
}
const cmd = (timeout = 10) => [{ type: "command", command: HOOK, timeout }];
const CLAUDE_HOOKS = {
  UserPromptSubmit: [{ hooks: cmd() }],
  SessionStart: [{ matcher: "startup|resume|clear|compact", hooks: cmd() }],
  PreToolUse: [{ matcher: "Write|Edit|MultiEdit|NotebookEdit|Bash", hooks: cmd() }],
  PostToolUse: [{ matcher: "Bash", hooks: cmd(20) }],
};
const CODEX_HOOKS = {
  UserPromptSubmit: [{ hooks: cmd() }],
  SessionStart: [{ hooks: cmd() }],
  PreToolUse: [{ matcher: "apply_patch|Edit|Write|Bash|shell|exec_command", hooks: cmd() }],
  PostToolUse: [{ matcher: "Bash|shell|exec_command", hooks: cmd(20) }],
};

// 0. read every file we will merge into before changing anything: a file we can't parse stops the install here
const CH = process.env.CODEX_HOME || join(H, ".codex");
const CLAUDE_SETTINGS = readJSON(join(H, ".claude/settings.json"), {});
const CODEX_HOOKS_FILE = readJSON(join(CH, "hooks.json"), {});
// antigravity: the global config, plus each T3 profile (T3 gives antigravity a private GEMINI_HOME that skips global hooks)
const T3_AG = join(H, ".t3/userdata/providers/antigravity");
const AG_DIRS = [join(H, ".gemini/config"), ...(existsSync(T3_AG) ? readdirSync(T3_AG).map((d) => join(T3_AG, d, "config")).filter((d) => existsSync(d)) : [])];
const AG_FILES = AG_DIRS.map((d) => [join(d, "hooks.json"), readJSON(join(d, "hooks.json"), {})]);

// 1. a frozen copy of this version, and ~/.hackgate pointing at its rails
if (!UN) {
  act(`copy ${BOOK} → ${REL}`, () => { mkdirSync(dirname(REL), { recursive: true }); if (existsSync(REL)) execFileSync("chmod", ["-R", "u+w", REL]); rmSync(REL, { recursive: true, force: true }); cpSync(BOOK, REL, { recursive: true, filter: (s) => !/\/(node_modules|\.git)(\/|$)/.test(s) }); });
  act(`make ${REL} read-only (so an agent can't quietly patch the rails)`, () => execFileSync("chmod", ["-R", "a-w", REL]));
  act(`link ${LINK} → ${join(REL, "rails")}`, () => { try { unlinkSync(LINK); } catch {} symlinkSync(join(REL, "rails"), LINK); });
  // 2. every agent loads the same playbook version
  for (const dir of [join(H, ".claude/skills"), join(H, ".codex/skills"), join(H, ".pi/agent/skills"), join(H, ".gemini/config/skills")]) {
    const l = join(dir, "hackathon-playbook");
    let was = "(none)"; try { was = lstatSync(l).isSymbolicLink() ? readlinkSync(l) : "(a real folder: moved aside)"; } catch {}
    act(`skill link ${l}: ${was} → ${REL}`, () => { mkdirSync(dir, { recursive: true }); try { const s = lstatSync(l); if (s.isSymbolicLink()) unlinkSync(l); else renameSync(l, l + ".before-rails-" + Date.now()); } catch {} symlinkSync(REL, l); });
  }
}

// 3. claude code: hooks in ~/.claude/settings.json
{
  const f = join(H, ".claude/settings.json"); const s = CLAUDE_SETTINGS;
  s.hooks = mergeHooks(s.hooks, UN ? null : CLAUDE_HOOKS); if (!Object.keys(s.hooks).length) delete s.hooks;
  act(`${UN ? "remove" : "add"} rails hooks in ${f}`, () => writeSafe(f, JSON.stringify(s, null, 2) + "\n"));
}

// 4. codex: hooks in ~/.codex/hooks.json, trusted by hash in config.toml
{
  const f = join(CH, "hooks.json"); const s = CODEX_HOOKS_FILE;
  s.hooks = mergeHooks(s.hooks, UN ? null : CODEX_HOOKS); if (!Object.keys(s.hooks).length) delete s.hooks;
  act(`${UN ? "remove" : "add"} rails hooks in ${f}`, () => writeSafe(f, JSON.stringify(s, null, 2) + "\n"));
  const cfg = join(CH, "config.toml");
  const strip = (t) => t.replace(/\n?# >>> hackathon rails[\s\S]*?# <<< hackathon rails\n?/g, "\n");
  const cfgText = () => (existsSync(cfg) ? readFileSync(cfg, "utf8") : "");
  if (UN) { if (existsSync(cfg)) act(`remove rails hook trust from ${cfg}`, () => writeSafe(cfg, strip(cfgText()))); }
  else if (!DRY) {
    let hooks = []; try { hooks = await codexHookList(CH); } catch (e) { say(`could not read codex hook hashes (${e.message}); codex will ask once to trust the rails hooks.`); }
    const ours = hooks.filter((h) => h.command === HOOK && h.sourcePath === f);
    const block = `# >>> hackathon rails (written by rails/install.mjs; trusts only the rails hooks)\n` + ours.map((h) => `[hooks.state."${h.key}"]\ntrusted_hash = "${h.currentHash}"\n`).join("\n") + `# <<< hackathon rails\n`;
    writeSafe(cfg, strip(cfgText()).replace(/\s*$/, "\n\n") + block);
    say(`trusted ${ours.length} rails hooks in ${cfg}${ours.length < 4 ? " (expected 4: codex will ask to trust the rest; run the install again)" : ""}. codex trusts hooks by position, so run this install again after any edit to ${f}.`);
  } else say(`trust the rails hooks in ${cfg} (hashes read from codex app-server hooks/list)`);
}

// 5. pi: a global extension (loads even when T3 runs pi on an untrusted project)
{
  const f = join(H, ".pi/agent/extensions/hackathon-rails.ts");
  if (UN) act(`remove ${f}`, () => rmSync(f, { force: true }));
  else act(`write ${f}`, () => { mkdirSync(dirname(f), { recursive: true }); cpSync(join(RAILS, "adapters/pi.ts"), f); });
}
// 6. antigravity: a named hook in hooks.json (PreInvocation carries the human's message; PreToolUse denies)
{
  const AG = `node ${join(LINK, "adapters", "antigravity.mjs")}`;
  const h = (timeout = 10) => ({ type: "command", command: AG, timeout });
  const OURS = {
    PreInvocation: [h()],
    PreToolUse: [{ matcher: "run_command|write_file|edit_file|run_workflow|.*write.*|.*edit.*|.*replace.*|.*create.*", hooks: [h()] }],
    PostToolUse: [{ matcher: "run_command", hooks: [h(20)] }],
  };
  for (const [f, s] of AG_FILES) {
    if (UN) { if (s["hackathon-rails"]) { delete s["hackathon-rails"]; act(`remove rails hooks from ${f}`, () => writeSafe(f, JSON.stringify(s, null, 2) + "\n")); } continue; }
    s["hackathon-rails"] = OURS;
    act(`add rails hooks in ${f}`, () => writeSafe(f, JSON.stringify(s, null, 2) + "\n"));
  }
}
say(UN ? "rails removed." : `rails ${VERSION} (${rev}) installed. start an event by typing: hack <event link> (or the playbook skill with a link) in a new project folder.`);

function codexHookList(home) {
  return new Promise((res, rej) => {
    const p = spawn("codex", ["app-server"], { env: { ...process.env, CODEX_HOME: home }, stdio: ["pipe", "pipe", "ignore"] });
    let buf = ""; const t = setTimeout(() => { p.kill(); rej(new Error("codex app-server timed out")); }, 30000);
    p.stdout.on("data", (d) => { buf += d; for (const l of buf.split("\n").slice(0, -1)) { try { const j = JSON.parse(l); if (j.id === 2) { clearTimeout(t); p.kill(); res(j.result.data.flatMap((x) => x.hooks)); } } catch {} } buf = buf.split("\n").pop(); });
    const send = (o) => p.stdin.write(JSON.stringify(o) + "\n");
    send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { clientInfo: { name: "rails-install", version: VERSION } } });
    send({ jsonrpc: "2.0", method: "initialized" });
    send({ jsonrpc: "2.0", id: 2, method: "hooks/list", params: { cwds: [H] } });
  });
}
