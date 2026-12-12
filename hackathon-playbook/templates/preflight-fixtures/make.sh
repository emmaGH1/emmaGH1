#!/usr/bin/env bash
# builds two throwaway project repos ("bad" and "good") in a temp dir, to prove preflight.mjs bites.
# no nested .git is ever committed to the playbook: the repos are generated here, outside it.
#
#   bash templates/preflight-fixtures/make.sh            build them, print the dir
#   bash templates/preflight-fixtures/make.sh --test     build, run preflight --offline, assert the results
#   bash templates/preflight-fixtures/make.sh --test --net   also run the link checks for real
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PREFLIGHT="$HERE/../preflight.mjs"
OUT="$(mktemp -d "${TMPDIR:-/tmp}/preflight-fixtures.XXXXXX")"
G=(git -c user.name=fixture -c user.email=fixture@example.invalid -c commit.gpgsign=false -c init.defaultBranch=main)
commit() { # commit <iso date> <message>
  git add -A && GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" "${G[@]}" commit -qm "$2"
}

# ------------------------------------------------------------------ good
mkdir -p "$OUT/good" && cd "$OUT/good" && "${G[@]}" init -q
mkdir -p docs evidence scripts
cat > docs/PLAN.md <<'EOF'
# plan: lantern

## clock

| mark | date and time | must be true |
|---|---|---|
| opens | 2026-12-01T09:00+01:00 | the event's own start |
| start | 2026-12-01T12:00+01:00 | hardest gate tried |
| deadline | 2026-12-20T23:59+01:00 | |
EOF
cat > docs/BRIEF.md <<'EOF'
# brief: fixture event

## disqualifiers (each needs evidence before submitting)

- [x] public repo · evidence: https://github.com/example/lantern
- [x] video under 3 minutes on youtube or vimeo · evidence: https://vimeo.com/1250612041

## judging (word for word from the event)

| criterion | weight | what a judge must see |
|---|---:|---|
| "Technical depth" | 50% | |
| "Usefulness" | 50% | |
EOF
commit 2026-12-01T12:10:00+01:00 "brief and plan"
cat > CLAIMS.md <<'EOF'
# claims

registered: 2026-12-02T10:00Z, before run-1 sent its first request.

## c1. with the sponsor's index, 12 of 12 lookups find the right shelf; the model alone finds 2 of 12

- baseline: the same model with no index
- measure: lookups that land on the right shelf
- falsifier: fewer than 9 of 12 with the index
- status: held (2026-12-03, 12 of 12, evidence/run-1.json)
EOF
commit 2026-12-02T11:00:00+01:00 "claims before the run"
echo '{"run":"run-1","with_index":12,"model_alone":2,"of":12}' > evidence/run-1.json
cat > JUDGES.md <<'EOF'
# for judges

| claim | code | test | show it |
|---|---|---|---|
| 12 of 12 with the index | `src/find.ts` | `test/find.test.ts` | `node scripts/check-live.mjs` |
EOF
cat > README.md <<'EOF'
<p align="center"><img src="docs/img/banner.png" alt="Lantern: find the right shelf in one question" width="100%"></p>

<h3 align="center">Ask Lantern where a book is and it walks you to the right shelf, in a library you have never visited.</h3>

<p align="center">
  <a href="https://example.com/?shelf=11"><b>▶ Try the reading room</b></a> ·
  <a href="https://vimeo.com/1250612041">Watch the 2-min film</a> ·
  <a href="#judges-start-here">Judges start here</a>
</p>

With the sponsor's index, Lantern found the right shelf for 12 of 12 questions; the same model alone found 2 of 12.

The sponsor's index is what makes this possible: it reads the whole catalogue once, so every answer points at a real shelf instead of a guess.
No shelf location was typed in by hand, and no answer is stored ahead of time, so every walk you see is worked out while you watch.

The one deliberate decision: the map is drawn from the catalogue the library already publishes, so it works for any library that shares one.

There are three reading rooms to try, a night mode for late study, and a share link that drops a friend at the same shelf you found.

## Judges start here

About 90 seconds, no login, works on a phone:

1. Open the reading room link above and you will see the floor plan of a small library with a question box.
2. Ask for any book on the list beside the box and the path to its shelf lights up on the floor plan.
3. Open the panel called what the index said and you will see the sponsor's raw answer for that question.

Every claim with its code, test and command is in [JUDGES.md](JUDGES.md).

## Verify it yourself in 30 seconds

```bash
node scripts/check-live.mjs
# → 3 of 3 passed.
```

## How it works

The reader types a question in plain words, the way they would ask a librarian at the desk.
The sponsor's index turns the question into a catalogue entry and returns the shelf code it belongs to.
Lantern turns the shelf code into a walk on the floor plan and draws it step by step.
If the index has no answer, Lantern says so plainly and never draws a made-up path.

## Against the baseline

| setup | right shelf |
|---|---|
| with the index | 12 of 12 |
| the model alone | 2 of 12 |

The expected results were written before the run in [CLAIMS.md](CLAIMS.md), and the raw run is in [evidence/](evidence/).

## What's real and what's simulated

| part | real, simulated or mocked | why |
|---|---|---|
| the index answer | real | called live for every question |
| the floor plan | hand drawn | the library publishes no map |

## Scope

This is a prototype tested on one small library catalogue with a few hundred books in it.
It runs in any modern phone browser and needs no account, no key and no install at all.
Larger catalogues should work the same way, but we have only measured the one described here.

