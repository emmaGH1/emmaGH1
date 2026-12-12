#!/usr/bin/env node
// rails/install.mjs: install the playbook and its rails once, globally, for claude code, codex and pi.
//   node rails/install.mjs --dry-run     show what would change
//   node rails/install.mjs               install this version (a frozen copy, not the working tree)
//   node rails/install.mjs --uninstall   remove the hooks and the pi extension (skill links are left as they are)
// the hooks do nothing in folders without .hack/, so other projects are untouched.
import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, symlinkSync, lstatSync, readlinkSync, unlinkSync, renameSync } from "node:fs";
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

const readJSON = (f, d) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return d; } };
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

// 1. a frozen copy of this version, and ~/.hackgate pointing at its rails
if (!UN) {
  act(`copy ${BOOK} → ${REL}`, () => { mkdirSync(dirname(REL), { recursive: true }); try { execFileSync("chmod", ["-R", "u+w", REL]); } catch {} rmSync(REL, { recursive: true, force: true }); cpSync(BOOK, REL, { recursive: true, filter: (s) => !/\/(node_modules|\.git)(\/|$)/.test(s) }); });
  act(`make ${REL} read-only (so an agent can't quietly patch the rails)`, () => execFileSync("chmod", ["-R", "a-w", REL]));
  act(`link ${LINK} → ${join(REL, "rails")}`, () => { try { unlinkSync(LINK); } catch {} symlinkSync(join(REL, "rails"), LINK); });
  // 2. every agent loads the same playbook version
  for (const dir of [join(H, ".claude/skills"), join(H, ".codex/skills"), join(H, ".pi/agent/skills")]) {
    const l = join(dir, "hackathon-playbook");
    let was = "(none)"; try { was = lstatSync(l).isSymbolicLink() ? readlinkSync(l) : "(a real folder: moved aside)"; } catch {}
    act(`skill link ${l}: ${was} → ${REL}`, () => { mkdirSync(dir, { recursive: true }); try { const s = lstatSync(l); if (s.isSymbolicLink()) unlinkSync(l); else renameSync(l, l + ".before-rails-" + Date.now()); } catch {} symlinkSync(REL, l); });
  }
}

// 3. claude code: hooks in ~/.claude/settings.json
{
  const f = join(H, ".claude/settings.json"); const s = readJSON(f, {});
  s.hooks = mergeHooks(s.hooks, UN ? null : CLAUDE_HOOKS); if (!Object.keys(s.hooks).length) delete s.hooks;
  act(`${UN ? "remove" : "add"} rails hooks in ${f}`, () => writeFileSync(f, JSON.stringify(s, null, 2) + "\n"));
}

// 4. codex: hooks in ~/.codex/hooks.json, trusted by hash in config.toml
const CH = process.env.CODEX_HOME || join(H, ".codex");
{
  const f = join(CH, "hooks.json"); const s = readJSON(f, {});
  s.hooks = mergeHooks(s.hooks, UN ? null : CODEX_HOOKS); if (!Object.keys(s.hooks).length) delete s.hooks;
  act(`${UN ? "remove" : "add"} rails hooks in ${f}`, () => writeFileSync(f, JSON.stringify(s, null, 2) + "\n"));
  const cfg = join(CH, "config.toml");
  const strip = (t) => t.replace(/\n?# >>> hackathon rails[\s\S]*?# <<< hackathon rails\n?/g, "\n");
  if (UN) act(`remove rails hook trust from ${cfg}`, () => writeFileSync(cfg, strip(readFileSync(cfg, "utf8"))));
  else if (!DRY) {
    const hooks = await codexHookList(CH);
    const ours = hooks.filter((h) => h.command === HOOK && h.sourcePath === f);
    const block = `# >>> hackathon rails (written by rails/install.mjs; trusts only the rails hooks)\n` + ours.map((h) => `[hooks.state."${h.key}"]\ntrusted_hash = "${h.currentHash}"\n`).join("\n") + `# <<< hackathon rails\n`;
    writeFileSync(cfg, strip(readFileSync(cfg, "utf8")).replace(/\s*$/, "\n\n") + block);
    say(`trusted ${ours.length} rails hooks in ${cfg}`);
  } else say(`trust the rails hooks in ${cfg} (hashes read from codex app-server hooks/list)`);
}

// 5. pi: a global extension (loads even when T3 runs pi on an untrusted project)
{
  const f = join(H, ".pi/agent/extensions/hackathon-rails.ts");
  if (UN) act(`remove ${f}`, () => rmSync(f, { force: true }));
  else act(`write ${f}`, () => { mkdirSync(dirname(f), { recursive: true }); cpSync(join(RAILS, "adapters/pi.ts"), f); });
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
