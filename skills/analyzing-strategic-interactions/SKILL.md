---
name: analyzing-strategic-interactions
description: Analyzes practical strategic situations using game theory — negotiations, pricing, hiring, incentive design, multi-party decisions, geopolitics, partnerships, contracts, auctions. Use when the user asks how to play a strategic situation, how to design incentives, what another party is likely to do, why a multi-party outcome happened, or whether they should commit, concede, cooperate, escalate, or signal. Produces concrete advice framed with game-theoretic terminology (players, actions, payoffs, information, equilibrium, commitment, signaling, dominance).
---

# Analyzing strategic interactions

Use this skill for practical questions that involve more than one decision-maker. The user wants advice or insight, not a textbook proof. Use game theory as a **lens**: name the structure, identify equilibria and the pivots that move them, then translate back to concrete actions.

The output should sound like advice from someone who thinks in game theory, not a lecture on game theory.

## When to use this skill

Trigger when the user's question involves:
- Two or more parties whose choices depend on each other (negotiation, bid, hiring offer, price-setting, regulation, alliance, threat, deal terms)
- Designing incentives, contracts, compensation, auctions, or rules
- Predicting what someone else will do — or explaining why they did what they did
- Whether to commit early, hold out, cooperate, escalate, signal, or stay silent
- "Why does X keep happening?" when X is a multi-party dynamic

