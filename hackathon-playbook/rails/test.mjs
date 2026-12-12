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
  ok(/OTHER OPEN ENTRIES/.test(say("hi", P2).context), "a second event's triage card lists the other open entry"); }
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
console.log(fail ? `\n${fail} failed` : "\nall rails tests passed"); process.exit(fail ? 1 : 0);
