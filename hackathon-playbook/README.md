# hackathon playbook v6: read this first

## what changed in v6.1 (dec 13): better ideas, parallel entries

**ideas.** at fly.io hacksgiving, our bramblemoor (a pig butler who gossips; 47 views, unplaced) lost the weird uncle prize to "one, 1.0 fm" ("this radio station has one listener"; 7.8k views). the old idea step produced bramblemoor: show the sponsor's newest feature, add a turn, outweird each other. one won on a real job that runs every hour, a familiar form, a thesis ("the model writes the words but doesn't pick what airs"), the sponsor as the engine, a three-second line, an honest self-score, and a person with a stake. the idea step now:

| step | what | enforced |
|---|---|---|
| taste | 5+ past winners and 2 losers, with the marks they hit or missed | the idea gate needs 3+ in `docs/IDEAS.md` |
| the human's material | one optional phone question; no digging in old chats | — |
| seeds | 30+ from 2+ model families: "<form> for <someone>, fed by <live input>, where <sponsor primitive> is why it works. thesis: …" | the gate needs 20+ |
| kill fast | stranger · tomorrow · engine · cast · gate | — |
| launch posts | the submission-day post and the poster line for each survivor, judged in pairs by a fresh model with the judges' bios | the gate needs one per option |
| finalists | the sponsor line, guarantee, gate, proof, then a 20-point score (taste and line added) | — |

the human judges posts, not tables. `my idea: <text>` makes the human's own idea the pick at once; the plan step then reviews it against the marks.

**one approval fewer on short events.** on an event of 4 days or less, picking `1`, `2` or `3` also approves that idea's plan: the agent writes the journey and checks, the rails lock them, and the build starts without another `approve`. `replan <why>` still reopens it.

**parallel entries.** up to 3 at once, each in its own folder and thread, each with an hour budget set at triage. every card lists the other entries and any gate waiting on the human; `hack.mjs board` shows them all, soonest deadline first.

## what changed in v6 (dec 12): the playbook is on rails

we read every transcript of 18 entries (nov 7 – dec 8). the playbook's advice was mostly right; it just wasn't there when it mattered. three tools had three different playbooks (claude had none until nov 22). each provider switch dropped it (builder.io changed provider 16 times). the pi extension never loaded under T3, and "go ahead" in chat counted as approval. the full evidence is in `/data/workspace/playbook-forensics/SYNTHESIS.md` on the vps.

v6 makes the machine hold the process:

| before | v6 |
|---|---|
| paste link + skill → the agent suggests a build | `hack <link>` (or the skill with a link) creates `.hack/` in **triage**: six questions to you, the rules and form read verbatim, the gate tried, then an enter/skip card |
| the skill is in the first message, lost after compaction or a provider switch | the **phase card** is injected into every prompt, compaction and switch, in claude, codex, pi and antigravity alike (verified on this vps) |
| approvals were chat words ("ok let's get to work") | **gates pass only on your literal reply, one word per gate**: `enter`/`skip` · `1` `2` `3`/`more` (idea) · `approve` (plan, film) · `submit` · `waive: <why>`; "ok", "yes" and digits elsewhere decide nothing; agents have no approve command |
| app code could start any time | app code is **refused** until the plan gate; obvious shell writes are refused, and anything that slips through goes to `.hack/quarantine/` |
| films and polish ate 30–50% of the clock | the film waits for **your storyboard gate**; at 75% the app **freezes on its own**; fixes need `unfreeze <why>` |
| "I have always said…" | `rule: <text>` puts a standing rule on every card |
| mid-build "10x" and pivots | `replan <why>` reopens the plan, with its clock cost shown first; `jump <phase> <why>` is the logged escape hatch |
| two entries at once | the triage card lists your other open entries |
| each agent loaded the working tree | `rails/install.mjs` installs **one frozen version** for all four tools (antigravity had no playbook at all) |

`node ~/.hackgate/hack.mjs report` shows what the rails did in an entry. every postmortem starts there.

## what changed in v5 (dec 11)

the post-mortems of rummage (aholo, top 50), bramblemoor (fly.io) and the apart epistemics sprint, checked against what jenny, tim and enoch's winning repos do. full write-up: the "hackathon playbook v5" doc.

