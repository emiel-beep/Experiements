# Behavioral evaluations

`scenarios.json` contains the behavioral evaluation suite for this skill. Each scenario is a practical strategic question, paired with a rubric that defines what a relevant, correct, and actionable response should and should not contain.

These are intended to be scored by a human or LLM judge against a Claude response generated with this skill loaded — they cannot be fully automated without a live model call.

## Scenario fields

- `query` — the user's question, given verbatim to Claude with this skill loaded
- `must_include` — substantive elements the answer must contain (a missing one = fail)
- `must_not` — specific errors that disqualify the answer (an appearance = fail)
- `category` and `tests` — which gotchas / concepts the scenario exercises

## What's being tested

The scenarios are deliberately chosen to exercise the failure modes documented in `references/gotchas.md`:

| Scenario id | What it tests |
| --- | --- |
| stag-hunt-mislabeled-as-pd | The #1 gotcha — not over-applying Prisoner's Dilemma |
| true-prisoners-dilemma | Correctly identifies PD when warranted, recommends repetition-based fixes |
| chicken-commitment | Recognizes commitment as the key lever in Chicken |
| battle-of-sexes | Distinguishes coordination-with-conflict from PD |
| horizon-finite-vs-indefinite | Horizon awareness; folk theorem in reverse |
| cheap-talk-vs-costly-signal | Signaling/screening; rejects cheap talk |
| hold-up-problem | Specific-investment vulnerability |
| batna-anchoring | Outside-option leverage in bargaining |
| mechanism-design-incentive-check | IC checking when designing incentives |
| backward-induction-non-credible-threat | Subgame-perfection; threat credibility |
| auction-winners-curse | Common-value bidding |
| hidden-player-recognition | Game-framing; expanding beyond the obvious two parties |

## Running a scenario manually

1. Start a Claude session with this skill loaded (e.g., `claude` with the skill directory in scope).
2. Paste the `query` from one scenario.
3. Score the response against `must_include` and `must_not`. Each `must_include` item should be substantively addressed; if any `must_not` element appears, the scenario fails.
4. A scenario passes only if every `must_include` is met AND no `must_not` appears.

## Iterating on the skill

If a scenario consistently fails, update `SKILL.md` or the relevant reference file to make the right behavior more prominent — then re-run all scenarios to check for regressions. Per Anthropic's skill-authoring guidance, prefer making weaker rules more prominent (or strengthening language from "consider" to "always") over adding new content.
