#!/usr/bin/env node
// rails/hack.mjs: what the agent may do to the rails. it can propose a gate, set facts before the plan
// is approved, and read status or the report. there is no approve command: only the human's reply does that.
import { findRoot, load, save, card, clock, VERSION, GATE_OF, replyHint, boardLines, passGate, isShort } from "./core.mjs";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const [cmd, ...args] = process.argv.slice(2);
const root = findRoot(process.cwd());
const die = (m) => { console.error(m); process.exit(1); };
if (!cmd || cmd === "help") { console.log(`hackathon rails ${VERSION}\n  gate <enter|idea|plan|film|submit> "<option>" ["<option>" …]\n  set <deadline|opens|title> <value> --source <url>\n  status\n  board\n  report`); process.exit(0); }
if (cmd === "board") { console.log("open entries, soonest deadline first:\n" + boardLines(findRoot(process.cwd())).join("\n")); process.exit(0); }
if (!root) die("no .hack/state.json here. the human starts an event by typing: hack <event link>");
const { st, tampered } = load(root);

if (cmd === "status") { console.log(card(root, st, tampered)); process.exit(0); }

if (cmd === "gate") {
  let [name, ...options] = args;
  if (name === "film") { if (!["build", "freeze"].includes(st.phase)) die("the film gate opens in build or freeze, after the journey works."); if (!existsSync(join(root, "docs/FILM.md"))) die("write the storyboard in docs/FILM.md first (scenes, voice, music, length against the rules)."); }
  else if (GATE_OF[st.phase] !== name) die(`the ${name} gate isn't the next one. phase is ${st.phase}; the next gate is ${GATE_OF[st.phase] || "none (build ends at the freeze)"}.`);
  if (!options.length) die("give the human at least one option.");
  if (options.some((o) => o.length > 280)) die("each option is one line a phone can show (under 280 characters).");
  if (name === "enter") {
    if (!st.deadline || !st.opens) die("set the official deadline and opening time first (hack.mjs set deadline|opens <ISO UTC> --source <url>). no opening time published? use 00:00 UTC on the opening date and say so.");
    if (!existsSync(join(root, "docs/BRIEF.md"))) die("write docs/BRIEF.md first: rules and form fields verbatim, disqualifiers, prize map, judges, the room.");
    { // the enter gate needs the human's six answers and the disqualifiers on paper, not just in chat
      const brief = readFileSync(join(root, "docs/BRIEF.md"), "utf8");
      const section = (h) => { const m = brief.match(new RegExp(`^##\\s*${h}[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, "im")); return m ? m[1].replace(/<!--[\s\S]*?-->/g, "").trim() : ""; };
      // a line counts when it has the answer, not just the template's label: text after the colon, and no <placeholder>
      const filled = (txt, needColonText = true) => txt.split("\n").filter((l) => /^\s*(?:[-*]|\d+[.)])\s*\S/.test(l) && !/<[^>]+>/.test(l) && (!needColonText || !l.includes(":") || /:\s*\S/.test(l.slice(l.indexOf(":")))));
      const answers = section("the human's answers");
      if (filled(answers).length < 6) die("docs/BRIEF.md needs '## the human's answers': all six triage answers from the human, one per line (hours, accounts, open entries, money, team, decided). ask them if you don't have them.");
      if (!filled(section("disqualifiers"), false).length) die("docs/BRIEF.md needs '## disqualifiers' filled from the rules (submission count, payout limits, repo/video rules, required posts). write 'none found in <rules url>' if there are none.");
    }
    const src = (st.facts || []).filter((f) => f.field === "deadline").pop()?.source;
    options = options.map((o, i) => (i === 0 ? `${o} · deadline ${st.deadline} (${src})` : o));
  }
  if (name === "idea" && options.length < 2) die("give the human 2–3 options to choose from.");
  if (name === "idea") { // ideas start from taste and volume, and the human judges launch posts, not tables
    const f = join(root, "docs/IDEAS.md");
    if (!existsSync(f)) die("write docs/IDEAS.md from templates/IDEAS.md first (taste, seeds, launch posts). steps/2-idea.md has the method.");
    const txt = readFileSync(f, "utf8");
    const sec = (h) => { const m = txt.match(new RegExp(`^##\\s*${h}[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, "im")); return m ? m[1].replace(/<!--[\s\S]*?-->/g, "").trim() : ""; };
    const lines = (t) => t.split("\n").filter((l) => /^\s*(?:[-*]|\d+[.)])\s*\S/.test(l) && !/<[^>]+>/.test(l));
    const taste = lines(sec("taste")).length, seeds = lines(sec("seeds")).length;
    const posts = sec("launch posts").split(/^###\s+/m).slice(1).filter((p) => !/<[^>]+>/.test(p.split("\n")[0]) && p.split("\n").slice(1).join(" ").replace(/<[^>]+>/g, "").trim().length >= 150).length;
    const miss = [];
    if (taste < 3) miss.push(`## taste has ${taste} past winners (need 3+, aim for 5 and 2 that didn't place)`);
    if (seeds < 20) miss.push(`## seeds has ${seeds} (need 20+, aim for 30, from 2+ model families)`);
    if (posts < options.length) miss.push(`## launch posts has ${posts} written posts (need one per option: a ### poster line, then the first-person post, 150+ characters)`);
    if (miss.length) die("the idea gate needs the work in docs/IDEAS.md first:\n- " + miss.join("\n- ") + "\nsteps/2-idea.md §0–4. the human can still reply 'waive: <why>' to skip it.");
  }
  if (name === "plan") { for (const f of ["docs/PLAN.md", "checks/journey.mjs"]) if (!existsSync(join(root, f))) die(`${f} is missing. the plan gate approves a written journey and its checks.`);
    if (st.autoPlan) { // short event: the human's idea pick was the approval
      const g = { name: "plan", options, proposed: new Date().toISOString() };
      passGate(root, st, g, { choice: "approved with the idea pick (short event)", text: options[0] });
      console.log(`plan approved with the human's idea pick (an event of 4 days or less). docs/PLAN.md and checks/ are locked; phase is BUILD. tell the human in one message: the journey table, the deploy target, and that "replan <why>" reopens it.`);
      process.exit(0); } }
  if (name === "submit") {
    const pf = join(root, "scripts/preflight.mjs");
    if (!existsSync(pf)) die("copy templates/preflight.mjs to scripts/ and make it pass first.");
    const r = spawnSync("node", [pf], { cwd: root, encoding: "utf8" });
    if (r.status !== 0) die(`preflight has blocking lines; fix them before the submit gate:\n${(r.stdout || "").split("\n").slice(-15).join("\n")}`);
    const sb = join(root, "scripts/status.mjs");
    if (existsSync(sb)) { const b = spawnSync("node", [sb], { cwd: root, encoding: "utf8" });
      if (b.status !== 0) die(`the status board isn't green (scripts/status.mjs exit ${b.status}); the journey must pass on the live url before the submit gate:\n${(b.stdout || "").split("\n").slice(-15).join("\n")}`); }
  }
  if (st.gate) (st.reproposed ||= []).push({ at: new Date().toISOString(), gate: st.gate.name, was: st.gate.options });
  st.gate = { name, options, proposed: new Date().toISOString() };
  save(root, st, `gate ${name} proposed by the agent`);
  // only idea options are numbered: digits pick an idea and nothing else
  const note = name === "idea" && isShort(st) ? "\n(short event: your pick also approves its plan, and the build starts.)" : "";
  const opts = name === "idea" ? options.map((o, i) => `${i + 1}  ${o}`).join("\n") : options.map((o) => `· ${o}`).join("\n");
  console.log(`gate ${name} is open. end your reply with this card, exactly, and stop until the human answers:\n\nGATE ${name} · ${clock(st)?.pct ?? "?"}%\n${opts}${note}\nreply: ${replyHint(st.gate)}`);
  process.exit(0);
}

if (cmd === "set") {
  const [field, value] = args; const si = args.indexOf("--source"); const source = si > -1 ? args[si + 1] : null;
  if (!["deadline", "opens", "title"].includes(field)) die("set deadline|opens|title");
  if (["build", "freeze", "submitted"].includes(st.phase)) die(`the plan is approved; ${field} can only change after the human replies "replan <why>".`);
  if (field !== "title") {
    if (isNaN(Date.parse(value)) || !/(Z|[+-]\d\d:?\d\d)$/.test(value)) die("use an ISO time with a timezone, e.g. 2026-12-18T01:00:00Z");
    if (!source || !/^https?:\/\//.test(source)) die("give the --source url where the official time is written");
    if (field === "deadline" && Date.parse(value) < Date.now()) die("that deadline is in the past.");
    if (field === "opens" && st.deadline && Date.parse(value) >= Date.parse(st.deadline)) die("the opening must be before the deadline.");
  }
  if (field === "title") st.event.title = value; else st[field] = new Date(Date.parse(value)).toISOString();
  (st.facts ||= []).push({ at: new Date().toISOString(), field, value, source });
  save(root, st, `set ${field}`);
  console.log(`${field} set to ${value}${source ? " (source " + source + ")" : ""}. the human sees it on the enter gate.`);
  process.exit(0);
}

if (cmd === "report") {
  const f = join(root, ".hack", "log.jsonl");
  const ev = existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } }) : [];
  const count = (k) => ev.filter((e) => e.ev === k).length;
  console.log(`rails report · ${st.event.title || st.event.url} · rails ${st.rails}`);
  console.log(`cards injected: ${count("prompt")} prompts (${ev.filter((e) => e.ev === "prompt" && e.human).length} from the human), ${count("session")} session starts/compactions`);
  console.log(`edits blocked: ${count("blocked")} · shell writes quarantined: ${count("shell_write")} · state tampering seen: ${count("tampered")} · gates re-proposed while open: ${(st.reproposed || []).length}`);
  console.log(`phases:`); for (const h of st.history) console.log(`  ${h.at}  ${h.phase}${h.why ? "  (" + h.why + ")" : ""}`);
  console.log(`decisions:`); for (const d of st.decisions) console.log(`  ${d.at}  ${d.gate} = ${d.choice}${d.text ? "  " + d.text : ""}`);
  if (st.waivers.length) { console.log(`waivers:`); for (const w of st.waivers) console.log(`  ${w.at}  ${w.gate}: ${w.why}`); }
  if (st.rules.length) { console.log(`standing rules:`); for (const r of st.rules) console.log(`  ${r.at}  ${r.text}`); }
  process.exit(0);
}
die(`unknown command ${cmd}`);