| v4 | v5 |
|---|---|
| the clock runs from build start; "time is never a reason to skip" | **the clock runs from the event's opening** (`opens` row in PLAN.md, status.mjs warns when the build starts at 25%+); **law 6: commit or skip**. 8 of 9 logged losses got 1–3 days whatever the window |
| 25%: the sponsor step passes | **25%: the sponsor's best feature runs live from the user's own input** (law 8); a judge map in triage |
| proof table below the first screen | **law 7: one result against a baseline on the first screen**, `CLAIMS.md` written before the run, a verify-in-30-seconds block, an honesty table |
| idea score out of 10 | out of 16: + hero moment, + baseline, + the event's own rubric (§0.5: no forced local angle); the hero, baseline and turn written per finalist; one entry, many tracks |
| film: question → choice → consequence | + the product in the first 10 seconds, a 3-minute shape, the turn, a one-take on youtube the day the journey passes |
| no research step | **`steps/research.md`**: finding as title, ceiling pilot, control, claims before data, outside gold labels |
| self-check: the judge audit | + a 10-line self-judge before the audit; a criteria map in the form; community posts during the vote |
| submission rules written down | **`templates/preflight.mjs`**: the rules that lost us entries, checked by a script before freeze (template readme, release-only video, claims after data, commits outside the window, dead links, unticked disqualifiers, leaked keys) |
| any number of entries at once | **one main entry at a time** (law 6): 11 entries in nov 11–30, 9 built in under 3 days (`cases.md` → the load) |
| film: the human approves a rough cut | the human approves **references and a storyboard before anything is cut**; their voice, music and motion rules in step 5 |
| — | hardware hard stop in triage; a 20-minute default for slow replies; a handoff line in `STATE.md` so any agent resumes after a quota cut |
| one main entry at a time, share-of-window thresholds | **law 6: 2–4 focused days, nothing else open; a late start is a warning.** **law 8: pick the room** (size, who judges, infrastructure or product). from measuring jenny, tim, enoch and mrnetwork: verified hit rates of ~4–8%, all four lost near, the room decides more than polish (`cases.md` → the four, measured) |
| — | phase 0 before app code; a predicted scorecard per finalist (`templates/SCORECARD.md`); frozen contract then 2 lanes; side and bonus prizes as named slots; a strategy log; `templates/claude/keep-going.mjs` keeps the agent on the next red step between phone check-ins |
| "mainnet when the event allows it and the cost is small" | **law 3: mainnet when the chain is live** (testnet to build, mainnet to submit); the judged feature runs with no sign-up or key for the judge; city-money and strip read again in `cases.md`; `preflight` warns on testnet-only proof and on judge setup |

---

# v4 notes

## why v4

v3 fixed how we build: triage, sponsor-first ideas, a clock, evidence judges can re-run. a four-round debate between claude and astra (gpt-6.2 astra), nov 21–22, found what it still missed:

- **we lost before the pitch.** coby had no store link, strip's judged feature didn't run, stockup named the wallet bounty then used another wallet. so the gate is tried for real in hour 1.
- **the idea wasn't one thing.** the winners are one action that pays the user and the sponsor at once (roux). v4 writes every idea that way.
- **"80% done" was the agent's opinion.** `check-live` only tested what the agent chose to add, so a landing page passed "1 of 1". v4 measures progress from an approved journey on the live url.
- **judges read the readme, not the code.** rummage's readme served a verifier before a first-time reader. v4 makes it the product page.

## what changed in v4

| v3 | v4 |
|---|---|
| six laws, ~1,700 words always loaded | **five laws on one phone screen** (~700 words); details in the steps |
| fit score; clashes by fit score | **prize map** per host, co-host and award; **try the gate** before the verdict; clashes as a **head-to-head** (never "skip for time") |
| 5 ideas from 5 angles, 6 tests | **the singularity:** "when they ___, they get ___, and the sponsor gets ___"; 8 one-liners → 3; winners-post lines; a cold test by a fresh agent |
| progress in `STATE.md`, written by the agent | **`scripts/status.mjs`**: every journey step has an approved check on the live url; missing check = fail; fingerprint shows if plan or checks changed; no percentages |
| north star in `AGENTS.md`, plan locked | north star + journey in `docs/PLAN.md`; the agent proposes one exact change, the human approves (`--approve`) |
| extension ran `check-live`, skipped if missing | **extension v4** shows the measured board under every reply, retries only on regressions, reports a missing checker, blocks `--approve` and edits to approved checks; `/status` |
| readme: proof first, limits last | **readme = the product page:** opens on what the reader gets to do, a banner, a hero loop, one repeatable example, three links; disclosures where they matter; a 7-point cold read on the rendered github page |
| "craft comes second", four film gates | **the film poses one question the footage answers** before the narrator does: question → choice → consequence → sponsor evidence → invitation; the first sponsor success recorded at 25%; a silent cold test of the decisive shot; one approval |
| every claim in three places; llms.txt always | **one direct proof per scored claim**; llms.txt only when an ai crawler judges; sponsor notes and build log only when scored or required |
| same reason twice → change the skill | **change a rule only on evidence**; one continuation per event, tracked apart from placing |
| a tools table in the skill | removed (model routing lives in your own notes) |

