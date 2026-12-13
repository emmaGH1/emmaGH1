#!/usr/bin/env node
// rails/adapters/antigravity.mjs: the antigravity adapter (hooks.json in ~/.gemini/config/ and in each T3 profile's config/).
// antigravity has no prompt hook: PreInvocation fires before every model call and carries lastUserInput.
//   invocationNum 0 → a new turn. it's the human's message only when the transcript has a new USER_INPUT step
//                     (a background task waking the agent replays the old lastUserInput: never process it twice).
//   invocationNum >0 → only deliver notes left by PostToolUse (antigravity can't append to a tool result).
// injected system messages stay in the conversation for good, so the full card goes in only when it changes.
// PreToolUse answers {"decision":"deny"} to block and prints nothing otherwise, so the user's own permission mode is kept.
// never fails a session: any error exits 0 with nothing printed.
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync, appendFileSync } from "node:fs";
import { join, resolve, isAbsolute } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
const STATE = process.env.HACKGATE_STATE || join(homedir(), ".hackgate-state");
let out = null;
const val = (v) => { if (typeof v === "string" && /^".*"$/s.test(v)) { try { return JSON.parse(v); } catch {} } return v; };
const sys = (text) => ({ injectSteps: [{ systemMessage: { systemMessage: text } }] });
const hash = (s) => createHash("sha1").update(String(s)).digest("hex");
try {
  const ev = JSON.parse(readFileSync(0, "utf8") || "{}");
  const { handle } = await import("../core.mjs");
  const name = ev.hookEventName, cwd = ev.cwd || (ev.workspacePaths || [])[0] || process.cwd();
  const conv = String(ev.conversationId || "none").replace(/[^\w-]/g, "_");
  const dir = join(STATE, "antigravity"); mkdirSync(dir, { recursive: true });
  const pending = join(dir, conv + ".notes"), memo = join(dir, conv + ".json");
  const args = Object.fromEntries(Object.entries((ev.toolCall || {}).args || {}).map(([k, v]) => [k, val(v)]));
  const tool = (ev.toolCall || {}).name || "", id = (ev.toolCall || {}).id;
  if (name === "PreInvocation") {
    const notes = []; if (existsSync(pending)) { notes.push(readFileSync(pending, "utf8").trim()); rmSync(pending, { force: true }); }
    if (Number(ev.invocationNum || 0) === 0) {
      let m = {}; try { m = JSON.parse(readFileSync(memo, "utf8")); } catch {}
      let inputs = -1; try { inputs = (readFileSync(ev.transcriptPath, "utf8").match(/"type"\s*:\s*"USER_INPUT"/g) || []).length; } catch {}
      const turnKey = `${inputs}:${hash(ev.lastUserInput || "")}`;
      const fresh = turnKey !== m.turnKey;
      const r = handle({ kind: "prompt", cwd, text: ev.lastUserInput || "", replay: !fresh });
      if (r.context) {
        // the card minus its clock lines: if nothing else changed, a one-line reminder is enough
        const lines = r.context.split("\n"), stable = hash(lines.filter((l) => !/^(clock|start every reply)/.test(l)).join("\n"));
        if (stable !== m.cardHash) { notes.unshift(r.context); m.cardHash = stable; }
        else notes.unshift(`${lines[0]}\n${lines.find((l) => /^clock/.test(l)) || ""}\n(the hackathon rails card above still holds.) ${lines.find((l) => /^start every reply/.test(l)) || ""}`);
      }
      m.turnKey = turnKey; writeFileSync(memo, JSON.stringify(m));
    }
    if (notes.filter(Boolean).length) out = sys(notes.filter(Boolean).join("\n\n"));
  } else if (name === "PreToolUse" && tool === "run_command") {
    const r = handle({ kind: "pre_shell", cwd: args.Cwd || cwd, command: args.CommandLine || "", id });
    if (r.deny) out = { decision: "deny", reason: r.deny };
  } else if (name === "PreToolUse") {
    const paths = ["Path", "TargetFile", "AbsolutePath", "FilePath", "file_path", "path"].map((k) => args[k]).filter((p) => typeof p === "string" && p)
      .map((p) => (isAbsolute(p) ? p : resolve(cwd, p)));
    if (paths.length && !/^(read_file|view_file|list_dir|grep_search|find_by_name)$/.test(tool)) {
      const r = handle({ kind: "pre_write", cwd, paths });
      if (r.deny) out = { decision: "deny", reason: r.deny };
    }
  } else if (name === "PostToolUse" && tool === "run_command") {
    const r = handle({ kind: "post_shell", cwd: args.Cwd || cwd, id });
    if (r.context) appendFileSync(pending, r.context + "\n");
    out = {};
  }
} catch (e) {
  out = null;
  try { mkdirSync(STATE, { recursive: true }); appendFileSync(join(STATE, "errors.log"), `${new Date().toISOString()} antigravity ${e && e.stack || e}\n`); } catch {}
}
if (out) process.stdout.write(JSON.stringify(out));
process.exit(0);
