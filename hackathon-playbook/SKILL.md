---
name: hackathon-playbook
description: emmanuel's hackathon playbook (v6, on rails). use when deciding whether to enter a hackathon, picking an idea, building, checking progress, writing the readme, demoing, submitting or reviewing a result, or when the human says "triage", "idea", "status", "checkpoint", "readme", "demo", "preflight", "submit", "postmortem", "away mode" or "note:".
---

# hackathon playbook v6

one goal: **place.** this file is loaded every session; open a step file only when you reach it.

## the rails (v6)

the playbook is enforced by the machine, not by memory. `rails/` installs once for claude code, codex, pi and antigravity (`node rails/install.mjs`). in a project with `.hack/state.json`:
- **every prompt, compaction and provider switch** gets the current phase card injected (phase, clock, open gate, locked idea, the human's standing rules, what to do now). the card is the source of truth, not the chat summary.
- **edits the phase doesn't allow are refused** (write tools, apply_patch, obvious shell writes); anything that slips through the shell is moved to `.hack/quarantine/`. app code waits for the plan gate, the film for the storyboard gate, and at 75% of the clock the app freezes on its own.
- **gates open only on the human's literal reply.** the agent proposes with `node ~/.hackgate/hack.mjs gate <name> "<option>" …`; the human answers. "yeah go ahead" doesn't pass a gate. there is no approve command for agents.

**starting an event:** the human types `hack <link>`, or the playbook skill with a link, in an empty project folder. that creates `.hack/` in triage; no build suggestion comes first.

**the human's replies** (anything else is ordinary chat): `enter` / `skip` (the enter gate: take part or not) · `1` `2` `3` pick an idea · `more` (none of these) · `approve` (the plan or the film storyboard) · `submit` · `no` · `waive: <why>` (pass this gate without its work, logged); "ok", "yes", "go" decide nothing · `rule: <text>` (a standing rule, shown on every card) · `allow: <what>` (one money/transfer/publishing action, 30 minutes) · `replan <why>` (reopen the plan) · `unfreeze <why>` (2 hours of app fixes after the freeze) · `jump <phase> <why>` (go straight to a phase, logged as a waiver) · `note: <text>` (saved to problems.md by the rails) · `my idea: <text>` (at the idea step: your own idea is the pick) · `board` (ordinary chat: every open entry and what waits on you) · `status` (ordinary chat: the agent runs the status board).

`node ~/.hackgate/hack.mjs report` shows what the rails did: cards injected, edits blocked, gates, waivers. every postmortem starts with it.

## the eight laws

1. **qualify before you impress.** most losses happened before a judge understood the entry (no store link, the judged feature didn't run, the named wallet unused). try the hardest qualifying step and the riskiest sponsor call for real, in hour 1.
2. **taste first, then one action, two payoffs.** ideas start from past winners and the seven marks (a real job that runs again tomorrow, a familiar form, a thesis, the sponsor as the engine, a three-second line, an honest edge, a person with a stake), 30 seeds from 2+ models, and a launch post per finalist judged in pairs (`steps/2-idea.md`; bramblemoor vs one, 1.0 fm). then the idea is one user action whose result also gives the sponsor what it wants: *"when they ___, they get ___, and <sponsor> gets ___."* (roux: friends tap once, get a fair restaurant; flynet gets diners at blackbird.)
3. **the sponsor does the job, visibly, for real.** turn off the sponsor call: a promised result must disappear. show what it supplied where the payoff happens. **on mainnet when the sponsor's chain is live there:** testnet to build, mainnet to submit, unless the rules say testnet (city-money lost on testnet with a made-up neighbourhood; kanmani won the same bounty on mainnet with real registry data). the judged feature runs for a judge with no sign-up and no key of their own (strip's ai never ran for a judge).
4. **the repo measures progress, not the agent.** progress is `node scripts/status.mjs`: every journey step has an approved check run on the live url. no percentages, no "almost done".
5. **the readme is the product page.** judges read the readme, not the code. it opens on what the reader gets to do, shows it, and lets them try exactly that.

6. **parallel entries, each with a budget.** up to 3 entries can run at once, each in its own folder and thread, each with the hours the human gives it at triage (roux won on 4 focused days; enoch placed 3rd on 32 hours). the human is the shared resource: gates waiting on them show on every card and on `hack.mjs board`. skip when an entry can't get enough hours before its deadline, or when the room doesn't reward this kind of entry (law 8). a late start is a warning, not a verdict: under 25% of the window left means the field has had weeks, so the fit must be sharper. the four rivals we measured enter 1.4–4 times a week; verified placings run 4–8% of entries (tim self-reports 17%); volume isn't their edge, and spreading days across many entries isn't ours (nov: 11 entries, 9 under 3 days).
7. **beat a baseline in public.** the readme's first screen carries one measured result against a baseline: with the sponsor vs without, your tool vs the model alone, before vs after. the expected answers are written in `CLAIMS.md` before the run. no baseline, no finding.
8. **pick the room, then build for the judges in it.** infrastructure wins rooms judged on the sponsor's own tech; a product people feel wins crowded rooms (roux, eighty, near's winners). the rivals' losses are mostly the wrong kind of entry for the room, not weak builds. name 2–3 prize slots per entry, side and bonus prizes included, and build one feature that is each slot's brief. list every judge and partner company in triage. the sponsor feature those judges care about most runs live, from the user's own input, in the first 30 seconds of the film (aholo's winner made 3d from the user's own photo; rummage pre-generated everything. at fly.io, 5 of 6 judges came from partners bramblemoor didn't use).

