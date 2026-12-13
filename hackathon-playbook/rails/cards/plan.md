## PLAN: the journey and its checks, approved by the human. then the build starts.
- the human gave their own idea ("my idea: …")? first, in 4 lines: which of the seven marks it hits and misses (steps/2-idea.md), its poster line, and the one change that would lift it. the human's idea stays the pick; they decide on the change.
- docs/PLAN.md: the north star sentence; the journey as 3–5 rows a judge does on a phone, logged out (J1 open the public link … J3 the payoff · J3! with the sponsor blocked, no success shows); prize slots; the cut list.
- checks/journey.mjs: one check per row, run against the **deployed** url (never localhost). copy templates/status.mjs and templates/preflight.mjs into scripts/.
- docs/SCORECARD.md: predicted score per criterion against the closest past winner; the "missing" column is the build list.
- the plan names: where it's hosted, which accounts are used (from the human's triage answers), mainnet or testnet (law 3), what the film needs and who approves it.
- short event (4 days or less): the idea pick was the approval; the gate command below passes at once. longer events:
- then `hack.mjs gate plan "approve: <north star> · J1–J<n> · deploy <where>"` and stop until the human types `approve`.
after approval, docs/PLAN.md and checks/ are locked. changing them needs the human's "replan <why>".
depth: steps/3-build.md (hour 1), templates/PLAN.md, templates/SCORECARD.md.
