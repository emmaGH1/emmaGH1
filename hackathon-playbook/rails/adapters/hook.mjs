#!/usr/bin/env node
// rails/adapters/hook.mjs: the claude code and codex adapter (both send the same hook JSON on stdin).
// usage in settings: node ~/.hackgate/adapters/hook.mjs
// never fails a session: any error exits 0 with nothing printed.
import { readFileSync } from "node:fs";
let out = {};
try {
  const ev = JSON.parse(readFileSync(0, "utf8") || "{}");
  const { handle, patchPaths } = await import("../core.mjs");
  const name = ev.hook_event_name, cwd = ev.cwd || process.cwd(), ti = ev.tool_input || {};
  if (name === "UserPromptSubmit") {
    const r = handle({ kind: "prompt", cwd, text: ev.prompt });
    if (r.context) out = { hookSpecificOutput: { hookEventName: name, additionalContext: r.context } };
  } else if (name === "SessionStart") {
    const r = handle({ kind: "session", cwd, source: ev.source });
    if (r.context) out = { hookSpecificOutput: { hookEventName: name, additionalContext: r.context } };
  } else if (name === "PreToolUse" && /^(Bash|shell|exec_command)$/.test(ev.tool_name || "")) {
    const r = handle({ kind: "pre_shell", cwd, command: ti.command, id: ev.tool_use_id });
    if (r.deny) out = { hookSpecificOutput: { hookEventName: name, permissionDecision: "deny", permissionDecisionReason: r.deny } };
  } else if (name === "PreToolUse") {
    const paths = ev.tool_name === "apply_patch" ? patchPaths(ti.command || ti.patch || ti.input)
      : [ti.file_path, ti.notebook_path, ti.path].filter(Boolean);
    if (paths.length) {
      const r = handle({ kind: "pre_write", cwd, paths });
      if (r.deny) out = { hookSpecificOutput: { hookEventName: name, permissionDecision: "deny", permissionDecisionReason: r.deny } };
    }
  } else if (name === "PostToolUse") {
    const r = handle({ kind: "post_shell", cwd, id: ev.tool_use_id });
    if (r.context) out = { hookSpecificOutput: { hookEventName: name, additionalContext: r.context } };
  }
} catch (e) {
  out = {};
  try { const { appendFileSync, mkdirSync } = await import("node:fs"); const { join } = await import("node:path"); const { homedir } = await import("node:os");
    const d = process.env.HACKGATE_STATE || join(homedir(), ".hackgate-state"); mkdirSync(d, { recursive: true });
    appendFileSync(join(d, "errors.log"), `${new Date().toISOString()} ${e && e.stack || e}\n`); } catch {}
}
if (Object.keys(out).length) process.stdout.write(JSON.stringify(out));
process.exit(0);