never fabricate: no invented users, metrics, transactions, "live" states or ai results. no forced "first ever" claims.

## the clock

the clock runs from **the event's opening** to the deadline; marks are percentages of it. no opening time published? use 00:00 utc on the opening date and say so (the strict clock). research sprints use the marks in `steps/research.md`. a late start shows up as a late clock, not a fresh one. (v4 ran it from build start, so starting with 2 days left in a month-long event still read as "hour 1, on time".)

| mark | must be true (measured by `status`) |
|---|---|
| hour 1 of the build | brief written, judge map done, sponsor tooling installed, live url up, hardest qualifying step and riskiest sponsor call tried for real |
| 10% | idea picked at the idea gate; journey and checks approved at the plan gate |
| 25% | the sponsor's best feature runs live, from the user's own input, in the deployed app |
| 50% | the whole journey passes on a phone, logged out, on mainnet when the chain is live; 3 real reactions from people who'd use it (step 2 §0.5) |
| 75% | **freeze.** readme, film and judges file done; `evidence/`, `CLAIMS.md` and the baseline table in the readme; `node scripts/preflight.mjs` has no blocking line |
| 90% | submitted · the rest is buffer |

until the journey passes, the agent only works on the first step that isn't passing.

every reply starts with the rails' status line (`[build · 48% · 2d 3h left]`), then the next red step. no completion percentage.

## the human decides (the gates)

**enter** (end of step 1) · **which idea** (end of step 2) · **the plan** (`approve`, end of step 2; on an event of 4 days or less, opening to deadline, the idea pick approves the plan too) · **the film storyboard** (`approve`) · **submit** (end of step 6). the rails hold each one until the human's word arrives.
- **plan changes:** after the plan gate, `docs/PLAN.md` and `checks/` are locked by the rails. a change needs the human's `replan <why>`; the agent says what it costs on the clock first. a new feature or "10x" mid-build is a replan.
- never spend money, submit, publish, post or contact organizers without the human's explicit yes.
- **slow replies:** the human works from a phone and may not see a question for hours. on a blocking choice that is reversible (an idea detail, a design call, a scope cut), wait 20 minutes, then take the recommended option, log it in `docs/STATE.md` → decisions, and keep going. the gates above, money, publishing and anything irreversible always wait.

## steps

| step | file | when |
|---|---|---|
| 1 · triage | `steps/1-triage.md` | a new event link, or "triage" |
| 2 · idea | `steps/2-idea.md` | after "enter", or "idea" |
| 3 · build | `steps/3-build.md` | idea picked; "status" or "checkpoint" |
| 4 · design | `steps/4-design.md` | before any ui beyond the bare journey |
| 5 · demo | `steps/5-demo.md` | first successful run, or "demo" |
| 6 · readme + submit | `steps/6-submit.md` | from 50%; "readme" or "submit" |
| 7 · postmortem | `steps/7-postmortem.md` | results are out, or "postmortem" |
| research sprints | `steps/research.md` | a research or eval event (apart, benchmarks): read with steps 2, 5 and 6 |

## project files

`AGENTS.md` (event spec) · `docs/BRIEF.md` (rules, prizes, disqualifiers) · `docs/PLAN.md` (north star, journey, clock: the human's) · `docs/STATE.md` (next, later, decisions, friction, limits) · `checks/journey.mjs` + `scripts/status.mjs` (progress) · `scripts/preflight.mjs` (the submission rules, checked) · `scripts/check-live.mjs` + `JUDGES.md` + `evidence/` + `CLAIMS.md` (expected results, written before the run) (proof for judges) · `.hack/` (the rails' state and log: never edit by hand). templates for all of them are in `templates/`.

**any agent can pick up the work.** a session can end mid-task (quota, crash, a model swap). so `docs/STATE.md` always says the next action, and every finished task is committed. on a quota or login error, switch to the same model on another provider, or the next model in the human's routing notes, and carry on from `docs/STATE.md`; never shrink the plan because one provider is out.

## shorthand

- `status`: run `node scripts/status.mjs` and paste its output **verbatim**. never summarise it.
- `preflight`: run `node scripts/preflight.mjs` and paste its output verbatim; fix blocking lines first.
- `note: <what happened>`: append a row to `problems.md`; reply "saved", nothing else.
- `away mode`: lock idea, journey, cut list, allowed integrations, deploy yes/no and the stop condition in `docs/STATE.md`. no new features, idea changes, spending or submitting while away; after two materially different failed attempts, stop and write down the blocker.
- `triage <link>` · `idea` · `checkpoint` · `readme` · `demo` · `submit` · `postmortem` · `preflight`

the human works from a phone: short, scannable replies. github is the source of truth.