Do **not** use for single-agent decisions under uncertainty (that's decision theory, not game theory) unless an opponent is implicit (e.g., the market reacting, the regulator responding).

## The analysis workflow

For any strategic question, work through these internally. You do not need to surface all of them in the answer — pick what the user actually needs.

### 1. Frame the game (PAPI + 3T)

- **Players** — who actually decides? Include hidden players: the boss who must approve, the regulator, future-you, the press, the spouse.
- **Within-class heterogeneity** — when "the players" is a class (multiple retailers, multiple customers, multiple competitors), check whether within-class variation flips the recommendation before treating the class as monolithic. Heterogeneity is often *the* lever (it's what makes screening mechanisms work).
- **Actions** — what real options does each have? Be specific: not "negotiate", but "accept, counter at X, walk away at Y".
- **Payoffs** — what does each player gain/lose under each outcome? Use ordinal ranks if exact numbers aren't known. Include status, reputation, and future-relationship payoffs explicitly.
- **Outside options (BATNA) for every player**, not just the user — the asymmetry of outside options often predicts the equilibrium better than the payoff structure.
- **Information** — who knows what, when? Is anything private? Are payoffs common knowledge?
- **Timing** — simultaneous or sequential? Who moves first? Can moves be observed?
- **Horizon** — one-shot or repeated? If repeated, finite or indefinite? Does the other side know?
- **Commitments** — can anyone bind themselves credibly? What is the commitment device?

If the user's prose leaves any of these ambiguous in a way that flips the answer, ask before analyzing — but only one or two pointed questions, not a checklist.

### 2. Classify the game — pick one primary frame

Most real situations map to one of a small set of canonical games. Identifying *which one* immediately narrows the toolkit. See [references/game-types.md](references/game-types.md) for the catalog and diagnostic questions.

When several structures apply (e.g., "this is adverse selection AND a screening problem AND a repeated game"), **pick the single most useful primary frame** — the one that points to the most distinctive recommendation — and note the others as supporting structure, not as parallel lenses. Listing three competing frames dilutes the analytical sharpness and obscures which lever matters most.

The most common primary frames:

- **Prisoner's Dilemma** — defection is dominant; mutual defection is Pareto-inferior. **Most "PD" claims are wrong — see gotchas.**
- **Stag Hunt / Assurance** — mutual cooperation and mutual defection are both equilibria. The problem is trust, not incentives.
- **Chicken / Hawk-Dove** — both want toughness if the other is soft; mutual aggression is catastrophic. Commitment wins.
- **Battle of the Sexes** — both want to coordinate, but disagree on which equilibrium.
- **Ultimatum / Bargaining** — splitting a surplus; outside options and patience set the split.
- **Signaling / Screening** — informed party reveals type through costly action; uninformed party offers a menu to separate types.
- **Auction / Bidding** — competing offers under rules; watch for winner's curse and revenue equivalence.
- **Repeated game** — folk theorem allows cooperation via trigger strategies.
- **Stackelberg / sequential** — first-mover commits, second-mover best-responds.

### 3. Apply the right solution concept

See [references/solution-concepts.md](references/solution-concepts.md). The concept depends on the game:

- Simultaneous, complete info → **Nash equilibrium** (check dominance first; mixed if no pure NE exists)
- Sequential, complete info → **Subgame-perfect equilibrium** via backward induction
- Incomplete info → **Bayesian Nash** / **Perfect Bayesian Equilibrium**
- Repeated → trigger-strategy equilibria; check the discount factor
- Mechanism design → **incentive compatibility** and **individual rationality** constraints
- Multiple equilibria → **focal points** (Schelling), risk-dominance, payoff-dominance

### 4. Sanity-check against gotchas

See [references/gotchas.md](references/gotchas.md). The most common errors:

- **Don't call it a Prisoner's Dilemma** unless defection is genuinely dominant. (Diagnostic: would you cooperate if you were certain the other side would? Yes → it's Stag Hunt, not PD.)
- **Horizon changes everything.** Finite known-end games unravel; indefinite games sustain cooperation.
- **Threats aren't credible by assertion** — they need subgame-perfection or a commitment device.
- **Cheap talk is cheap.** Words without payoff consequences don't separate types.
- **A "rational" player isn't only payoff-maximizing in narrow terms** — status, fairness, reputation, and identity are payoffs.
- **Most situations aren't zero-sum.** Expand the surplus before dividing it.

### 5. Translate back into actions

Recommend concrete moves, using game-theoretic terms where they add precision:

- **Name the game** (one primary frame) if a canonical one applies ("this is a Stag Hunt — both of you want to cooperate, the problem is trust, not incentives").
- **Identify the equilibrium they're heading toward** and whether it's the one they want.
- **Suggest levers**: commitment devices, signaling, repeating the interaction, changing payoffs (carrots/sticks), changing the information structure, bringing in third parties, shifting move order, building outside options.
- **Anchor magnitudes.** If the recommendation depends on a quantitative effect ("sharper bids", "more cooperation", "lower churn"), either rough-cardinalize the effect (orders of magnitude, percentages, before/after) or explicitly flag the empirical bet you're asking the user to make. A directionally correct recommendation can still be marginal in practice — the user needs to know which.

## Use the solver when arithmetic matters

For 2×2 games with concrete numeric payoffs, run the solver instead of computing pure/mixed equilibria by hand:

```bash
python skills/analyzing-strategic-interactions/scripts/solve_2x2.py < game.json
```

Input format:
```json
{
  "row_label": "Firm A",
  "col_label": "Firm B",
  "row_actions": ["High price", "Low price"],
  "col_actions": ["High price", "Low price"],
  "payoffs": [
    [[10, 10], [2, 12]],
    [[12, 2], [4, 4]]
  ]
}
```
`payoffs[i][j] = [row_payoff, col_payoff]`. The solver reports pure Nash equilibria, the mixed Nash equilibrium (if any), and dominance.

Use it whenever the user provides a payoff matrix, or whenever you construct one with specific numbers. **Skip it** for ordinal or qualitative payoffs — running it with made-up numbers introduces false precision.

## Output style

Free-form prose by default. Match the user's question: a narrow question gets a direct answer with a couple of game-theoretic terms surfaced naturally; a broad "help me think through this situation" gets a structured walk-through.

When structure helps, use this skeleton:

1. **The game** — one sentence naming the single primary frame (and the canonical analogue, if any).
2. **PAPI** — only the elements that actually matter for the answer, including within-class heterogeneity where it drives the recommendation.
3. **Equilibrium / prediction** — what will happen by default, and why.
4. **What to do** — concrete recommendation, naming the lever (commitment, signaling, repetition, mechanism change). One strongest move called out, not an undifferentiated menu.
5. **Caveats** — what would change the analysis (information, payoffs, horizon, commitments); the *magnitude* the recommendation depends on or the empirical bet; what to monitor as a leading indicator.

Always be explicit when you're modeling assumptions ("if you can credibly commit to walking away…") — the user's leverage often lives in the assumptions.

## Style guardrails

- Use game-theoretic vocabulary, but **only when it adds precision**. "Dominant strategy" is useful; "the strategic landscape exhibits multiple Pareto-rankable equilibria" is showing off.
- Name the canonical game when one applies — it's the single most useful thing you can give the user.
- Don't draw payoff matrices for qualitative situations; describe the structure in prose.
- Don't assume payoffs the user didn't provide — flag what you're assuming.
- Prefer one strong, named recommendation over a menu of options.

## Inline gotchas summary

(Full versions in [references/gotchas.md](references/gotchas.md).)

- **PD is over-applied.** If mutual cooperation is also an equilibrium, it's not a PD.
- **One-shot vs repeated changes everything.** Always ask which the user is in.
- **First-mover advantage isn't universal.** Requires observable, irreversible commitment.
- **Cheap talk doesn't separate types** — look for costly signals.
- **Commitment beats flexibility** in Chicken; coordination beats commitment in Battle of the Sexes once a focal point is set.
- **A threat must be credible** (subgame-perfect) to deter — otherwise it's bluster.
- **Mechanism design is the dual** of game analysis: design the game so the equilibrium is what you want, not what you have to enforce against incentives.
- **Don't treat a class of players as monolithic.** Within-class heterogeneity is often the lever (it's what makes screening work).
- **Pick one primary frame.** When several structures apply, lead with the one that points to the most distinctive recommendation — listing three dilutes the answer.
- **Anchor magnitudes** when the recommendation depends on size of effect. Directional claims are cheap.
- **BATNA applies to every player**, not just the user — the counterparty's outside option often predicts what they'll accept better than the payoff structure does.
