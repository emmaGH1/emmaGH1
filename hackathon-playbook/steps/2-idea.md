# step 2: idea (90 minutes, mostly without the human; 45 in a sprint)

> in a sprint: taste 3 winners, 20 seeds, the tournament on 4 posts; finalists get the gate, proof, baseline and turn only; collision check 5 minutes; no cold test.
>
> the human's part: one optional question (§1) and the pick. everything else runs while they're away.

> output: `docs/IDEAS.md` (taste, seeds, launch posts), then `docs/PLAN.md` (from `templates/PLAN.md`) with the journey, and `checks/journey.mjs`. the human picks one idea and approves its checks.

**why our ideas lose: two entries in the same room.** fly.io hacksgiving, weird uncle category, 300+ entries.

| | bramblemoor (ours, unplaced) | one, 1.0 fm (reported winner, weird uncle) |
|---|---|---|
| the line | "my ai butler drafts my emails, then gossips about me below stairs." needs a second sentence to explain | "this radio station has one listener." you get it in three seconds |
| what it does | errands are a pretext for a story; nobody comes back tomorrow | reads ~1,300 posts a day he'd scroll past and airs a newscast **every hour**: a real job, on real input, every day |
| the form | a cast of characters (a pig butler, a cat) invented for the demo | a radio station: hour clocks, music meetings, station ids. everyone already knows how it works |
| the point of view | a plot (a cover-up) | a thesis: **"the model writes the words but doesn't get to pick what airs"**; plain questions with probabilities, then ordinary code decides. judges quote this |
| the sponsor | checkpoint restore used as a plot twist | a sprite is an always-on computer, and the station never stops: the sponsor is why it exists |
| honesty | receipts for every call (good) | it scores its own picks each morning: "0 of 5. i left it up" |
| the person | posted by a brand account | "i've been on the radio for 20 years": the builder's own life, 13 years of his playlists |
| the reach | 47 views | 7.8k views |

our process made bramblemoor: "show the sponsor's newest feature", "a turn where something goes wrong", "outweird each other". each rule is fine; together they produce a feature tour dressed as a story. this step now starts from taste, and the sponsor rules filter at the end.

## the seven marks of a winning idea

1. **a real job, on real input, that runs again tomorrow.** it does something someone would want tomorrow, on live data, not a scripted scene.
2. **a familiar form.** it borrows something everyone knows (a radio station, a newspaper, a court, a shop, a referee, a weather report), so the pitch needs no explaining and the details write themselves.
3. **one thesis.** a sentence about how the tech should work that a judge can disagree with: "the model writes, code decides", "the agent can spend, but only what the receipt proves". plots aren't theses.
4. **the sponsor is the engine, not a scene.** take the sponsor's core primitive (always-on computer, payments, 3d models, a chain's finality) and ask what can only exist because of it. a sponsor feature used once as a twist is a feature tour.
5. **a three-second line.** under 8 words, funny or surprising, and also the promise: "this radio station has one listener." if it needs a second sentence, it's not ready.
6. **an honest edge.** it shows its own failures or limits on the front page (self-scores, a "quiet hour" when nothing cleared the bar, receipts). judges trust what admits it can be wrong.
7. **a person with a stake.** someone who'd use it, ideally the human. borrowed stakes work too: a real community with a named, current problem. a cast of invented characters is not a person.

weird and fun categories still need marks 1–4. "weird" wins when a serious idea wears a funny form, not when the form is the whole idea.

## 0. taste first (15 minutes, before any idea)

write `docs/IDEAS.md` from `templates/IDEAS.md`. `## taste`: at least 5 past winners, each one line: what it was, which prize, and which marks it hit. sources, in order:

