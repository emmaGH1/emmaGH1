# hackathon playbook v5: read this first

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
  templates/
    AGENTS.md  BRIEF.md  PLAN.md  STATE.md
    README.md  JUDGES.md  CLAIMS.md  check-live.mjs  run-demo.ts
    status.mjs  journey.mjs ← the honest progress board and its checks
    preflight.mjs          ← the submission rules, checked before freeze and before submitting
    SCORECARD.md           ← predicted score per criterion against past winners; the missing column is the build list
    claude/keep-going.mjs  ← stop hook: keeps the agent on the next red step while STATE.md says run: working
    pi/stay-on-course.ts   ← pi extension: north star in every prompt, measured board under every reply
    core/                  ← reusable parts: guard.ts, evidence.ts, telegram.ts
```

## install on the vps

1. on this vps, pi and codex link to this folder in `/data/workspace/emmaGH1`, so `git pull` there updates both.
2. per project (step 3, hour 1): copy `templates/status.mjs` → `scripts/`, `templates/journey.mjs` → `checks/`, `templates/check-live.mjs` → `scripts/`, `templates/preflight.mjs` → `scripts/`, `templates/pi/stay-on-course.ts` → `.pi/extensions/`, and trust the project in pi. with claude code, copy `templates/claude/keep-going.mjs` → `.claude/hooks/` (the settings line is at the top of the file) and `templates/SCORECARD.md` → `docs/`.
3. start a fresh pi session: `/hackathon-playbook`, then `triage <event link>`. it should come back with a prize map, the gate it tried and a plan size. type `status` (or `/status` in pi) any time for the measured board.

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
