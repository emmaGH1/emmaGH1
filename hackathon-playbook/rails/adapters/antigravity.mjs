#!/usr/bin/env node
// rails/adapters/antigravity.mjs: the antigravity adapter (hooks.json in ~/.gemini/config/ and in each T3 profile's config/).
// antigravity has no prompt hook: PreInvocation fires before every model call and carries lastUserInput.
//   invocationNum 0  → the human's new message: run the prompt event, inject the card as a system message.
//   invocationNum >0 → only deliver notes left by PostToolUse (antigravity can't append to a tool result).
// PreToolUse answers {"decision":"deny"} to block, and prints nothing otherwise, so the user's own permission mode is kept.
// never fails a session: any error exits 0 with nothing printed.
import { readFileSync, existsSync, rmSync, mkdirSync, appendFileSync } from "node:fs";
import { join, resolve, isAbsolute } from "node:path";
import { homedir } from "node:os";
const STATE = process.env.HACKGATE_STATE || join(homedir(), ".hackgate-state");
let out = null;
// antigravity sometimes passes argument values JSON-encoded ("\"ls\"")
const val = (v) => { if (typeof v === "string" && /^".*"$/s.test(v)) { try { return JSON.parse(v); } catch {} } return v; };
const sys = (text) => ({ injectSteps: [{ systemMessage: { systemMessage: text } }] });
try {
  const ev = JSON.parse(readFileSync(0, "utf8") || "{}");
  const { handle } = await import("../core.mjs");
  const name = ev.hookEventName, cwd = ev.cwd || (ev.workspacePaths || [])[0] || process.cwd();
  const pending = join(STATE, "pending", String(ev.conversationId || "none").replace(/[^\w-]/g, "_") + ".txt");
  const args = Object.fromEntries(Object.entries((ev.toolCall || {}).args || {}).map(([k, v]) => [k, val(v)]));
  const tool = (ev.toolCall || {}).name || "";
  if (name === "PreInvocation") {
    const notes = []; if (existsSync(pending)) { notes.push(readFileSync(pending, "utf8").trim()); rmSync(pending, { force: true }); }
    if (Number(ev.invocationNum || 0) === 0) { const r = handle({ kind: "prompt", cwd, text: ev.lastUserInput || "" }); if (r.context) notes.unshift(r.context); }
    if (notes.filter(Boolean).length) out = sys(notes.filter(Boolean).join("\n\n"));
  } else if (name === "SessionStart") {
    const r = handle({ kind: "session", cwd, source: "startup" });
    if (r.context) out = sys(r.context);
  } else if (name === "PreToolUse" && tool === "run_command") {
    const r = handle({ kind: "pre_shell", cwd: args.Cwd || cwd, command: args.CommandLine || "" });
    if (r.deny) out = { decision: "deny", reason: r.deny };
  } else if (name === "PreToolUse") {
    const paths = ["Path", "TargetFile", "AbsolutePath", "FilePath", "file_path", "path"].map((k) => args[k]).filter((p) => typeof p === "string" && p)
      .map((p) => (isAbsolute(p) ? p : resolve(cwd, p)));
    if (paths.length && !/^(read_file|view_file|list_dir|grep_search|find_by_name)$/.test(tool)) {
      const r = handle({ kind: "pre_write", cwd, paths });
      if (r.deny) out = { decision: "deny", reason: r.deny };
    }
  } else if (name === "PostToolUse" && tool === "run_command") {
    const r = handle({ kind: "post_shell", cwd: args.Cwd || cwd });
    if (r.context) { mkdirSync(join(STATE, "pending"), { recursive: true }); appendFileSync(pending, r.context + "\n"); }
    out = {};
  }
} catch (e) {
  out = null;
  try { mkdirSync(STATE, { recursive: true }); appendFileSync(join(STATE, "errors.log"), `${new Date().toISOString()} antigravity ${e && e.stack || e}\n`); } catch {}
}
if (out) process.stdout.write(JSON.stringify(out));
process.exit(0);