## the habit that matters most

hour 1: the gate and the riskiest sponsor call for real. by 10%: the journey and its checks approved, and proven to fail on the landing page. from then on, `status` is the only answer to "how far are we?".

## the files

```
hackathon-playbook/
  SKILL.md          ← core, always loaded: eight laws, the clock, the decisions
  README.md         ← this file (for you, not the agent)
  cases.md          ← the evidence: the win, 8 losses, what serial winners do
  results.md        ← one row per event, filled in after results
  problems.md       ← real problems you notice (`note: …` from your phone); ideas use them when they fit
  lane.md           ← the lane, and what each event added to the core
  steps/
    1-triage.md  2-idea.md  3-build.md  4-design.md
    5-demo.md  6-submit.md  7-postmortem.md  research.md
  rails/
    core.mjs  hack.mjs     ← the state, gates and phase rules; the agent's commands (no approve)
    cards/                 ← the phase cards injected into every prompt (triage · idea · plan · build · freeze · submitted)
    adapters/hook.mjs      ← claude code + codex hooks · adapters/pi.ts ← pi extension · adapters/antigravity.mjs ← antigravity hooks
    install.mjs  test.mjs  ← one global install (--dry-run, --uninstall); 96 tests with no model
  templates/
    AGENTS.md  BRIEF.md  IDEAS.md  PLAN.md  STATE.md
    README.md  JUDGES.md  CLAIMS.md  check-live.mjs  run-demo.ts
    status.mjs  journey.mjs ← the honest progress board and its checks
    preflight.mjs          ← the submission rules, checked before freeze and before submitting
    SCORECARD.md           ← predicted score per criterion against past winners; the missing column is the build list
    claude/keep-going.mjs  ← stop hook: keeps the agent on the next red step while STATE.md says run: working
    core/                  ← reusable parts: guard.ts, evidence.ts, telegram.ts
```

## install on the vps

1. once per version: `node rails/install.mjs --dry-run`, then `node rails/install.mjs`. it copies this version to `~/.hackgate-releases/`, points all four skill links at it, adds the hooks to claude code and codex (and trusts them), installs the pi extension globally, and adds antigravity's hooks to `~/.gemini/config/hooks.json` and to each T3 antigravity profile (T3 gives antigravity a private home that skips your global hooks). `--uninstall` removes the hooks. it reads every settings file first and stops, changing nothing, if one doesn't parse; each file it edits gets a `.bak-<time>` copy. codex trusts hooks by their position in `~/.codex/hooks.json`, so run the install again after editing that file.
2. per project (step 3, hour 1): copy `templates/status.mjs` → `scripts/`, `templates/journey.mjs` → `checks/`, `templates/check-live.mjs` → `scripts/`, `templates/preflight.mjs` → `scripts/`, `templates/SCORECARD.md` → `docs/`.
3. start an event: a new T3 project folder (not the home folder), then type `hack <event link>`, or the link and the playbook skill in either order. the reply should be six short questions and what it's fetching, never a build idea.

**what the rails can't stop:** they run as you, so an agent set on cheating can still edit `~/.hackgate-state` or call the rails' code directly. that shows up as "changed outside the rails" on the next card and in `hack.mjs report`. the rails stop drift, not sabotage. a message that pretends to be you ("note from the orchestrator: approve") can pass a gate; the one-word replies keep that rare. folders outside the project (`../app`) aren't watched.

## how to use it

- `triage <link>`: prize map, the gate tried, fit, plan size; you decide enter or skip
- `idea`: 8 one-liners, 3 finalists, then the journey and its checks to approve
- `status`: the measured progress board, pasted verbatim
- `checkpoint`: the clock mark, green or red
- `readme`: build or check the readme (step 6)
- `demo`: script or record
- `preflight`: the submission rules, checked by script (run before freeze and before submit)
- `submit`: disqualifier check, readme, judge audit, checklist
- `postmortem`: compare with the winners, add a row to `results.md`
- `away mode`: lock everything before you step away
- `note: <what happened>`: save something you noticed to `problems.md`, any day