Built for the fixture event, with AI coding assistants, under the MIT license, by one person over a weekend.
EOF
cat > SUBMISSION.md <<'EOF'
# submission

Lantern walks you to the right shelf in a library you have never visited.

- live: https://example.com/?shelf=11
- video: https://vimeo.com/1250612041

## criteria map

- Technical depth 50%: the index answer for each question, see the film at 0:42
- Usefulness 50%: 12 of 12 against 2 of 12, https://example.com/?shelf=11
EOF
commit 2026-12-03T15:00:00+01:00 "first run, readme, judges file"

# ------------------------------------------------------------------ bad
mkdir -p "$OUT/bad" && cd "$OUT/bad" && "${G[@]}" init -q
mkdir -p docs evidence
cat > README.md <<'EOF'
# shelf-finder

Created in [T3 Code](https://t3.codes).

## How to run

```bash
npm install && npm run dev
```
EOF
commit 2026-11-08T10:00:00+01:00 "Initial commit"
echo '{"run":"run-1","score":0.91}' > evidence/run-1.json
commit 2026-11-10T12:00:00+01:00 "first run"
cat > CLAIMS.md <<'EOF'
# claims

## c1. the index beats the model alone

- baseline: the model alone

## c2. the walk is shorter

- status: <open · held · failed>
EOF
cat > docs/PLAN.md <<'EOF'
| mark | date and time | must be true |
|---|---|---|
| opens | 2026-11-09T09:00+01:00 | |
| deadline | 2026-11-12T23:59+01:00 | |
EOF
cat > docs/BRIEF.md <<'EOF'
## disqualifiers

- [x] public repo · evidence: https://github.com/example/shelf
- [ ] demo video on youtube, under 3 minutes · evidence:
- [ ] commits dated inside the window · evidence:
EOF
commit 2026-11-11T09:00:00+01:00 "claims (after the data)"
cat > README.md <<'EOF'
# shelf-finder

Created in [T3 Code](https://t3.codes).

[Try it](https://preflight-fixture-no-such-app-7f3k.vercel.app) · [Demo video](https://github.com/example/shelf-finder/releases/download/v1/demo.mp4) · [local build](http://localhost:3000)

J2 passes and all 48 tests pass. See `src/find.ts`.

## Judges start here

TODO
EOF
cat > SUBMISSION.md <<'EOF'
# submission

![hero](docs/img/hero.png)

See [the judges file](JUDGES.md) and [the readme](#judges-start-here).
EOF
# fake keys, assembled here so this script never contains one
printf 'OPENAI_API_KEY=%s%s\n' 'sk-' 'Zq8xT2mLw9VbN4cRk7YhJ3pF6sD1gA5e' > .env
printf 'const aws = "%s%s";\n' 'AKIA' 'Q7XZ2M4N8B6V3C1L' > config.js
commit 2026-11-14T18:00:00+01:00 "push after the deadline"

echo "$OUT"
[ "${1:-}" = "--test" ] || exit 0

# ------------------------------------------------------------------ assertions
NET=--offline; [ "${2:-}" = "--net" ] && NET=
cd "$OUT"
node "$PREFLIGHT" --repo bad $NET --json > bad.json || true
node "$PREFLIGHT" --repo good $NET --json > good.json || true
node - "$NET" <<'JS'
const fs = require("node:fs");
const net = process.argv[2] === "";
const bad = JSON.parse(fs.readFileSync("bad.json", "utf8"));
const good = JSON.parse(fs.readFileSync("good.json", "utf8"));
const states = (r) => Object.fromEntries(r.results.map((x) => [x.id, (Object.fromEntries(r.results.filter((y) => y.id === x.id).map((y) => [y.state, 1])))]));
const b = states(bad);
const g = states(good);
const mustBlock = ["readme", "video", "claims", "window", "links", "disqualifiers", "submission", "secrets"];
const mustWarn = ["baseline", "plain-words", "honesty", "verify", "judges"];
let fail = 0;
for (const id of mustBlock) if (!b[id]?.block) { console.log(`FAIL bad: ${id} should block`); fail++; } else console.log(`ok   bad blocks ${id}`);
for (const id of mustWarn) if (!b[id]?.warn) { console.log(`FAIL bad: ${id} should warn`); fail++; } else console.log(`ok   bad warns ${id}`);
if (net) {
  const dead = bad.results.find((x) => x.id === "links" && x.state === "block" && x.details.some((d) => d.includes("no-such-app")));
  if (!dead) { console.log("FAIL bad: the dead try link should block under links"); fail++; } else console.log("ok   bad blocks the dead try link (404)");
}
if (good.blocking !== 0) { console.log(`FAIL good: ${good.blocking} blocking`, good.results.filter((x) => x.state === "block")); fail++; }
else console.log(`ok   good: 0 blocking, ${good.warnings} warnings (${good.results.filter((x) => x.state === "warn").map((x) => x.id).join(", ") || "none"})`);
const leaked = JSON.stringify(bad).includes("Zq8xT2mLw9") || JSON.stringify(bad).includes("Q7XZ2M4N8B6V3C1L");
if (leaked) { console.log("FAIL a secret value was printed"); fail++; } else console.log("ok   no secret value printed");
console.log(fail ? `${fail} assertion(s) failed` : "all assertions passed");
process.exit(fail ? 1 : 0);
JS
