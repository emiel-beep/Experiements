# Common errors when applying game theory

These are the most frequent misapplications, drawn from the game theory literature and from observed failure modes in LLM strategic reasoning. Check your analysis against these before producing it.

## 1. Calling everything a Prisoner's Dilemma

By far the most common error. In a PD, defection must be **dominant** — preferred regardless of what the other player does. Most real "PD-like" situations are actually:

- **Stag Hunt** if mutual cooperation is also an equilibrium (i.e., you'd cooperate if you trusted the other to).
- **Chicken** if mutual defection is the worst outcome (labor strikes, nuclear standoffs).
- **Battle of the Sexes** if both want to coordinate but disagree on which option.

**Diagnostic**: would you cooperate if you were *certain* the other side would? If yes → it's not a PD.

## 2. Ignoring the horizon

A finite game with known end-date unravels by backward induction (chain-store paradox, finite PD). An indefinitely repeated game (or one with sufficient uncertainty about when it ends) sustains cooperation via folk-theorem trigger strategies. Always ask: one-shot or repeated, and does the other side know which?

## 3. Confusing dominance with equilibrium

A strategy can be part of a Nash equilibrium without dominating. Conversely, a dominant strategy is always part of an equilibrium — but two players' dominant strategies can lead to a Pareto-inferior outcome (the whole point of PD).

## 4. Ignoring information structure

Who knows what, when? Adverse selection (lemon markets, insurance) and moral hazard (employment, contracts) arise from asymmetric information, not asymmetric payoffs. A signaling/screening framing is often more useful than a payoff-matrix framing.

## 5. Treating threats as credible by assertion

A threat is credible only if carrying it out is in the threatener's interest at the moment of execution. Subgame-perfection rules out non-credible threats. To make a non-credible threat credible, you need a **commitment device**: burning bridges (Cortés), delegating to an automaton, public stakes, repeated-game reputation, contracts with penalties.

## 6. Misframing zero-sum vs non-zero-sum

Most real interactions have surplus that can be expanded before being divided. Reflexively framing as zero-sum (winner/loser) destroys value at the bargaining table. Conversely, sometimes a situation *is* zero-sum (a fixed prize, a forced choice) and pretending it isn't leads to magical thinking.

## 7. Modeling "rational" as "narrow-payoff-maximizing"

Real players value status, fairness, reputation, future relationships, and identity. Ultimatum-game responders reject "unfair" offers even at personal cost. Build these into the payoffs explicitly when they matter — don't dismiss them as irrational.

## 8. Missing the hidden player

A two-party interaction often has a hidden third party: the boss who must approve, the regulator, the future-self, the market, the press, the spouse. Include them as players (or as constraints) when their reaction shapes the outcome.

## 9. First-mover bias

First-mover advantage requires both (a) observable commitment and (b) irreversible commitment. Without both, moving first throws away information. In capacity-constrained Stackelberg, a follower can sometimes erase the advantage; in ultimatum bargaining the proposer has leverage but in screening, the menu-designer (uninformed party) has more.

## 10. Cheap talk as if it were costly signaling

Words without payoff consequences don't separate types. "I'm a great employee", "we'll definitely pay you back", "we never settle" — all cheap. To credibly reveal type, the signal must be more costly for the bad type than the good type. Look for costly signals (quitting a job to start, posting collateral, going to trial, taking equity instead of salary).

## 11. Assuming common knowledge of rationality

"Common knowledge of rationality" is what makes Nash work. In reality, players have boundedly rational, k-level reasoning ("I think that you think that I think…"). Behavioral game theory shows most humans stop at depth 1–3. Don't assume infinite depth — and your counterparty doesn't either.

## 12. Mechanism-design naïveté

When designing incentives, never assume players will act against their incentives just because you want them to. Always check: given the mechanism, what does each player actually optimize? If the answer isn't the behavior you want, redesign before deploying.

## 13. Misreading mixed strategies as "random"

Mixed strategies in real life rarely look like literal coin-flipping. They are better understood as the *opponent's uncertainty* about you, or as the empirical distribution of behavior across many similar players. Don't tell a user "you should randomize 60/40" — say "be unpredictable, leaning toward X about 60% of the time" or "the equilibrium is consistent with about 60% of comparable firms choosing X".

## 14. Treating multiple equilibria as a single prediction

When a game has multiple Nash equilibria, theory alone doesn't tell you which one will be played. Don't claim a confident prediction — discuss which equilibrium is risk-dominant, payoff-dominant, or focal, and what the user can do to push toward their preferred one.

## 15. Drawing payoff matrices for qualitative situations

If you don't have real numbers, don't invent them. Describe the structure in prose. A payoff matrix with made-up numbers looks rigorous but introduces false precision and can hard-code an answer the user shouldn't trust.

## 16. Overlooking outside options (BATNA)

The most powerful lever in most negotiations isn't the negotiation itself — it's the alternative if it fails. Always ask the user: what happens if you walk away? What happens to them? The asymmetry in BATNAs usually predicts the split better than any clever tactic.

## 17. Ignoring repeated-game effects in "one-shot" framings

Even if a particular interaction won't be repeated, reputation in adjacent games often turns it into a de facto repeated game (with other customers, employees, partners). Conversely, even genuine repeat play unravels if the end is in sight and common knowledge.

## 18. Treating "rationality" as the prediction

In behavioral game theory, models with bounded rationality (k-level, quantal-response, fairness preferences) often predict actual behavior better than full-rationality Nash. When advising a user about a real opponent, anchor on what people actually do, not what perfectly rational agents would do — *especially* in one-shot games among non-experts.
