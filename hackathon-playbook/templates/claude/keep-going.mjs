#!/usr/bin/env node
// keep-going.mjs: a claude code Stop hook that keeps the build agent working between the human's check-ins.
// copy to <repo>/.claude/hooks/keep-going.mjs and add to .claude/settings.json:
//   { "hooks": { "Stop": [ { "hooks": [ { "type": "command", "command": "node .claude/hooks/keep-going.mjs" } ] } ] } }
//
// it only keeps going while docs/STATE.md has a line `run: working`. it stops on its own when:
//   - the line is missing or says anything else (the human writes `run: stop` from the phone),
//   - the status board is green (every journey step passes),
//   - it has kept the agent going KEEP_GOING_MAX times this session (default 8),
//   - the agent reports a blocker in docs/STATE.md (`blocked:` line).
// it never covers money, publishing, submitting or plan changes: those always wait for the human (SKILL.md).
// add .claude/state/ to .gitignore (it keeps a per-session round counter there).

import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const MAX = Number(process.env.KEEP_GOING_MAX ?? 8);
let input = {};
try { input = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch {}
const root = input.cwd ?? process.cwd();
const state = existsSync(join(root, "docs/STATE.md")) ? readFileSync(join(root, "docs/STATE.md"), "utf8") : "";

const allow = () => process.exit(0); // let the agent stop
if (!/^\s*run:\s*working\s*$/im.test(state)) allow();
if (/^\s*blocked:\s*\S/im.test(state)) allow();

// count rounds per session so a stuck loop ends
const dir = join(root, ".claude", "state");
mkdirSync(dir, { recursive: true });
const counter = join(dir, `keep-going-${input.session_id ?? "default"}.json`);
const n = existsSync(counter) ? JSON.parse(readFileSync(counter, "utf8")).n : 0;
if (n >= MAX) allow();

// ask the board what's next; green means done
let board = "";
try {
  board = execFileSync("node", ["scripts/status.mjs"], { cwd: root, timeout: 180_000, stdio: ["ignore", "pipe", "pipe"] }).toString();
  allow(); // exit 0 from status.mjs = every step passes and checks are approved
} catch (e) {
  board = String(e.stdout ?? "");
}
const next = (board.match(/^Next: .*$/m) ?? ["Next: read docs/STATE.md"])[0];

writeFileSync(counter, JSON.stringify({ n: n + 1 }));
process.stdout.write(JSON.stringify({
  decision: "block",
  reason: `keep going (round ${n + 1} of ${MAX}, docs/STATE.md says run: working). ${next}. one task: touch the fewest files, deploy, run node scripts/status.mjs, update docs/STATE.md and commit. if you hit the same blocker twice, write "blocked: <what>" in docs/STATE.md and stop. never spend money, publish, submit or edit docs/PLAN.md or approved checks.`,
}));
