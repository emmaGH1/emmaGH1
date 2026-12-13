# step 1: triage (fit and plan)

> output: `docs/BRIEF.md` (from `templates/BRIEF.md`) and a phone-sized verdict. no ideas yet.

**commit or skip (law 6).** v4 said time is never a reason to skip. the results log says otherwise: 8 of 11 logged losses got 1 to 3 days of building, whatever the window (mnemo got ~18 and still lost, so time alone doesn't win), and the one win got 4 days of a 1-week event. the commit history is starker: 11 entries in nov 11–30, 9 of them built in under 3 days (`cases.md` → the load). so triage states the hours this entry gets, next to the other open entries (`hack.mjs board`; 2–4 focused days, or their hours spread across parallel entries, is the target) and the share of the window left (under 25% is a warning: the fit must be sharper). the human still decides.

read the official sources: the event page, the rules/terms, faq, judging, prizes, sponsor docs, and last edition's winners if there was one. read them yourself, or hand them to the reading model in the human's routing notes.

## 1. the facts

- **window:** the event's opening → deadline, converted to lagos time (WAT), plus the day you'd really start building and what share of the window that leaves. note any "ends today at 8pm ET" style traps.
- **disqualifiers:** every hard requirement becomes a checkbox. the usual ones:
  - live in a public store by the deadline (shipaton screens on a valid store url before anything else)
  - a specific chain or mainnet
  - the sponsor sdk must do "a real job" (builder.io)
  - work must be built inside the window; judges check commit history (monad metropolis)
  - video length, host, and whether only the first n minutes get watched
  - repo public or private (some research sprints forbid public until a safety review), team listed, eligibility, region
  - **publishing rules:** whether a public repo, video or post is allowed before judging or review ends (apart rogue ai: private repo, nothing published until the infohazard review)
  - a required developer-experience or feedback report
  - a ban on mass-generated or templated entries (gnome tavern screens for them)
- **mainnet:** is the sponsor's chain or product live on mainnet? how do you get the token (a sponsor grant, an exchange, a faucet)? **a sponsor grant with a screening cutoff is a second deadline**, often days before the real one (gnome tavern: free mainnet gnot only for builds screened 2 days early). the cost is usually trivial; access to the funds is the gate. do the rules require mainnet, allow testnet, or say nothing? what does one real run cost? say nothing = plan for mainnet (law 3). the human approves the small real-money budget.
- **judging:** criteria with weights, tie-breaks, special awards. copy them word for word.
- **the track prompts are the rubric.** copy every track's prompt, its headline ask and its "lean on" or suggested-tools list. the entry builds the headline mechanic and uses at least two of the named tools, or picks another track. (near games asked for npcs with wallets, player markets and nep-245; worldworks shipped a single-player puzzle with none of them.)
- **the prize map:** one row per host, co-host and special award: what it judges, weights, who's eligible, what proof it needs, which form field it goes in, whether it pays cash or credits, and the payout terms (tax withheld, transfer method, kyc). a **retention prize** paid later on real usage gets its own row: what counts as usage (own funded wallets usually don't) and for how long. pick one main prize plus the extras that fit the same build. (stockup's own notes named the wallet bounty; the build used another wallet.)
- **prize slots:** count every paid place: ranked places, honorable mentions, track prizes, bounties, **bonus and social prizes** (two of mrnetwork's three verified placings were a single "best use of" bonus and a social-posting prize). (binance agent os track a paid 53 places; shipaton named 58 winning apps; a single bounty pays one.)
- **judges:** sponsor devrel, engineers, vcs, a panel of 15, a community vote? unnamed ("the core team")? map the team's areas instead (the vm, auth, the sdk or mcp, partners) and build for the one closest to the entry.
- **the judge map:** every named judge, their company, and what that company sells. a partner whose staff judge you is worth more than any other integration (fly.io hacksgiving: 5 of 6 judges from typesafe ai, box, pinecone, ollama and apify). when the brief winks at partners, it means "use them". note the community vote's weight and where the voters are (aholo: 30% community, six popularity awards).
- **the example ideas:** if the host lists example projects, copy them. many teams will build them (apart epistemics: our idea was on their list).

## 1.5 the room (5 minutes)

the rivals' wins and losses split by the room, not by polish (`cases.md` → the four, measured). write four lines:

- **size:** expected entries (last edition, the registration count). small rooms (under ~100) reward depth; mass rooms (700+) reward a product people feel.
- **who judges:** sponsor engineers · investors · a community vote · an ai screen first (near: claude code and codex screened every entry).
- **judged on:** the sponsor's tech built deep (infrastructure) or a product a person feels (stakes, a scene).
- **the match:** our entry type fits this room, or change the idea type before step 2. an infrastructure idea in a product room is the most common way the four rivals lose.

when an ai screens first: a server-rendered landing page with no wallet gate, `/llms.txt`, the rubric's words in the readme's headings, and if the host publishes its scorer, run it before submitting (mrnetwork reran kestrel on the event's scorer).

## 2. what the sponsor wants more of

write one sentence. find it in the co-host, the special awards, the tie-break, the newest feature in the changelog, the launch blog post, the example apps, gaps in their docs and the complaints that repeat in their discord. mark what's published (rules, awards) apart from what's inferred (blogs, discord).

- "binance web3 wallet wants apps built on its wallet api" (stockup missed this)
- "builder.io wants to show agent-native's shared actions across the ui, chat and mcp" (eighty hit this and took best use plus a top-5 prize)
- "flynet wants diners sent to blackbird restaurants" (roux hit this and won)

## 3. the bar

first, find this host's repeat winners from its last three results pages and read one winning entry in full (apart: yaroslav rogoza, 1st in oct, 2nd in nov). the names below are for build hackathons. if enoch, tim, mrnetwork or jenny (or anyone with a long winning record) usually enter this kind of event, expect: mainnet or production use, a 2-minute video, a "judges start here" path with no wallet, real numbers in the first paragraph, and a deep sponsor integration. the plan must beat that, not match it.

## 4. the fit score

how well the event suits you. time and how many events you're in are not part of it.

| question | points |
|---|---|
| your odds in the best slot you can enter: cash places ÷ expected entries in that slot (credits don't count; see the odds table in the brief) | 10%+ → 2 · 4–9% → 1 · under 4% → 0 |
| the sponsor's core product is reachable in hour 1 (keys, sdk, faucet, access approval) | 2 · partly → 1 · no → 0 |
| you have an edge: the lane (`lane.md`) and its core fit, something in `problems.md` fits, or domain knowledge (geology and mining, everyday money and cash habits, crypto communities, webtoon creators) | 1 |
| the judging rewards a working product over a pitch (demo, completeness, sponsor use weigh more than slides) | 1 |
| the judges' or partners' own product can run live, from the user's input, in the payoff | 1 |
| focused days you can give before the deadline, nothing else open | 3+ → 2 · 2 → 1 · under 2 → 0 (under 25% of the window left: say so as a warning) |

**6–9 strong fit · 4–5 workable · 0–3 weak.** a 0 on the window line is a skip recommendation (law 6).

**hard stops** (only these): a disqualifier you can't meet at all, such as no store account, no mainnet funds, no api access, ineligible region, or **hardware we don't have**. the human has an android phone (not a flagship) and a 4-cpu, 8 gb cloud vps with no gpu and no pc: on-device ai, local models, gpu work, a specific headset or a desktop-only tool is a likely hard stop unless an emulator or simulator is allowed (firebase #buildhybridai was skipped for this). say so plainly; the human still decides.

## 5. time left and clashes

report the time; don't judge it. the clock marks are percentages, so they shrink with the window. what changes is the size of the plan:

| time left | the plan |
|---|---|
| more than 2 weeks | the full plan; work daily from week one, so the last week is polish |
| 3 days to 2 weeks | one journey, no lanes, the voiced film (step 5) |
| under 3 days, **or the clock already past 50%** | late-start mode: the sponsor's core call in hour 1, one journey, no landing page beyond a header, the film when the event asks for one (or the minimum video if it’s blocked), freeze at 75% no matter what |

**clashes:**

- **keep a calendar** in `results.md` → "upcoming": every event you're in or considering, with its window and deadline in WAT.
- **parallel entries (law 6).** up to 3 at once, each in its own folder and its own thread. run `hack.mjs board` at triage. ask the human for this entry's hours, and write them in the brief beside the others' (e.g. "apart 10h by mon · subq 8h by wed"). the agents work in parallel; the human doesn't, so:
  - stagger the gates: an entry whose deadline is soonest gets its gates answered first; the others keep working on what doesn't need the human (research, taste, seeds, spikes).
  - one idea step at a time across entries where possible: ideation needs the human's taste, building mostly doesn't.
  - a 4th entry means one of the 3 waits or is skipped; the human names which.
- **long events get the early weeks**, so their last week is polish and a sprint can sit beside them.
- **two deadlines within 3 days of each other: a head-to-head.** for each: reachable prizes from the prize map, hours to credible proof, outside approvals needed (store review, api access, wallet pairing), and which entry would slip. name the better bet and why; it gets the full clock, the other gets the late-start plan. if both have a verified hard stop, report both. the human decides, and can swap them.
- short builds work with a method, not shared code: the rivals build each entry fresh in 2–4 focused days from a starter repo and an agent kit (enoch placed 3rd with a 32-hour build in a 6-week window). with no method ready and under 25% of the window, law 6 says skip.

## 6. try the gate (15–60 minutes, before the verdict)

the hardest qualifying step and the riskiest sponsor call, for real: create the store listing draft, get the api key and make one call, pair the wallet, open the submission form and read every field. write what happened in `docs/BRIEF.md`. a gate you can't pass is a hard stop; a gate that's slow (store review, access approval) starts now.

a gate that needs an account, an agreement or a sign-up: ask the human in one line before signing up, and put "gate not tried: needs your yes for <x>" in the verdict.

## 7. the verdict (one screen)

- fit score and the single biggest risk
- the share of the window you can give, and the judge map
- deadline in WAT, time left, and which plan size from §5 applies
- clashes with anything in the upcoming calendar, and how many entries are active
- the disqualifier list, the gate you tried and what happened, and any hard stop
- the main prize and the extras from the prize map
- what the sponsor wants, in one sentence
- the bar to beat
- next: step 2

**STOP:** the human says enter or skip.