1. this event's past editions and this sponsor's other events (winners posts, devpost/dorahacks galleries, the sponsor's blog and x).
2. the same category elsewhere (a "most creative" or "weird" prize, an ai-agents track, a defi track).
3. `cases.md` and the bramblemoor/one pair above.

add 2 entries that **didn't** place, and the mark they missed. the gate checks this section.

## 0.5 the rubric and the judges (5 minutes)

copy the event's scoring criteria into `docs/BRIEF.md` and turn each into a yes/no question. list each judge and their company: an idea that uses a judge's own product starts ahead (5 of 6 fly.io judges came from partners bramblemoor didn't use). a local or regional angle only when the rubric or its past winners show it scores; the human finds a forced local angle cringe.

two questions hold for every event:

- **who loses what without it?** name the person and the cost.
- **who wants it?** 3 real reactions (replies, dms, a post) before the 50% mark. the agent drafts the post and the human sends it.

## 1. the human's material (2 minutes of their time, optional)

one message, one question, answerable from a phone: **"what do you scroll past, redo by hand, or know better than most people? one line, or skip."** don't use old chats or personal history unprompted (the human asked for this). read `problems.md` for notes the human saved with `note:`; use the ones that fit this event, and don't force them.

no answer within 20 minutes: carry on. the seeds below don't depend on it.

## 2. thirty seeds, from more than one mind (20 minutes)

write at least 30 one-line seeds in `## seeds`. use at least two model families (for example claude and gemini, or claude and muse), each generating on its own before seeing the other's list, so the lists don't converge. each generator gets the taste list, the rubric and the judges, and fills this pattern:

> **<a familiar form>** for **<someone>**, fed by **<a real live input>**, where **<the sponsor's primitive>** is why it works. thesis: **<one sentence>**.

push for range: at least 10 forms, at least 5 different live inputs (public posts, github events, prices, weather, transit, government data, the user's own files or inbox, on-chain activity). include 5 seeds from the old angles (the sponsor's business, a person with real stakes, what the sponsor's developers need) so the plain good ideas stay in the race.

## 3. kill fast (10 minutes)

cut every seed that fails any of these, in one pass, with the reason in a word:

- **stranger:** a fresh model reads only the line and explains it back. wrong explanation: cut or rewrite.
- **tomorrow:** nobody would open it a second time. cut.
- **engine:** the sponsor appears in one scene, or switching sponsors changes nothing. cut.
- **cast:** its main content is invented characters with no job. cut.
- **gate:** a disqualifier fails, or the riskiest call needs access we don't have. cut.

keep 5 to 8.

## 4. the launch post comes first (20 minutes)

for each survivor, write the post the human would put on x on submission day, first person, under 200 words, in the human's plain voice: what it is, what it does every day, the thesis, what's real, one honest line. then the poster line (mark 5) on its own.

then run a **pairwise tournament**: a fresh model (not the one that wrote the posts) gets the judges' bios, the rubric, the taste list and two posts at a time, and answers "which would you vote for, and which line would you quote?". pairwise beats scoring out of 10 (self-scores drift: near spent 9 h 48 chasing 9/10). the top 3 become finalists, and their posts go into `## launch posts`. the gate checks this section.

## 5. the sponsor filter on the finalists

**one user action whose result also gives the sponsor what it wants.** each finalist is also written as:

> **when** <person> **<does one action>**, **they get** <result>, **and <sponsor> gets** <what it wants>.

- roux: when friends each tap once, they get a fair restaurant near the middle, and flynet gets diners sent to blackbird.
- one, 1.0 fm: when the hour comes round, he gets a newscast of what mattered, and fly gets a sprite that never sleeps doing real work.

if you can't fill in both halves, it's out.

**the guarantee line.** most near winners named something the system enforces, in plain words: "payment is released only when the delivery passes", "everyone is paid or nothing moves". add one to each finalist: "<what> can't / only when / automatically <what>". often it's the thesis in enforceable form (one: "the model can't choose what airs"). the demo's turn (step 5) is that guarantee holding. it becomes the north star in `docs/PLAN.md`; features neither half needs go on the cut list.

for each finalist, add:

- **the gate:** what a judge must have in hand, and whether we can pass every disqualifier
- **proof:** what a judge can check (a mainnet tx, a real api result, a playable link)
- **the winners-post lines:** the two sentences the sponsor could publish. underline the claim the demo must prove. (try writing stockup's honestly: "users bought tokenized stocks **with the binance web3 wallet**". it wasn't true, and that shows before building.)
- **the hero moment:** "in the first 30 seconds, the user ___ and <the judges' sponsor feature> makes ___ appear live."
- **the baseline:** "without <sponsor or our tool>, ___. with it, ___." and how it gets measured.
- **the turn:** the moment something goes wrong and the product handles it, ideally the guarantee holding.

## 6. score each finalist 0–2 (out of 20)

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
| taste | hits at least 5 of the 7 marks |
| line | a fresh model explains the poster line back correctly, and the launch post won its pairs |

0 on **sponsor**, **gate**, **real** or **taste** is out. ties go to the idea built on something the human noticed, then to the tournament winner.

## 7. collision check (10 minutes, top 2 only)

search this event's gallery and past editions (devpost, dorahacks; research hosts: the host's past project pages and github repos dated inside the window), github and x, the host's own list of example ideas, and the last month of repos from jenny, tim, enoch and mrnetwork (they enter the same events). on a close match, name the wedge in one line or drop it. list earlier waves' winners; the pick must not clone them. the list goes in `AGENTS.md` → don't clone.

## 8. the cold test, then one critique

1. **cold test (no humans needed):** give a fresh agent with no project context only each finalist's gallery card (name + one line + the proof-frame sketch). ask: "what would you try first, and what do you expect to happen?" a correct guess means the promise lands; a wrong one means rewrite the line.
2. **one critique:** a different model plays the sponsor's judge over the top 3: "would i publish this in our winners post? what would make me forget it?"

**the predicted scorecard** (`templates/SCORECARD.md`, tim's habit): for each finalist, score it per criterion against the closest past winner, with a "missing" column. the missing column is the build list.

send the human, phone-sized: per finalist the **poster line**, the launch post, the thesis, score, what the human noticed behind it (or "agent-only"), and a recommendation with the trade-off. the human judges posts, not tables: they read the post the way a judge will.

**STOP:** the human picks.

## 9. write the plan and the checks

1. `docs/PLAN.md` from `templates/PLAN.md`: the north star (the singularity line, the cut list), the journey table (J1…J5 with "done means: what a judge sees" and the sponsor step marked), the clock with start and deadline.
2. `checks/journey.mjs` from `templates/journey.mjs`: one check per step, run at phone width against the live url. the sponsor step ties the sponsor's real response to a fresh input. add a fail-closed row (`J3!`): with the sponsor blocked, the app must not show success.
3. **prove the checks bite:** run `node scripts/status.mjs` against a url with no app yet (a blank page or the spike's url: the app isn't built before the plan gate). every step must fail. a check that passes now is worthless; rewrite it.
4. **an event of 4 days or less** (opening to deadline): the human's idea pick approved the plan, so `hack.mjs gate plan` passes at once, locks the plan and checks, and starts the build. send the human the journey table as you start; `replan <why>` reopens it and then needs their `approve`. longer events: propose the plan gate (`hack.mjs gate plan "approve: …"`) with the journey table and the status board. the human's `approve` passes it (with the rails, `status.mjs --approve` is off: the gate is the approval); commit.

## one entry, many tracks (jenny's pattern)

when an event has several tracks, partner use cases or bounties, build the entry once with a clean core, then add a thin repo or folder per track: its own results table against a baseline, its own `evidence/` and its own rerun command, named for that track's use case (jenny's moneyowed: one core, six partner repos at the same event). this is about the current build, not re-entering an old project: ideas still start fresh. what carries over between events is shared code (`templates/core/`: guard, evidence, receipts, telegram), so day one starts on working plumbing.

## don't

- don't pick an idea because nobody else would think of it. pick it because the judges would quote it.
- don't build a cast of characters as the product. a character may front a real job (the station's hosts); it can't be the job.
- don't use the sponsor's feature as a plot twist. the feature runs the thing every time.
- don't hold "outweird each other" rounds. weirdness without a job is how bramblemoor happened.
- don't build your own platform for people who live somewhere else (mnemo built its own feed; the reported winner was a telegram bot).
- don't plan seeded or fictional data as the main proof.
- don't hang a scored feature on access you don't have yet (strip's ai drafting stayed "blocked").
