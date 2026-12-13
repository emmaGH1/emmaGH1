# cases: why the playbook says what it says

> the evidence behind the laws. read at the postmortem, or when a law seems wrong; not at every kickoff. dates are 2026. "built" means first to last commit in the repo.

## the win

### roux · runtime agent week, flynet track · **won**

- built sep 16–19. scaffold at 17:01, landing page at 17:13: coding in the first hour, **without the playbook**. no ideation, primitives or judge-story docs.
- idea: friends each tap once; roux picks a fair blackbird restaurant near the middle, with a live perk. **it sends diners to the sponsor's restaurants**: the sponsor's business, in one sentence.
- real flynet data, with live-versus-sample labels driven by what actually loaded; upstash so meetups survive serverless; tested on two real phones.

## the losses, next to what won

| entry | event and window | when built | what we lacked | what won, or what the bar was |
|---|---|---|---|---|
| **strip** | builder.io agent-native · 2 weeks (oct 27 – nov 9) · usefulness and execution 40% | nov 8–10, the final weekend | low stakes (a comic of release notes). the judged ai drafting was "blocked on an approved connected test account" at submission. 17 docs in `docs/` | **eighty** (jenny): best use of agent-native and a top-5 cash prize (all five within 0.2 points). people on medicaid prove 80 hours of work a month from their phone: a telegram voice note or pay stub photo, "do my month", a proof packet. web, telegram and claude via mcp share the same actions. 1st: muscle memory |
| **city-money** | monad metropolis · 6 weeks (sep 1 – oct 13) · judges verify what was built in the window | oct 13–14, the last day | testnet, a fictional neighbourhood and merchant | **kanmani** (1st, cleanverse bounty): 330 commits from sep 16, monad mainnet, 1,009 tests, read all 10,418 agents in monad's registry and found 123 of 198 payment claims point at missing transactions |
| **normandy** | binance agent os mini · 7 days · track a paid 53 places | sep 8 only, while also building sloth, apilot, directorops, calliope and orville | the agentic wallet was never paired; it used binance's public price api. a travel flow that was a fixture | **leash** (track a winner): guardrails over 316 binance mcp tools, claude code hooks, 217 tests. peers in the same track: rove catalogued 81 agent os tools; deltr placed real mainnet orders through the agentic wallet |
| **mnemo** | creative minds jam #1 · 4 weeks | the longest effort, adapted from an earlier x layer project | ran on localhost; agent verdicts cached; 20 comments written for the demo; its own feed rather than where fans already talk | reported winner of the moderation track (unconfirmed): **keeper**, a telegram community steward that remembers members, flags spam for review and sends welcomes and digests on its own |
| **coby** | revenuecat shipaton · aug 1 – sep 30 · must be live on a public store; judges screen out entries without a valid store url | sep 29 – oct 1, the final two days | sideloaded apk, revenuecat test store: **failed the first screen** | 58 winning apps, all live on a store (except the student next gen award) |
| **stockup** | bnb hack: tokenized stocks · sep 16 – oct 11 · co-hosted with binance web3 wallet · tie-break: depth of web3 wallet api use · dx report 25% | oct 10–11, the final two days | used rabby and pancakeswap v2, not the co-host's wallet. our own `docs/JUDGING.md` listed the agentic wallet and agent studio bounties and we built for neither. (good: a real mainnet swap and a dx report) | moi (1st), **4lpha** (2nd + best use of agentic wallet), redeye, tare, **firstshare** (5th + best use of bnb agent studio) |
| **orville** | aws agents for humans · aug 10 – sep 14 · 1,043 submissions | sep 13–15, the last day and after | two days against five weeks of competition | full winners list not found |
| **gann** | moonpay paybox chapter 1 · 36 hours (oct 16–17) · judged on usefulness, completeness, creativity, technical execution | oct 17–18, on time for a sprint | hypothesis: a test course for developers' agents, not a plugin a paybox user would install for their own money (the event's categories: consumer finance, merchant tools, creative, predictions) | winners not found. ditto (jennycruzy), stripr (mrnetwork) and aislerun (tim) were in it too |

## the patterns

