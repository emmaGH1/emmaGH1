#!/usr/bin/env node
// rails/hack.mjs: what the agent may do to the rails. it can propose a gate, set facts before the plan
// is approved, and read status or the report. there is no approve command: only the human's reply does that.
import { findRoot, load, save, card, clock, log, VERSION, PHASES } from "./core.mjs";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [cmd, ...args] = process.argv.slice(2);
const root = findRoot(process.cwd());
const die = (m) => { console.error(m); process.exit(1); };
if (!cmd || cmd === "help") { console.log(`hackathon rails ${VERSION}\n  gate <enter|idea|plan|film|submit> "<option>" ["<option>" …]\n  set <deadline|opens|title> <value> --source <url>\n  status\n  report`); process.exit(0); }
if (!root) die("no .hack/state.json here. the human starts an event by typing: hack <event link>");
const { st, tampered } = load(root);
const GATE_OF = { triage: "enter", idea: "idea", plan: "plan", freeze: "submit", build: "submit" };

if (cmd === "status") { console.log(card(root, st, tampered)); process.exit(0); }

if (cmd === "gate") {
  const [name, ...options] = args;
  if (name === "film") { if (!["build", "freeze"].includes(st.phase)) die("the film gate opens in build or freeze, after the journey works."); }
  else if (GATE_OF[st.phase] !== name) die(`the ${name} gate isn't the next one. phase is ${st.phase}; the next gate is ${GATE_OF[st.phase] || "none"}.`);
  if (name === "enter" && !st.deadline) die("set the official deadline first: hack.mjs set deadline <ISO UTC> --source <url>");
  if (name === "idea" && options.length < 2) die("give the human 2–3 options to choose from.");
  if (options.some((o) => o.length > 280)) die("each option is one line a phone can show (under 280 characters).");
  st.gate = { name, options, proposed: new Date().toISOString(), open: true };
  save(root, st, `gate ${name} proposed by the agent`);
  const opts = options.length > 1 ? options.map((o, i) => `${i + 1}  ${o}`).join("\n") : options[0] || "";
  console.log(`gate ${name} is open. end your reply with this card, exactly, and stop working until the human answers:\n\nGATE ${name} · ${clock(st)?.pct ?? "?"}%\n${opts}\nreply ${options.length > 1 ? options.map((_, i) => i + 1).join(" · ") + " · more" : "yes · no"} · skip: <why>`);
  process.exit(0);
}

if (cmd === "set") {
  const [field, value] = args; const si = args.indexOf("--source"); const source = si > -1 ? args[si + 1] : null;
  if (!["deadline", "opens", "title"].includes(field)) die("set deadline|opens|title");
  if (["build", "freeze", "submitted"].includes(st.phase)) die(`the plan is approved; ${field} can only change after the human replies "replan <why>".`);
  if (field !== "title") { if (isNaN(Date.parse(value))) die("use an ISO time with a timezone, e.g. 2026-12-18T01:00:00Z"); if (!source) die("give the --source url where the official time is written"); }
  if (field === "title") st.event.title = value; else st[field] = new Date(Date.parse(value)).toISOString();
  (st.facts ||= []).push({ at: new Date().toISOString(), field, value, source });
  save(root, st, `set ${field}`);
  console.log(`${field} set to ${value}${source ? " (source " + source + ")" : ""}. the human confirms it at the enter gate.`);
  process.exit(0);
}

if (cmd === "report") {
  const f = join(root, ".hack", "log.jsonl");
  const ev = existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
  const count = (k) => ev.filter((e) => e.ev === k).length;
  console.log(`rails report · ${st.event.title || st.event.url} · rails ${st.rails}`);
  console.log(`cards injected: ${count("prompt")} prompts (${ev.filter((e) => e.ev === "prompt" && e.human).length} from the human), ${count("session")} session starts/compactions`);
  console.log(`edits blocked: ${count("blocked")} · shell writes flagged: ${count("shell_write")} · state tampering seen: ${count("tampered")}`);
  console.log(`phases:`); for (const h of st.history) console.log(`  ${h.at}  ${h.phase}${h.why ? "  (" + h.why + ")" : ""}`);
  console.log(`decisions:`); for (const d of st.decisions) console.log(`  ${d.at}  ${d.gate} = ${d.choice}${d.text ? "  " + d.text : ""}`);
  if (st.waivers.length) { console.log(`waivers:`); for (const w of st.waivers) console.log(`  ${w.at}  ${w.gate}: ${w.why}`); }
  if (st.rules.length) { console.log(`standing rules:`); for (const r of st.rules) console.log(`  ${r.at}  ${r.text}`); }
  process.exit(0);
}
die(`unknown command ${cmd}`);
