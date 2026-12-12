# step 2: idea (60–90 minutes; 30 in a sprint)

> in a sprint: the 3 finalists get the gate, proof, baseline and turn only; collision check 5 minutes; no cold test.

> output: `docs/PLAN.md` (from `templates/PLAN.md`) with the journey, and `checks/journey.mjs`. the human picks one idea and approves its checks.

the ideas that won (roux, eighty, kanmani, leash) were ones a sponsor's judge wanted straight away. an idea is judged on the singularity, the sponsor and proof first; freshness only breaks ties.

## the singularity

**one user action whose result also gives the sponsor what it wants.** every idea is written as:

> **when** <person> **<does one action>**, **they get** <result>, **and <sponsor> gets** <what it wants>.

- roux: when friends each tap once, they get a fair restaurant near the middle, and flynet gets diners sent to blackbird.
- rummage: when a player opens a drawer to hide or seek, they get the game, and lux3d gets its articulated furniture used as something you play with.

if you can't fill in both halves, it isn't an idea yet.

**the guarantee line.** most near winners named something the system enforces, in plain words: "payment is released only when the delivery passes", "everyone is paid or nothing moves", "can't default". add one to each finalist: "<what> can't / only when / automatically <what>". the demo's turn (step 5) is that guarantee holding under attack. the line becomes the north star in `docs/PLAN.md`; features neither half needs go on the cut list.

## 0. what the human has seen (5 minutes)

an agent can't see real people; the human can. ideas start from what they've noticed, when it fits.

1. read `problems.md` and `lane.md`. pick the notes that **fit this event**; don't force a money note onto a 3d jam.
2. **some fit:** at least 2 of the ideas build on them.
3. **none fit:** ask the human 3 quick questions written for this event's theme, one line or a voice note each (payments: "who around you lost money or time on a payment this month?" · a game or 3d jam: "what game or toy did you love, and what would you make if 3d models were free?" · dev tools: "what wasted your time in your last build?"). save useful answers to `problems.md`. send the questions in one message and carry on with the sponsor angles while you wait.
4. nothing real comes up: go to the sponsor angles. such an idea is marked **agent-only**; it can still win, but say so.

## 0.5 the rubric (5 minutes)

every event scores something different. copy the event's scoring criteria into `docs/BRIEF.md` (the judging rubric, the faq, and what past winners had in common) and turn each criterion into a yes/no question an idea must answer. dev3pack's ai judge scored "serves a specific region and explains the local need"; another event rewards technical depth or developer tools instead. don't carry one event's taste into the next: a local or regional angle only when this rubric or its past winners show it scores. the human finds a forced local angle cringe.

two questions hold for every event:

- **who loses what without it?** name the person and the cost. "a key might get lost" is weaker than "a family's money is stuck".
- **who wants it?** 3 real reactions (replies, dms, a post) before the 50% mark, shown in the readme and film. building in public counts. the human has no testers on call, so the agent drafts the post and the human sends it.

## 1. eight one-liners, then three

write 8 singularity lines quickly, from these angles (overlap is fine):

1. **the sponsor's business:** more users, transactions, merchants, listings for them (roux)
2. **a person with real stakes** the sponsor tech helps (eighty: medicaid work-hours proof)
3. **the sponsor's newest or least-shown feature** doing a real job
4. **what the sponsor's own developers need:** guardrails, testing, observability (leash)
5. **a world the human knows:** traders and cash habits, crypto communities, geology and mining, webtoon creators. plain, universal framing; a regional angle only when §0.5 shows the rubric scores it
6. **the lane** (`lane.md`), only for money, payments and agent events
7. **a mechanic that's fun on its own** (game and creative events: rummage's opening drawers)

pick the best 3. for each, add:

