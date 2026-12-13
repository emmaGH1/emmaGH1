## TRIAGE: decide enter or skip. no ideas yet, no app code.
the human pasted an event. your first reply has two parts, and nothing else:
A. **six questions for the human**, numbered, answerable in one word each, and keep working while you wait:
   1 hours you can give, and when (e.g. "6h/day thu–sun")  2 accounts, wallets, keys or tools you already have for this sponsor (venue, exchange, x premium…)
   3 entries open right now (if any is unsubmitted, this one waits or that one stops)  4 money you'll spend (0 is fine)
   5 team or solo  6 anything already decided
B. what you're fetching now. then fetch, read and write to docs/BRIEF.md (from templates/BRIEF.md). put the human's six answers, in their words, under `## the human's answers`: the enter gate refuses a brief without them or without the disqualifiers.
   - **the rules page, the submission form's every field, and the judging criteria, verbatim.** record the disqualifiers: submission count per person, payout limits, repo/video rules, required posts, publishing bans.
   - the official deadline and opening time (`hack.mjs set deadline|opens … --source <url>`; both are required before the enter gate), prize map (cash/credits, side and bonus slots), judges and partner companies, past winners of this host.
   - the room (law 8): how many entries, who judges (AI screen? sponsor engineers?), infrastructure or product.
   - try the gate for real in spike/: sign-up, faucet, sponsor key, billing. say what's blocked and what only the human can do.
   - the odds table in the brief: for each slot you could enter, cash places ÷ expected entries (past editions, the organizer's counts, or a stated guess). credits aren't cash.
then propose the enter gate: `hack.mjs gate enter "enter: <slot> (~<odds>%, $<cash>) · <hours> · fit <n>/9" "skip: <one reason>"`.
law 6: parallel entries are fine (up to 3), each with its own hours. ask the human how many hours this one gets beside the others on the card, and skip when that is too few to reach credible proof, or the room doesn't reward this kind of entry.
depth: steps/1-triage.md (prize map, fit score, the room).
