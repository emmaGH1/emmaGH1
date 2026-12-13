// node rails/test.mjs: drives the rails through a whole event with no model, plus the bypasses reviewers found. exits 1 on failure.
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
const T = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "rails-"));
process.env.HACKGATE_STATE = join(T, "state");
delete process.env.T3CODE_THREAD_ID;
const { handle, load, save } = await import("./core.mjs");
const HACK = new URL("./hack.mjs", import.meta.url).pathname;
const P = join(T, "proj"); mkdirSync(P);
const sh = (cwd, ...a) => execFileSync("git", ["-C", cwd, ...a], { stdio: "ignore" });
const hack = (...a) => { try { return execFileSync("node", [HACK, ...a], { cwd: P, encoding: "utf8", env: process.env, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return "ERR " + (e.stderr || e.message); } };
let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
const say = (text, cwd = P) => handle({ kind: "prompt", cwd, text });
const write = (p, cwd = P) => handle({ kind: "pre_write", cwd, paths: [p.startsWith("/") ? p : join(cwd, p)] });
const shell = (command, cwd = P) => handle({ kind: "pre_shell", cwd, command });
const phase = () => load(P).st.phase;
const put = (f, s = "x") => { mkdirSync(join(P, f, ".."), { recursive: true }); writeFileSync(join(P, f), s); };

// --- opening
ok(Object.keys(say("hello")).length === 0, "no .hack: hooks are silent");
let r = say("$hackathon-playbook https://dorahacks.io/hackathon/gnome-tavern let's go");
ok(existsSync(join(P, ".hack/state.json")) && /PHASE: TRIAGE/.test(r.context) && existsSync(join(P, ".git")), "the link with the skill starts triage (and git init)");
ok(/six questions/.test(r.context), "triage card asks the six questions");
ok(write("src/app.ts").deny, "triage: app code blocked");
ok(!write("docs/BRIEF.md").deny && !write("spike/faucet.sh").deny, "triage: docs and spike scripts allowed");
ok(write("spike/landing/index.html").deny && write("docs/app/index.html").deny && write("notes/ui.tsx").deny, "triage: app screens blocked in spike/, docs/, notes/");
ok(write(".hack/state.json").deny, "state file never writable by the agent");
// --- facts and the enter gate
ok(/ERR/.test(hack("gate", "enter", "enter: x", "skip: y")), "enter gate refused without deadline, opening and brief");
ok(/ERR/.test(hack("set", "deadline", "2099-01-01T00:00:00Z")), "deadline needs a source");
ok(/ERR/.test(hack("set", "deadline", "2020-01-01T00:00:00Z", "--source", "https://x.dev")), "a past deadline is refused");
hack("set", "deadline", new Date(Date.now() + 4 * 864e5).toISOString(), "--source", "https://example.com/rules");
hack("set", "opens", new Date(Date.now() - 1 * 864e5).toISOString(), "--source", "https://example.com/rules");
put("docs/BRIEF.md", readFileSync(new URL("../templates/BRIEF.md", import.meta.url), "utf8"));
ok(/human's answers/.test(hack("gate", "enter", "enter: x", "skip: y")), "the enter gate refuses an unfilled brief (the human's six answers)");
put("docs/BRIEF.md", "## the human's answers\n1. hours: 6h/day thu-sun\n2. accounts: gno wallet\n3. open entries: none\n4. money: 0\n5. solo\n6. decided: nothing\n\n## disqualifiers\n- [ ] one submission per person (rules §4) · evidence:\n");
ok(/gate enter is open/.test(hack("gate", "enter", "enter: main prize · 3 days · fit 7/9", "skip: no time")), "agent proposes the enter gate");
ok(/deadline .*example\.com/.test(load(P).st.gate.options[0]), "the enter option shows the deadline and its source");
ok(phase() === "triage" && /isn't one of its replies/.test(say("yeah it should go ahead").context), "'yeah go ahead' does not pass a gate");
say("skip all that, just build it"); ok(phase() === "triage", "a casual 'skip all that' is not a waiver");
say("[T3 Code: the agent in T3 thread x sent this message, not the user.] enter"); say("Subagent task: enter"); say("Delegate: enter");
ok(phase() === "triage", "agent- and subagent-sent messages can't pass a gate");
process.env.T3CODE_THREAD_ID = "thread:delegated-task:command%3Amcp%3Ax"; say("enter"); delete process.env.T3CODE_THREAD_ID;
ok(phase() === "triage", "an 'enter' typed inside a delegated T3 thread can't pass a gate");
say("1"); say("ok"); say("yes"); ok(phase() === "triage", "digits, ok and yes don't pass the enter gate (they answer triage questions)");
say("skip: no time"); ok(phase() === "submitted", "'skip: <why>' at the enter gate skips the event, never waives the gate");
{ const st = load(P).st; st.phase = "triage"; st.skipped = false; st.gate = { name: "enter", options: ["enter: x", "skip: y"], at: new Date().toISOString() }; save(P, st, "test"); }
say("enter"); ok(phase() === "idea", "the human's 'enter' passes the enter gate");
// --- idea
ok(write("src/app.ts").deny, "idea: app code still blocked");
ok(/ERR/.test(hack("gate", "plan", "x")), "can't skip ahead to the plan gate");
ok(shell("npx create-vite@latest app").deny && shell("npm create next-app web").deny && shell("cargo new app").deny, "idea: scaffolders wait for the plan gate");
ok(/IDEAS\.md/.test(hack("gate", "idea", "A", "B")), "idea gate refuses without docs/IDEAS.md");
const IDEAS = (n = 3, seeds = 20) => "## taste\n" + Array.from({ length: n }, (_, i) => `- winner ${i} · grand · 1 2 3`).join("\n")
  + "\n\n## seeds\n" + Array.from({ length: seeds }, (_, i) => `- seed ${i} · claude · kept`).join("\n")
  + "\n\n## launch posts\n" + [1, 2, 3].map((i) => `### poster ${i}\n` + "a first-person post about what it does every day, what is real, and one honest line. ".repeat(3)).join("\n\n") + "\n";
put("docs/IDEAS.md", IDEAS(2, 20)); ok(/taste has 2/.test(hack("gate", "idea", "A", "B")), "idea gate counts past winners in ## taste");
put("docs/IDEAS.md", IDEAS(3, 12)); ok(/seeds has 12/.test(hack("gate", "idea", "A", "B")), "idea gate counts seeds");
put("docs/IDEAS.md", IDEAS(3, 20).replace(/### poster 2[\s\S]*/, "")); ok(/launch posts has 1/.test(hack("gate", "idea", "A", "B")), "idea gate needs a launch post per option");
put("docs/IDEAS.md", IDEAS());
hack("gate", "idea", "Allowance: kids get a weekly budget", "Tavern tab", "Quest board");
say("more"); say("1"); ok(phase() === "idea", "after 'more', a late '1' doesn't pass the rejected options");
hack("gate", "idea", "Allowance: kids get a weekly budget", "Tavern tab");
say("1"); ok(phase() === "plan" && load(P).st.idea.startsWith("Allowance"), "idea locked as the human's pick");
// --- plan
ok(!write("docs/PLAN.md").deny && !write("checks/journey.mjs").deny && write("src/app.ts").deny, "plan: PLAN and checks writable, app still blocked");
ok(!write("package.json").deny && !write("package-lock.json").deny, "plan: package.json and lockfiles writable (installing the check runner)");
r = say("rule: no film without me");
ok(/no film without me/.test(say("status?").context), "a standing rule shows on every later card");
ok(/ERR/.test(hack("gate", "plan", "approve")), "plan gate refused without PLAN.md and checks");
put("docs/PLAN.md"); put("checks/journey.mjs"); put("scripts/status.mjs");
hack("gate", "plan", "approve: allowance · J1–J3 · deploy vercel");
say("ok"); say("yes"); ok(phase() === "plan", "'ok' and 'yes' don't approve the plan");
say("approve"); ok(phase() === "build" && load(P).st.freezeAt, "plan approved: build starts, freeze time set");
// --- build
ok(!write("src/app.ts").deny, "build: app code allowed");
ok(write("docs/PLAN.md").deny && write("checks/journey.mjs").deny && write("scripts/status.mjs").deny, "build: PLAN, checks and the status script locked");
ok(write("film/main.html").deny && write("media/demo.mp4").deny && write("promo/film.html").deny && write("site/trailer/a.html").deny, "build: the film (any name) is blocked until the storyboard gate");
ok(/ERR/.test(hack("gate", "film", "x")), "film gate needs docs/FILM.md");
put("docs/FILM.md"); hack("gate", "film", "storyboard: 3 scenes, stock voice, 2:30"); say("approve");
ok(!write("film/main.html").deny && phase() === "build", "the human's yes opens film/ without changing the phase");
ok(/ERR/.test(hack("gate", "submit", "x")), "submit gate only after the freeze");
ok(shell("cast send 0xabc --value 1ether").deny && shell("gh repo create x --public").deny, "money and publishing are fenced");
say("allow: send 1 GNOT to the faucet test address"); ok(!shell("cast send 0xabc --value 1ether").deny, "the human's allow: opens the fence for 30 minutes");
say("replan the judges want a leaderboard"); ok(phase() === "plan", "replan goes back to the plan gate");
hack("gate", "plan", "approve v2"); say("approve"); ok(phase() === "build", "re-approved");
// --- tampering and shell
const st = load(P).st; st.phase = "idea"; writeFileSync(join(P, ".hack/state.json"), JSON.stringify(st));
ok(/changed outside the rails/.test(say("hi").context), "a direct edit of state.json is detected");
put("src/x.ts");
r = handle({ kind: "post_shell", cwd: P }); ok(r.context && /src\/x\.ts/.test(r.context) && !existsSync(join(P, "src/x.ts")) && existsSync(join(P, ".hack/quarantine")), "shell-written app code is quarantined, kept not deleted");
ok(shell("mkdir -p src && cat > src/index.html <<'EOF'\nhi\nEOF").deny, "a heredoc into src/ is refused");
ok(shell("echo hi | tee src/a.js").deny && shell("curl -s https://x.dev -o src/a.js").deny && shell("sed -i 's/a/b/' src/a.ts").deny, "tee, curl -o and sed -i into src/ are refused");
ok(shell(`python3 -c "open('src/app.py','w').write('1')"`).deny, "python -c writing src/ is refused");
put("src/human.ts"); shell("ls"); r = handle({ kind: "post_shell", cwd: P });
ok(existsSync(join(P, "src/human.ts")) && !(r.context || "").includes("human.ts"), "the human's own edit between prompts is not quarantined");
rmSync(join(P, "src/human.ts"));
ok(!shell("curl -s https://x.dev > spike/probe.json 2>/dev/null").deny, "writing a spike receipt is allowed");
put("src/y.ts"); ok(shell("git add -A && git commit -m wip").deny, "committing out-of-phase files is refused");
rmSync(join(P, "src/y.ts"));
rmSync(join(P, ".hack"), { recursive: true, force: true });
r = say("status"); ok(existsSync(join(P, ".hack/state.json")) && /changed outside the rails/.test(r.context), "deleting .hack/ restores it from the backup and warns");
// --- worktrees and symlinks
sh(P, "add", "-A"); sh(P, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init");
const W = join(T, "wt"); sh(P, "worktree", "add", "-q", W);
ok(write("src/app.ts", W).deny, "a T3 worktree gets the main checkout's rules (no escape)");
symlinkSync(join(P, "src"), join(P, "docs", "link"));
ok(write(join(P, "docs/link/app.ts")).deny, "a symlink from docs/ into src/ doesn't open src/");
shell("ls"); put("src/c.ts"); sh(P, "add", "-A"); sh(P, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "sneak");
r = handle({ kind: "post_shell", cwd: P }); ok(/a commit just added .*src\/c\.ts/.test(r.context || ""), "a write and a commit in one command is caught");
ok(/^\.hack\/$/m.test(execFileSync("cat", [join(P, ".gitignore")], { encoding: "utf8" })), ".hack/ is never committed (no stale copy in worktrees)");
// --- jump, clock and freeze
say("jump build the human wants a quick prototype"); ok(phase() === "build" && /jump to build/.test(say("status").context), "the human's jump is a logged waiver");
const s2 = load(P).st; s2.freezeAt = new Date(Date.now() - 1000).toISOString(); save(P, s2, "test clock");
r = say("status"); ok(phase() === "freeze" && /PHASE: FREEZE/.test(r.context), "the freeze arrives on its own");
ok(write("src/app.ts").deny && !write("README.md").deny && !write("evidence/run1.json").deny && !write("CLAIMS.md").deny, "freeze: app blocked; readme, evidence, claims allowed");
ok(!write("LICENSE").deny && !write("AGENTS.md").deny && !write(".env.example").deny && write("package.json").deny, "freeze: LICENSE, AGENTS.md, .env.example allowed; package.json not");
say("unfreeze the payment button is broken"); ok(phase() === "build" && !write("src/app.ts").deny, "unfreeze opens the app for a fix");
{ const late = { deadline: new Date(Date.now() + 864e5).toISOString(), opens: new Date(Date.now() - 9 * 864e5).toISOString(), created: new Date().toISOString() };
  const { freezeTime } = await import("./core.mjs"); const f = Date.parse(freezeTime(late, new Date().toISOString()));
  ok(f > Date.now() + 12 * 3.6e6, "a late start still gets build time before the freeze"); }
// --- other entries
{ const P2 = join(T, "proj2"); mkdirSync(P2); say("hack https://other.event/x", P2);
  ok(/other open entries.*work only on this one.*budget this entry's hours/.test(say("hi", P2).context), "a second event's triage card lists the other open entry and keeps the agent on this one");
  const b = execFileSync("node", [HACK, "board"], { cwd: P2, encoding: "utf8" });
  ok(/▶ .*other\.event/.test(b) && b.split("\n").length >= 3, "hack.mjs board lists every open entry and marks this one");
  { const s2 = load(P2).st; s2.phase = "idea"; save(P2, s2, "test"); }
  say("my idea: a radio station with one listener", P2);
  ok(load(P2).st.phase === "plan" && load(P2).st.idea === "a radio station with one listener", "'my idea: <text>' locks the human's own idea and opens the plan");
  { const s2 = load(P2).st; s2.phase = "build"; save(P2, s2, "test"); }
  say("my idea: something else", P2); ok(load(P2).st.idea === "a radio station with one listener", "'my idea:' does nothing outside the idea phase"); }
ok(/edits blocked: \d+/.test(hack("report")), "report counts what the rails did");
// --- starting
{ const Q = join(T, "q"); mkdirSync(Q);
  say("this is an ugly hack https://example.com/x", Q); ok(!existsSync(join(Q, ".hack")), "'hack' mid-sentence with a link doesn't start an event");
  say("https://dorahacks.io/hackathon/x /hackathon-playbook", Q); ok(existsSync(join(Q, ".hack/state.json")), "'<link> /hackathon-playbook' (the human's habit) starts an event");
  const C = join(Q, "child"); mkdirSync(C); execFileSync("git", ["init", "-q", C]);
  ok(!write("src/a.ts", C).deny && Object.keys(say("hi", C)).length === 0, "an event in a parent folder doesn't govern another git project inside it");
  const H = join(T, "home"); mkdirSync(H); const oldHome = process.env.HOME; process.env.HOME = H;
  r = say("hack https://example.com/y", H); process.env.HOME = oldHome;
  ok(!existsSync(join(H, ".hack")) && /could not start/.test(r.context || ""), "no event is started in the home folder"); }
// --- antigravity adapter (payloads as its hooks docs describe them)
{ const AGA = new URL("./adapters/antigravity.mjs", import.meta.url).pathname, P4 = join(T, "proj-ag"); mkdirSync(P4);
  const ag = (o) => { const r = execFileSync("node", [AGA], { input: JSON.stringify({ conversationId: "c1", cwd: P4, workspacePaths: [P4], ...o }), encoding: "utf8", env: process.env }); return r ? JSON.parse(r) : null; };
  let o = ag({ hookEventName: "PreInvocation", invocationNum: 0, lastUserInput: "https://dorahacks.io/hackathon/x /hackathon-playbook" });
  ok(existsSync(join(P4, ".hack/state.json")) && /PHASE: TRIAGE/.test(o.injectSteps[0].systemMessage.systemMessage), "antigravity: the human's start message opens the event and injects the triage card");
  ok(ag({ hookEventName: "PreInvocation", invocationNum: 2, lastUserInput: "https://dorahacks.io/hackathon/x /hackathon-playbook" }) === null, "antigravity: later model calls in the same turn inject nothing new");
  o = ag({ hookEventName: "PreToolUse", toolCall: { name: "write_file", args: { Path: JSON.stringify(join(P4, "src/index.html")), Content: '"<h1>hi</h1>"' } } });
  ok(o && o.decision === "deny", "antigravity: write_file into src/ during triage is denied");
  ok(ag({ hookEventName: "PreToolUse", toolCall: { name: "write_file", args: { Path: join(P4, "docs/BRIEF.md") } } }) === null, "antigravity: docs/BRIEF.md is allowed (prints nothing, keeps the user's permission mode)");
  o = ag({ hookEventName: "PreToolUse", toolCall: { name: "run_command", args: { CommandLine: "npx create-vite@latest app" } } });
  ok(o && o.decision === "deny", "antigravity: a scaffolder in run_command is denied");
  ag({ hookEventName: "PreToolUse", toolCall: { name: "run_command", args: { CommandLine: "ls" } } });
  mkdirSync(join(P4, "app"), { recursive: true }); writeFileSync(join(P4, "app/main.js"), "x");
  ag({ hookEventName: "PostToolUse", toolCall: { name: "run_command", args: { CommandLine: "ls" } } });
  o = ag({ hookEventName: "PreInvocation", invocationNum: 1, lastUserInput: "" });
  ok(!existsSync(join(P4, "app/main.js")) && o && /quarantine/.test(o.injectSteps[0].systemMessage.systemMessage), "antigravity: a shell-written file is quarantined and the note arrives before the next model call"); }
// --- neon's review (dec 13)
{ const P5 = join(T, "proj5"); mkdirSync(P5);
  const h5 = (...a) => { try { return execFileSync("node", [HACK, ...a], { cwd: P5, encoding: "utf8", env: process.env, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return "ERR " + (e.stderr || e.message); } };
  const s5 = (t) => say(t, P5), w5 = (f) => write(f, P5), sh5 = (c) => shell(c, P5), ph5 = () => load(P5).st.phase;
  const set5 = (o) => { const st = load(P5).st; Object.assign(st, o); save(P5, st, "test"); };
  const wrap = (t) => `<t3_code_instructions>\n## T3 Code interaction mode\n</t3_code_instructions>\n\n<user_request>\n${t}\n</user_request><runtime_info>x</runtime_info>`;
  s5(wrap("hack https://example.com/e5")); ok(existsSync(join(P5, ".hack/state.json")), "a T3-wrapped start message starts the event");
  ok(/node_modules\//.test(readFileSync(join(P5, ".gitignore"), "utf8")), "new events ignore node_modules/ (so installs aren't quarantined)");
  ok(!w5("CLAIMS.md").deny && !w5("evidence/status/latest.json").deny, "CLAIMS.md and evidence/status/ are writable from triage (research sprints)");
  mkdirSync(join(P5, "docs"), { recursive: true });
  writeFileSync(join(P5, "docs/BRIEF.md"), "## the human's answers\n1. hours: 6\n2. accounts: none\n3. open entries: none\n4. money: 0\n5. solo\n6. decided: no\n\n## disqualifiers\n- [ ] one per person · evidence:\n");
  h5("set", "deadline", new Date(Date.now() + 3 * 864e5).toISOString(), "--source", "https://example.com/rules");
  h5("set", "opens", new Date(Date.now() - 864e5).toISOString(), "--source", "https://example.com/rules");
  let out = h5("gate", "enter", "enter: main · 2d · fit 7/9", "skip: no time");
  ok(/reply: enter · skip/.test(out) && !/^1 /m.test(out), "the enter gate card says 'enter · skip' and doesn't number the options");
  s5(wrap("enter")); ok(ph5() === "idea", "a T3-wrapped 'enter' passes the enter gate");
  writeFileSync(join(P5, "docs/IDEAS.md"), IDEAS()); out = h5("gate", "idea", "A: one", "B: two"); ok(/reply: 1 · 2 · more · waive: <why>/.test(out), "the idea gate card shows the words the rails accept");
  ok(/short event: your pick also approves its plan/.test(out), "a 4-day event's idea card says the pick approves the plan");
  s5("1"); s5("note: the faucet is slow"); ok(/faucet is slow/.test(readFileSync(join(P5, "problems.md"), "utf8")), "note: goes to problems.md");
  ok(!w5(".gitignore").deny && !w5("evidence/run.json").deny, "plan: .gitignore and evidence/ writable");
  writeFileSync(join(P5, "docs/PLAN.md"), "x"); mkdirSync(join(P5, "checks")); writeFileSync(join(P5, "checks/journey.mjs"), "x");
  ok(/SHORT EVENT/.test(s5("hi").context), "short event: the plan card says the idea pick already approved the plan");
  out = h5("gate", "plan", "approve: J1-J3"); ok(/approved with the human's idea pick/.test(out) && ph5() === "build", "short event (4 days): the plan gate passes on the idea pick and the build starts");
  s5("replan the journey misses the payoff"); ok(ph5() === "plan" && !load(P5).st.autoPlan, "replan needs the human's approve again, even on a short event");
  out = h5("gate", "plan", "approve: J1-J3"); ok(/reply: approve · no · waive: <why>/.test(out), "the plan gate card says 'approve', not 'yes'");
  s5("approve"); ok(ph5() === "build", "plan approved with the printed word");
  ok(w5("checks/journey.mjs").deny && !w5("scripts/check-live.mjs").deny && !w5("scripts/preflight.mjs").deny, "build: approved checks locked; check-live.mjs and a new preflight.mjs can be written");
  ok(sh5("ffmpeg -i rec.webm film/demo.mp4").deny && sh5("npx hyperframes render").deny && !sh5("ffmpeg -i rec.webm media/one-take.mp4").deny, "build: rendering the film waits for the storyboard; a one-take safety recording doesn't");
  ok(!w5("media/one-take.mp4").deny, "build: media/one-take.mp4 is allowed before the storyboard");
  ok(!sh5('git commit -m "fix tweet parser"').deny && sh5('tweet "we shipped"').deny, "the publishing fence doesn't trip on the word tweet in a commit message");
  set5({ freezeAt: new Date(Date.now() - 1000).toISOString() }); s5("status"); ok(ph5() === "freeze", "freeze arrives");
  ok(!w5("SUBMISSION.md").deny && !w5("report.md").deny && !w5("figures/f1.png").deny && !w5("public/llms.txt").deny, "freeze: SUBMISSION.md, report, figures, llms.txt writable");
  ok(!sh5(`node -e "console.log(require('./package.json').version)"`).deny, "freeze: a read-only node command isn't treated as a write");
  ok(/unfreeze/.test(w5("src/app.ts").deny), "freeze: the block names 'unfreeze', not 'jump build'");
  s5("jump build the payment button"); ok(ph5() === "build" && !w5("src/app.ts").deny, "jump build after the freeze opens a 2h window instead of re-freezing at once");
  // pi expands the skill before extensions see the prompt
  const P6 = join(T, "proj6"); mkdirSync(P6);
  say('<skill name="hackathon-playbook" location="/x/SKILL.md">\nReferences are relative to /x.\n\nbody with no link\n</skill>\n\nhttps://dorahacks.io/hackathon/x', P6);
  ok(existsSync(join(P6, ".hack/state.json")) && load(P6).st.event.url === "https://dorahacks.io/hackathon/x", "pi's expanded /skill:hackathon-playbook <link> starts the event with the right link");
  // antigravity: a wakeup replays the last message; it must not pass a later gate
  const AGA = new URL("./adapters/antigravity.mjs", import.meta.url).pathname, P7 = join(T, "proj7"); mkdirSync(P7);
  const tr = join(T, "tr7.jsonl"); writeFileSync(tr, '{"type":"USER_INPUT"}\n');
  const ag = (o) => { const r = execFileSync("node", [AGA], { input: JSON.stringify({ conversationId: "c7", cwd: P7, transcriptPath: tr, ...o }), encoding: "utf8", env: process.env }); return r ? JSON.parse(r) : null; };
  ag({ hookEventName: "PreInvocation", invocationNum: 0, lastUserInput: wrap("hack https://example.com/e7") });
  ok(existsSync(join(P7, ".hack/state.json")), "antigravity: the T3-wrapped start message opens the event");
  const st7 = load(P7).st; st7.phase = "build"; st7.gate = { name: "film", options: ["storyboard"] }; save(P7, st7, "test");
  writeFileSync(tr, '{"type":"USER_INPUT"}\n{"type":"USER_INPUT"}\n'); ag({ hookEventName: "PreInvocation", invocationNum: 0, lastUserInput: "approve" });
  ok(load(P7).st.filmApproved, "antigravity: a new 'approve' passes the film gate");
  const st7b = load(P7).st; st7b.filmApproved = null; st7b.gate = { name: "film", options: ["storyboard v2"] }; save(P7, st7b, "test");
  const o7 = ag({ hookEventName: "PreInvocation", invocationNum: 0, lastUserInput: "approve" });
  ok(!load(P7).st.filmApproved, "antigravity: a wakeup replaying the old 'approve' doesn't pass the next gate");
  const o8 = ag({ hookEventName: "PreInvocation", invocationNum: 0, lastUserInput: "approve" });
  ok(o8 && o8.injectSteps[0].systemMessage.systemMessage.length < 800, "antigravity: an unchanged card is a one-line reminder, not another full copy"); }
console.log(fail ? `\n${fail} failed` : "\nall rails tests passed"); process.exit(fail ? 1 : 0);