- **the gate:** what a judge must have in hand, and whether we can pass every disqualifier
- **proof:** what a judge can check (a mainnet tx, a real api result, a playable link)
- **the winners-post lines:** the two sentences the sponsor could publish: what someone did, and why that earns this award. underline the claim the demo must prove. (try writing stockup's honestly: "users bought tokenized stocks **with the binance web3 wallet**" — it wasn't true, and that shows before building.)
- **the proof frame:** a sketch of the one screenshot you hope to capture at the payoff
- **the hero moment:** "in the first 30 seconds, the user ___ and <the judges' sponsor feature> makes ___ appear live." the user's own input, the sponsor's hardest feature, on screen. (aholo's 1st place: the user's own photo becomes a 3d character in the book.)
- **the baseline:** "without <sponsor or our tool>, ___. with it, ___." and how it gets measured (jenny's moneyowed-nvidia: with the tools 12 of 12 jobs done, the same model alone 2 of 12).
- **the turn:** the moment in the film where something goes wrong and the product handles it: an attack, bad input, an outage, a cheater (enoch's clasp: the app turns hostile and is shut down four ways).

## 2. score each finalist 0–2 (out of 16)

| test | 2 means |
|---|---|
| sponsor | turn off the sponsor call and a promised result disappears |
| both halves | the user's payoff and the sponsor's payoff come from the same action |
| gate | every disqualifier can be passed, and the riskiest call works in hour 1 |
| real | runs on real data / mainnet / production apis inside the window |
| buildable | the one journey passes its checks by the 50% mark |
| hero | the judges' sponsor feature runs live from the user's own input in the first 30 seconds |
| baseline | there's a measurable with-vs-without result a judge can rerun |
| rubric | yes to every scored criterion from §0.5, and the track prompt's headline mechanic plus two of its named tools |

0 on **sponsor**, **gate** or **real** is out. ties go to the idea built on something the human noticed.

## 3. collision check (10 minutes, top 2 only)

search this event's gallery and past editions (devpost, dorahacks; research hosts: the host's past project pages and github repos dated inside the window), github and x, the host's own list of example ideas, and the last month of repos from jenny, tim, enoch and mrnetwork (they enter the same events). on a close match, name the wedge in one line or drop it. list earlier waves' winners; the pick must not clone them. the list goes in `AGENTS.md` → don't clone.

## 4. the cold test, then one critique

1. **cold test (no humans needed):** give a fresh agent with no project context only each finalist's gallery card (name + one line + the proof-frame sketch). ask: "what would you try first, and what do you expect to happen?" a correct guess means the promise lands; a wrong one means rewrite the line.
2. **one critique:** a different model plays the sponsor's judge over the top 3: "would i publish this in our winners post? what would make me forget it?"

**the predicted scorecard** (`templates/SCORECARD.md`, tim's habit): for each finalist, score it per criterion against the closest past winner, with a "missing" column. the missing column is the build list.

send the human, phone-sized: per finalist the singularity line · score · winners-post lines · what the human noticed behind it (or "agent-only") · a recommendation with the trade-off.

**STOP:** the human picks.

## 5. write the plan and the checks

1. `docs/PLAN.md` from `templates/PLAN.md`: the north star (the singularity line, the cut list), the journey table (J1…J5 with "done means: what a judge sees" and the sponsor step marked), the clock with start and deadline.
2. `checks/journey.mjs` from `templates/journey.mjs`: one check per step, run at phone width against the live url. the sponsor step ties the sponsor's real response to a fresh input. add a fail-closed row (`J3!`): with the sponsor blocked, the app must not show success.
3. **prove the checks bite:** run `node scripts/status.mjs` against a url with no app yet (a blank page or the spike's url: the app isn't built before the plan gate). every step must fail. a check that passes now is worthless; rewrite it.
4. propose the plan gate (`hack.mjs gate plan "approve: …"`) with the journey table and the status board. the human's `approve` passes it (with the rails, `status.mjs --approve` is off: the gate is the approval); commit.

## one entry, many tracks (jenny's pattern)

when an event has several tracks, partner use cases or bounties, build the entry once with a clean core, then add a thin repo or folder per track: its own results table against a baseline, its own `evidence/` and its own rerun command, named for that track's use case (jenny's moneyowed: one core, six partner repos at the same event). this is about the current build, not re-entering an old project: ideas still start fresh. what carries over between events is shared code (`templates/core/`: guard, evidence, receipts, telegram), so day one starts on working plumbing.

## don't

- don't pick an idea because nobody else would think of it. pick it because the sponsor's judge would want it.
- don't build your own platform for people who live somewhere else (mnemo built its own feed; the reported winner was a telegram bot).
- don't plan seeded or fictional data as the main proof.
- don't hang a scored feature on access you don't have yet (strip's ai drafting stayed "blocked").
