# state

> progress is not written here. it's measured: `node scripts/status.mjs` (latest board in `evidence/status/latest.json`).

run: stop

> `run: working` lets the keep-going hook keep the agent on the next red step between check-ins; `run: stop` ends it. a `blocked: <what>` line also stops it. phase, gates and the human's rules live in `.hack/state.json` (the rails), not here.

## next action

- <the first journey step that isn't passing, and the next concrete move on it>

## later (parked: moves no journey step yet)

-

## strategy log (mrnetwork's habit)

- <date> · organizer said (discord, x, faq): "<quote>" · what it changes
- <date> · rival scan: <entry> · <what it does> · our wedge

## decisions taken without a reply (the 20-minute rule)

- <time> · <the choice> · took: <the recommended option> · why · how to undo

## handoff (for the next agent, if this session ends mid-task)

- working on: <task and journey step> · last commit: <sha> · half-done: <what, where> · don't redo: <what's verified>

## proposed plan changes (waiting for the human's yes)

- <old line> → <new line> · why:

## friction log (becomes `SPONSOR_NOTES.md` if the event scores feedback)

- <time> · <version> · expected <x> · saw <y> · how to reproduce · effect on the user

## limits and disclosures (each goes where a reader could otherwise draw the wrong conclusion)

- <what's generated, hand-built, precomputed or staged, and where it shows>

## away mode (only when the human is away)

locked: idea · journey · cut list · allowed integrations · deploy allowed? · stop condition
