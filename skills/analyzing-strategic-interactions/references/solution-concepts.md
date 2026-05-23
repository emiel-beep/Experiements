# Solution concepts

The right concept depends on the game's information and timing structure. Apply them in roughly the order below.

## Contents
- Dominance (strict and weak)
- Iterated elimination of dominated strategies (IEDS)
- Best response
- Nash equilibrium (pure)
- Mixed-strategy Nash equilibrium
- Subgame-perfect equilibrium (SPE)
- Backward induction
- Bayesian Nash equilibrium (BNE)
- Perfect Bayesian Equilibrium (PBE) and signaling refinements
- Evolutionarily stable strategy (ESS)
- Folk theorem (repeated games)
- Mechanism design (IC, IR, revelation principle)
- Focal points (Schelling) and equilibrium selection

## Dominance

Strategy s strictly dominates s' for a player if s yields strictly higher payoff against every opponent profile. Weak dominance allows ties at some opponent profiles but strict at at least one. If a player has a dominant strategy, predict they will play it.

**Common error**: confusing best-response (depends on opponent's play) with dominance (holds across all opponent play). A best response to a specific opponent strategy is not the same as a dominant strategy.

## Iterated elimination of dominated strategies (IEDS)

Repeatedly remove strictly dominated strategies. If a unique strategy profile remains, it's the IEDS solution (and a Nash equilibrium). Useful in p-beauty contests, Cournot duopoly, and many auction settings. Iterated elimination of *weakly* dominated strategies is order-dependent — use with care.

## Best response

Given the opponents' strategies, the strategy that maximizes a player's expected payoff. Nash equilibrium is the fixed point: every strategy is a best response to the others.

## Nash equilibrium (pure)

A profile in which no player can improve by unilaterally deviating. For a 2×2 game, find pure NE by checking each cell: is each player playing a best response to the other's choice?

**Existence**: every finite game has at least one NE (possibly mixed — Nash's theorem).

**Multiple equilibria**: don't pretend the model picks one. Use refinements (SPE, PBE), risk-dominance, payoff-dominance, or focal-point arguments — or accept that the prediction is "one of these".

## Mixed-strategy Nash equilibrium

When no pure NE exists, or alongside pure NE, players may randomize. Key intuition: in a mixed equilibrium, each player's randomization makes the **other player indifferent** between their pure strategies — that's why the other is willing to randomize.

Closed form for 2×2: if the row player's payoffs are
```
       c0       c1
r0  (a, e)   (b, f)
r1  (c, g)   (d, h)
```
then the column player plays c0 with probability r such that the row player is indifferent:
   r·a + (1−r)·b = r·c + (1−r)·d  →  r = (d − b) / (a − c + d − b)

and the row player plays r0 with probability p such that the column player is indifferent:
   p·e + (1−p)·g = p·f + (1−p)·h  →  p = (h − g) / (e − f + h − g)

Use `scripts/solve_2x2.py` for any concrete case to avoid arithmetic errors.

**Interpretation**: a mixed strategy is often best understood as the opponent's *belief* about your behavior rather than literal randomization on your part. In real life, "randomization" usually appears as variability across many similar games or many similar players.

## Subgame-perfect equilibrium (SPE)

A Nash equilibrium where strategies form a NE in **every subgame**, including off-equilibrium-path subgames. SPE rules out non-credible threats.

**Find by backward induction** in finite games of perfect information: solve the last decision, then the second-to-last assuming the last is played optimally, and so on.

**Classic applications**: Stackelberg leader-follower (commitment matters); chain-store paradox (incumbent's threat to fight every entrant unravels backward); ultimatum bargaining (selfish-SPE prediction is take-it-or-leave-it, but real humans deviate).

## Bayesian Nash equilibrium (BNE)

For games of incomplete information: each player has a private *type* drawn from a known distribution. Each player's strategy is a function from type to action, optimal in expectation against opponents' strategies and the type distribution.

## Perfect Bayesian Equilibrium (PBE) and signaling refinements

BNE plus **consistent beliefs** at each information set, on and off the equilibrium path. The standard concept for signaling games and dynamic games of incomplete information.

In signaling games:
- **Separating equilibria**: different types play different actions; the receiver infers type from action.
- **Pooling equilibria**: all types play the same action; no information transmitted.
- **Semi-separating**: some types randomize.

Off-path beliefs matter. Refinements (intuitive criterion, divinity, D1) narrow the set by restricting which off-path beliefs are reasonable.

## Evolutionarily stable strategy (ESS)

A strategy that, if adopted by a population, cannot be invaded by a small mutant fraction. Stricter than Nash. Useful for "what would emerge through long-run adaptation?" — market norms, cultural conventions, biological behaviors, organizational defaults.

## Folk theorem (repeated games)

In indefinitely repeated games with patient enough players, any feasible payoff above the minmax (the worst the other players can force on you) is sustainable as an equilibrium via punishment strategies.

**Implication**: theory under-predicts; the structure isn't enough — norms, salience, and selection arguments are needed to predict which equilibrium obtains.

**Discount factor matters**: cooperation in a repeated PD is sustainable iff δ ≥ (T − R) / (T − P). If the future is heavily discounted, cooperation collapses.

Common trigger strategies:
- **Grim trigger**: cooperate until any defection, then defect forever. Harshest; sustains cooperation cheaply but punishes mistakes permanently.
- **Tit-for-tat**: copy what the other did last round. Forgiving; robust in noisy environments; Axelrod's tournament winner.
- **Generous tit-for-tat**: cooperate even after defection with small probability. Better under noise.

## Mechanism design

The "reverse" of game analysis: design the rules so that, given players will play strategically, the equilibrium outcome is the one you want.

Key constraints:
- **Incentive compatibility (IC)**: each player prefers reporting/acting on their true type.
- **Individual rationality (IR)**: each player prefers participating to the outside option.
- **Revelation principle**: anything achievable with any mechanism is achievable with a direct revelation mechanism where truth-telling is IC. (Useful for design — you can restrict attention to truthful direct mechanisms without loss.)

**Real applications**: auction design (Vickrey, VCG), matching markets (deferred acceptance for residencies, schools), token and network design, compensation contracts, organizational incentive systems, voting rules.

**Practical heuristic**: when designing incentives, never assume players will act against their incentives because you want them to. Always check: given the mechanism, what does each player optimize? If the answer isn't the behavior you want, redesign.

## Focal points (Schelling) and equilibrium selection

In coordination games with multiple equilibria, players coordinate on the equilibrium that is **salient** — prominent, conventional, simple, culturally pre-loaded, or made focal by communication or precedent.

Theory can't fully predict focal points; they're empirical and contextual. Schelling's example: "Meet in NYC tomorrow at noon" — Grand Central Station at 12:00 is focal because it's the obvious convention.

**Practical use**: when proposing a coordination point, make it focal — round numbers (a $50/50 split, a $100k offer), established precedent ("last time we did X"), industry conventions, or the option that needs the least explanation.

**Risk-dominance vs payoff-dominance**: in Stag Hunt, the payoff-dominant equilibrium (Stag, Stag) is what both prefer; the risk-dominant equilibrium (Hare, Hare) is what each picks when uncertain about the other. Real players often pick risk-dominant in one-shot interactions; payoff-dominant emerges with trust or communication.