1. **sponsor core not doing the job** (v4 law 3, the sponsor does the job): strip, normandy, stockup, mnemo.
2. **fiction as the proof** (v4 laws 2 and 4: real action, measured proof): city-money, mnemo, normandy.
3. **low stakes** (v4 law 2: one action, two payoffs): strip, mnemo, normandy.
4. **claims a judge couldn't check** (v4 law 4 and step 6): none of the 9 repos has an `evidence/` folder, a judges file or one command that re-checks the live claims. stockup had 17 probe and verify scripts in `scripts/` but nothing pointed a judge at them.
5. **a missed disqualifier** (v4 law 1, qualify first): coby.

**correction (nov 17):** v3 first said the main pattern was starting late. the serial winners' own repos say otherwise. they also build in 2–5 days and overlap several events (below). 7 of 8 losses were built in 1–3 days, but so were most wins. time isn't what separates us; what's built in that time is. **v5 adds:** time doesn't win by itself (mnemo got ~18 days and lost), but under a quarter of the window rarely leaves room for the work that does (law 6, and the load below).

## what serial winners do (from their repos, nov 2026)

### how long they build, and how many at once

first to last commit, recent repos:

| who | project | days | commits |
|---|---|---|---|
| mrnetwork | kestrel · incorpr · reqlab · brokro | 2 · 4 · 4 · 5, all inside nov 6–14 | 144 · 184 · 84 · 73 |
| jenny | ditto · tug · adelanto · unhuntable | 1 · 2 · 5 · 9 (adelanto and unhuntable overlap) | 20 · 70 · 78 · 113 |
| tim | reissue · sidecar | 2 · 2 active days, both in early nov | 91 · 61 |
| enoch | cadence · pavilion · backstop | 3 · 4 · 3 | 102 · 39 · 128 |
| us | roux (won) · strip · stockup · coby | 4 · 3 · 2 · 3 | 35 · 36 · 97 · 64 |

short bursts and overlapping events are normal for them. what differs is below.

### 1. an event spec the agent reads every session (mrnetwork)

kestrel's `CLAUDE.md` opens with the event, the deadline in UTC and the one-line pitch, then:

- **the rubric mapped to features**, weight by weight ("execution 30%: 100% real live rpc reads… zero fake mock json")
- **previous winners it must not clone** ("does not clone wave 1 projects: corvo edge, onetoken…")
- **verified constants**: every contract address and rpc "verified live on 2026-11-04 · do not guess"
- **gotchas found by hand** (robinhood chain's firewall returns 403 to default user agents)
- **invariants**: zero mock data, bigint everywhere, simulate before every write
- **how the judges read it**: the event's ai crawler fetches `/` and every internal link, so the landing page is server-rendered with no wallet gate, and there's an `/llms.txt`

the sponsor's live mcp server and official skills sit in the repo. (correction, dec 12: slash commands appear in only 2 of his repos, 5–11 lines each: checkpoints the agent reruns, not prompts that build the app.) truvian's `CLAUDE.md` keeps a "verified facts" list and "open unknowns: do not invent endpoints".

### 2. evidence a judge can re-run (jenny, enoch)

- jenny has an `evidence/` folder in 22 of her 54 repos since aug; enoch has one in clarilot, cadence and runva. they hold raw json from real runs: deposits, loans, transactions, evaluations.
- unhuntable's `JUDGES.md`: "every claim, where it lives in the code, the test that checks it, and the command that shows it". one command (`node tools/check-live.mjs`, no install, no account, no money) prints pass/fail for 15 live claims and ends "15 of 15 passed".

### 3. the hard part first, with real money (jenny)

ditto's build log: "before any planning, i put 1 dollar into aave and took it back out. that showed the whole thing could work." a fixed test budget (8 usdc), every test returns the money. showme's log marks each account check observed or unverified before any feature work.

### 4. a plain build log (jenny)

`BUILDLOG.md`, dated, in plain words: the ideas dropped and why, the money rules, every failed test and its fix ("a one-unit shortfall on optimism… we kept the rule and didn't loosen it to make the test pass"). it reads as honest and complete, which is what "completeness" criteria reward.

### 5. sponsor notes and upstream fixes (tim, jenny)

- tim's `SPONSOR_BEHAVIOUR.md` (sidecar): what the sponsor's sdk really did, each item tagged live read, test or fork, with measured p50/p95 latency and gas per transaction. a dx report with numbers.
- jenny's trueup sent pull requests to the tools it found bugs in; the sponsor (neatlogs) merged one and fixed 16 more findings during the event.
- tim's `DECISIONS.md` (rejected products and why) and `REVIEWS.md` (bugs found by adversarial review, each now covered by a test).

### 6. the sponsor's own agent tooling in the repo

jenny's aegis-skills ships okx's official agent skills in `.agents/skills/`; kestrel connects the sponsor's mcp. the agent writes against the sponsor's real docs, not its memory.

### still true from the first pass

- **mainnet and numbers first:** incorpr: "75 mainnet transactions recorded… including 11 that the vault refused."
- **a judge path with no wallet:** animr's "judges, start here: a 2-minute guided tour".
- **a video link in the readme** (enoch about 54%, mrnetwork about 41%, us 17%); mrnetwork keeps a `video/` folder in most repos.
- **submission answers in the repo:** brokro's `SUBMISSION.md` keeps the form answers version-controlled.
- **many prize slots, many losses:** tim's profile claims 22 placings in a year, including 2nds, 3rds, tracks and categories; one first in our window is verified. see "the four, measured" for real hit rates.

## the four, measured (dec 12)

four opus agents read every repo jenny, tim, enoch and mrnetwork created from aug 1 to dec 12, and checked results against winners pages where they exist. many events announce only on x, which agents can't read, so a lot of results stayed unknown. win counts on profiles are the builders' own and include tracks and categories.

| | entries since aug 1 | per week | verified placings | verified firsts | near | what their wins have in common |
|---|---|---|---|---|---|---|
| jenny | ~45 | ~3 | 2 (redeye 3rd at bnb tokenized stocks; eighty best use + top 5 at builder.io) | 0 | unhuntable: no | the co-host's newest product doing a real person's job, shown in one scene |
| tim | ~75 | ~4 | 1 (scrutineer, hack apertus track 1b); ~13 self-reported | 1 | unstuck: no | small rooms judged on depth; the brief answered word for word; a finding as the title |
| enoch | 27 | ~1.4 | 2 (a 3rd at backblaze; a leaderboard slot at algorand x402) | 0 | backstop: no | rooms judged on the sponsor's own infrastructure; keys or real money at stake |
| mrnetwork | ~58 | ~3 | 3, ~$1,600 (a 2nd in a small track; a "best use of" bonus; a social prize) | 0 | incorpr: no | thin side prizes, each the literal brief of that slot |
| us | ~25 | ~1.8 | 1 (roux) | 1 | no | a consumer product built for the sponsor's business |

what this says:

- **nobody here is a machine that wins.** verified hit rates run from about 4% (jenny) to 8% (enoch); most results are unknown or self-reported (tim's ~17% is his own count). all four lost near. enoch and mrnetwork lost builder.io, where jenny's eighty placed. mrnetwork and tim missed the bnb tokenized-stocks round where jenny took 3rd and our stockup missed.
- **the room decides more than polish.** each of them applies the same polish to wins and losses. enoch wins infrastructure rooms and loses product rooms; tim wins small depth rooms and loses mass ones; mrnetwork wins thin side slots and loses crowded tracks. → law 8, triage §1.5.
- **none of them shares app code between events.** they reuse a method: a starter repo (enoch's identical toolchain in 11–13 repos), an agent kit (an event CLAUDE.md with the rubric, verified constants and invariants; the sponsor's mcp and skills), a readme skeleton, an evidence shape, and a video toolkit (mrnetwork's in 10–13 repos).
- **phase 0 before code.** jenny's private notes gate app code behind real account calls with hard stops; enoch's first real commit burns down the riskiest sponsor call; tim's build order opens with a live probe. → step 3, phase 0.
- **what each does that the others don't:** jenny gets the sponsor to fix its own tool and puts that in the one-liner; tim predicts his score per criterion against named past winners before building and works the cheapest raise (`templates/SCORECARD.md`); enoch builds the attack into the product (break → repair → prove, a security lab judges can try); mrnetwork builds for the ai judge (server-rendered pages, `/llms.txt`, rescoring on the event's own scorer, simulated judge panels).
- **where we're already ahead:** a verified first; a written post-mortem loop (none of them shows one, and mrnetwork sent the same template into five big-track losses); and the idea type that wins crowded rooms.

full studies, with every link: `/data/workspace/rivals/` on the vps (kept out of this public repo).

## two losses read again (dec 12)

### city-money vs kanmani · monad metropolis, cleanverse bounty

the cleanverse award was one prize, $2,000, and kanmani took it ([monad's winners post](https://x.com/monad/status/2120551113610953111)).

| | city-money (ours) | kanmani (won) |
|---|---|---|
| built | 10 hours, oct 13 17:19 → oct 14 03:00 utc, in a 6-week window | ~4 weeks, 330 commits from sep 16 |
| network | monad **testnet** | monad **mainnet** |
| world | a made-up neighbourhood, merchant and program; test identities at level 70 and level 1 | real: read all 10,418 agents in monad's registry |
| result | a checkout that works, capped by a shared test allowance | a finding: 123 of 198 payment claims point at transactions that don't exist |
| cleanverse | real cvi/cva on testnet, well proven (issue, pay, rejected transfer) | cleanverse identity on the real network |

city-money's proof table was good. what it proved was a demo. the judges of a "best integration" bounty picked the entry that used the integration on the real network, with real data and a result nobody had seen. → law 3 (mainnet when the chain is live), law 6 (10 hours of a 6-week window).

### strip vs eighty · builder.io agent-native

- **the judged feature never ran for a judge.** builder.io's ai drafting was the point of the event. strip's state file, written the night before the deadline: "no builder.io/provider/model request or connection was made". it waited on "an approved connected test account" that only the human could give. → step 3: what the judged feature needs from the human is asked in hour 1.
- **judges had to do setup.** the readme's live demo said "sign up with your own account… ai requires your own approved builder.io/provider connection". → step 6: no sign-up, no key of their own.
- **the readme opened on the template.** its first lines were "# builderio hack / created in t3 code", the same mistake the apart repo made a week later. → `preflight` blocks it.
- **effort went where it was safe.** 98 tests, serverless sync tuned from minutes to 1–5 seconds, a region move from virginia to frankfurt, two deploy scripts. all real, none of it judged. the board would have shown J2 (the ai drafts the strip) red the whole time.
- **the readme hedged up front.** "verification boundary… no humour or physical-phone acceptance is claimed" sat above the fold. honesty goes where it matters (step 6), not as a disclaimer on the first screen.
- **what won:** eighty (best use and top 5, jenny): a real person's stakes (medicaid work-hours proof), telegram voice notes, and the same actions across web, telegram and claude via mcp. the ai ran.

### worldworks and subsidized-state · near hackathon (didn't place; 39 track winners announced dec 4)

source: [@ilblackdragon's thread](https://x.com/ilblackdragon/status/2128944680113144094), read from the human's screenshots.

**games: what won.** bitty beasts (an ai tamagotchi: a cat nft that owns itself and pays for its own thinking) · kinlings (a shared valley where each creature is a real near account) · dragon link (a pocket dragon with a real economy: hatch, link with a friend, beat the boss together). all three put the track prompt's headline on screen: creatures that are accounts with their own money, played with other people. worldworks was a single-player routing puzzle with simulated customers. → triage: the track prompts are the rubric (now with the winners as evidence).

**investment thesis: what won.** three engines, one token (a long-term thesis, 21 charts anyone can rebuild with one command) · hold near (a hold rating to 2029: the intents business is resilient, the holders' claim on it is still small) · near hub (a thesis that tests itself: 19 claims with pass marks and the sql behind every chart). subsidized-state matched #1 and #3 on reproducibility and lost on scope: one measurement (0.32%), no rating, no horizon. → research.md: a thesis takes a position.

**across all 39 winners: a guarantee in the one-liner.** about two thirds state something the system enforces, in plain words: "payment is released only when the delivery passes" (kavren) · "everyone is paid or nothing moves" (nomad) · "an options market that can't default" (warrant) · "a cancelled event means an automatic refund" (tixpact) · "abandoned crews still get paid" (berthright) · "no withdrawal can be signed until the seal is broken" (bearer). → step 2: the guarantee line.

**our lane won, repeatedly.** pursestrings (an on-chain spending policy for ai agents, proven by two agent-run businesses), veto (every agent payment needs a second signer), keel (an ai treasury agent inside the company's rules), kavren and arras (escrow for agent work). "agents that move money safely, with receipts" took places in four tracks. 10kobo (1st, real world: usdc to naira at any nigerian bank) shows a local angle wins when it is the product, not decoration.

**both entries:** 17% and 4% of the window (law 6).

## the load (added dec 12, from our own commit history)

v5's first draft counted 9 logged losses. the repos show more entries than the log did: **11 entries between nov 11 and nov 30**, often two or three at once.

| entry | event | first → last commit | built |
|---|---|---|---|
| hermes-offgrid | hermes agent | nov 11 | 11 hrs |
| worldworks | near | nov 12 → 14 | 2.5 days |
| subsidized-state | near (same deadline as worldworks) | nov 14 | 14 hrs |
| clause | kane cli #2 | nov 18 → 26 | 8 days |
| rummage | aholo (31-day window) | nov 18 → 19 | 26 hrs of commits |
| semvi | tari | nov 20 → 21 | 1.3 days |
| halte | qorechain (28-day window) | nov 21 → 27 | 6 days |
| speedy-santa | cerebras / openclaw | nov 22 → 23 | 2 hrs |
| baton | dev3pack solana | nov 28 → 29 | 17 hrs · #185 of 551 |
| glask | even realities (7-day window) | nov 29 | 5 hrs |
| bramblemoor | fly.io (7-day window) | nov 29 → 30 | 9 hrs |

9 of 11 got under 3 days. this isn't starting late on one event; it's spreading the same days across many. the rivals enter as often or more (1.4 to 3 entries a week), and none of them shares app code between events (dec 12 study). what they reuse is a method: a starter repo, an agent kit, a readme skeleton, an evidence shape. → law 6: every entry gets a budget of hours at triage (v7: parallel entries are allowed, unbudgeted ones are not).

## what v5 added (dec 11): four winning repos, read closely

- **jenny, moneyowed-nvidia:** one product (moneyowed) split into six repos for one event, one per partner use case, each naming the partner's own use case numbers. opens on a cost-per-completed-job table: nemotron with moneyowed's tools 12/12 at $0.006 a job, the same model alone 2/12. then dollars: the rules engine recovers $11,500 of $11,500 owed, the best model alone $8,000 with a $200 wrong claim. answers written before any run; every transcript in `evidence/`; one command reruns it. → law 7, one entry many tracks.
- **tim, scrutineer (1st, hack apertus track 1b):** the title is the finding ("in french or english it will usually tell you rejected, whatever actually happened"). one anecdote, then every swiss federal vote since 1990: 6,716 questions, 8 question types, a control that hides the title, a question about a vote not yet held. a dated claim ledger before the first request; the headline claim failed and he reported it. dataset on hugging face, gold from the official record pinned by hash. → `steps/research.md`.
- **enoch, clasp (overall winner, nervos fiber infrastructure):** banner, one promise, youtube demo embedded, "verify it yourself in 30 seconds" (three commands, expected output), a real testnet proof section, a security lab ("attack it and watch it win"), an honesty table of what's real vs simplified. the film has a turn: the app turns hostile and is shut down four ways. → step 5's turn, step 6's verify block and honesty table.
- **aholo winners (rummage's event):** 1st, an ai pop-up book where the user's photo and kids' drawings become 3d live. 3rd included a robot sim with a surprising measured finding (a 57kg sandbag passed 8 of 10 runs, a skateboard under 3kg passed 0 of 10). 6 of 16 single awards were for popularity. the ¥100k "3d ai new species" award went unclaimed and becomes a fund and incubation program. → law 8, the community line in step 6.

## worked examples for v4 (nov 22)

### the singularity: roux

when friends each tap once, they get a fair restaurant near the middle, and flynet gets diners sent to blackbird. the same action pays both sides; that's why a sponsor judge could retell it in one sentence. a cold line for its gallery card: "where's fair for everyone?"

### the readme: rummage (aholo 3d jam, results pending)

the content was strong; the order served a verifier, not a first-time reader.

- **before:** a 420px logo, five links, one wide still of the library, then a bold wall of numbers with a caveat in brackets and "8 of 8 passed". section 2 was "one piece, end to end" with task `8288959` and urdf xml, before "the idea".
- **the fix:** the best readme was already in section 5: the yellow chest, the real motion prompt that made its drawers slide, and a seeded layout where one drawer holds the key. move those to the top.

```markdown
[BANNER: the rummage wordmark over a real frame of the wizard's study]

### The wizard has lost his keys. Open drawers, swing doors and lift lids to find them before time runs out.

▶ Play the Wizard's Study (?level=1&seed=11) · Watch the 2-min film · Judges start here

[HERO: a short loop from that layout: the yellow chest, tap the drawer with the key, hold so you see inside]
*Try the yellow chest in this room. One of its three drawers holds a key.*

Aholo Lux3D made the chest and gave each drawer its sliding motion. Rummage uses that motion when you tap.
All 55 pieces of furniture across the five rooms were made this way. No furniture joint was rigged by hand.

Play by day, search by flashlight at night, or hide a key and send the challenge to a friend.
The furniture is generated ahead of time, so you can play without an account or API key.

Curious how a piece was made? Choose **See how Lux3D built this room** on the title screen.
[SECOND IMAGE: the inspector panel, cropped so its labels read on a phone]
```

what moved down: hinge and slider counts (to proof), task ids and urdf (to "one piece, end to end" under judges start here), the video-staging notes (labelled where they appear in the film, details in the report), the hand-built picture and floorboard (mentioned where room secrets are described).

the repo itself isn't edited until results are out: judges may check commit dates against the window.

### the films: what six entries taught (nov 22, with astra)

the repeated mistake: **the viewer hears the answer before they've had a fair chance to see it.** polish isn't the problem; telling is.

- **strip (agent-native):** the best singularity we've filmed. at 0:36–0:50 the comic changes around "that crash was my coffee break", which survives word for word: anyone can judge that without reading an error. at 1:20–1:27 claude code tries the overwrite and gets `protected_element` beside the panel. **fix:** cut the 18 seconds of diagram between them; success, then the attempt that could fail, back to back. keep the honest "4x · edited recording" label.
- **pentryo (ryo):** the best hook ("your token dropped 9%. so did everything else. is it the market, or the token?"), and the spotlight on uni (scary, but near its expected move) against inj (off the line) teaches the rule. **but** ryo never returned a verified success; the replay used binance data and a different calculation. no recut fixes that: it's a red sponsor step at 25%. **fix:** open on uni's real drop and let the viewer place it before "scary, but normal"; put provenance beside the first plotted result.
- **subsidized state (near, research):** the balance falls and springs back, again and again, until the viewer spots the pattern before being told who pays. the research is the product, so editorial graphics are right. **fix:** attach one readable receipt to one red step; keep the rebuild-from-mainnet command as the closing evidence.
- **rummage (aholo):** the exploded yellow drawer becoming a hiding place (0:30–0:43) shows the sponsor's articulation at the point of use. but the key is found in 3 seconds on the first drawer opened: no seeking in a seek game, and the middle is a montage of labelled features. **fix:** three closed drawers, a beat to choose, one wrong or empty drawer, then the key; three features at most, each as a consequence in play.
- **kobo (meta, judged from code; the youtube cut couldn't be fetched):** after save, the name and amount travel from the review bubble into the exact ledger row: motion that lets you follow the money.
- **offgrid (hermes, script only):** the strongest beat (ask over ussd, the answer arrives by sms, dial back to page it) sat at 1:00–1:15, after `HELP`. lead with it.
