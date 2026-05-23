# Canonical games

When a real situation maps to one of these, you get most of the analysis (and the recommendation) almost for free. Run the diagnostic first, then read the matching game's section.

## Contents
- Diagnostic questions
- Prisoner's Dilemma
- Stag Hunt / Assurance
- Chicken / Hawk-Dove
- Battle of the Sexes
- Pure coordination / Focal-point games
- Ultimatum and bargaining
- Stackelberg / first-mover
- Cournot / Bertrand competition
- Signaling games
- Screening games
- Auctions
- Repeated games
- Public-goods / collective-action problems
- Principal-agent / moral hazard
- Hold-up problem

## Diagnostic questions

1. How many *effective* players? (Most real situations reduce to 2 even if more are involved.)
2. Is mutual cooperation Pareto-superior to mutual defection? If no → likely zero-sum.
3. Is defection dominant for both? **Yes → Prisoner's Dilemma.** Otherwise continue.
4. Is mutual cooperation a Nash equilibrium? Yes → coordination problem.
5. In that coordination problem: do the players agree on which equilibrium they prefer?
   - **Yes** (both prefer cooperate-cooperate) → **Stag Hunt**.
   - **No** (each prefers a different coordinated outcome) → **Battle of the Sexes**.
6. Is mutual aggression catastrophic for both? → **Chicken**.
7. Does one party know something the other doesn't?
   - Informed party moves first → **signaling**.
   - Uninformed party moves first → **screening**.
8. Is the same situation repeated indefinitely? → **repeated game**; folk theorem applies.
9. Bids/offers with a winner? → **auction**.
10. Surplus to be split via offers? → **bargaining**.
11. One party hires another whose effort is unobservable? → **principal-agent / moral hazard**.
12. Investment becomes specific to a relationship after sunk costs? → **hold-up**.

## Prisoner's Dilemma

Both players have a strictly dominant strategy (defect) that leads to a Pareto-inferior outcome.

Payoffs satisfy T > R > P > S:
```
              Cooperate    Defect
Cooperate     (R, R)       (S, T)
Defect        (T, S)       (P, P)
```

Classic example: 3/3, 0/5, 5/0, 1/1.

**Real examples**: arms races, advertising spend wars, overfishing, doping in sports, climate emissions when each country is small relative to total, mutual price-cutting.

**What to do**: change the game. Repeat it (reputation), bind it (treaty with enforcement, contracts with penalties), reshape payoffs (tax defection, subsidize cooperation), reduce the number of players (consolidate so each internalizes more of the externality), or expand the relationship to include other interactions where cooperation matters.

**Anti-pattern**: most "this is a PD" claims are wrong. Verify defection is genuinely dominant — i.e., you prefer defecting *even when the other cooperates*. If you'd cooperate when sure the other would cooperate, it's Stag Hunt and the prescription is completely different.

## Stag Hunt / Assurance

Two Nash equilibria: mutual cooperation (Pareto-dominant) and mutual defection (risk-dominant — safer when uncertain about the other). The problem is trust, not incentives.

```
         Stag    Hare
Stag    (4, 4)  (0, 3)
Hare    (3, 0)  (3, 3)
```

**Real examples**: technology standards, startup co-founding, joint investment, calling a strike together, building trust with a new business partner, infrastructure projects, currency unions.

**What to do**: solve the trust problem, not the incentive problem. Communicate intentions clearly, stage commitments (small steps before big), use escrow, build reputation, exchange hostages (interlocking interests), find a focal moment to coordinate.

## Chicken / Hawk-Dove

Mutual aggression is the worst outcome. Each wants the other to back down.

```
            Swerve   Straight
Swerve     (0, 0)    (-1, 1)
Straight   (1, -1)   (-10, -10)
```

**Real examples**: brinkmanship in geopolitics, labor strikes, eminent-domain holdouts, antitrust standoffs, who-cleans-the-kitchen standoffs, public negotiations where backing down is humiliating.

**What to do**: commit visibly and irrevocably to "straight" *before* the other side can. Burn bridges (Cortés), put your reputation on the line publicly, delegate to someone unable to back down, deny yourself the option to swerve. Caveat: if both commit, disaster — commitment must be first.

## Battle of the Sexes

Both prefer coordinating over miscoordinating, but disagree on which coordination point.

```
          Opera   Football
Opera    (2, 1)   (0, 0)
Football (0, 0)   (1, 2)
```

**Real examples**: meeting place, technology standard adoption where two firms have different vested interests, language for a joint product, choice of cloud provider for a joint venture, negotiation over which features ship first.

**What to do**: move first if you can; establish a focal point (Schelling); precedent and conventions matter; communicate; consider side payments to compensate the player whose preferred equilibrium isn't chosen.

## Pure coordination / Focal-point games

Players agree on what to do; the only problem is matching choices.

**Real examples**: which side of the road to drive on, which file format to use, which timezone to schedule in, which terminology to adopt internally.

**What to do**: pick the convention with the most existing weight. Communication is enough — there's no real conflict of interest, just matching.

## Ultimatum and bargaining

**One-shot ultimatum**: one player proposes a split of a fixed surplus; the other accepts or rejects. Game-theoretic prediction with selfish, rational players: proposer takes nearly everything. Empirical reality: fairness norms drive offers toward 40-50%, and "unfair" offers (often <30%) get rejected even at personal cost.

**Alternating-offer (Rubinstein)**: players alternate proposals, each with a discount factor. Equilibrium split favors the more patient player. Outside options (BATNA) act as a floor on each player's share.

**Real examples**: salary negotiation, M&A deal terms, supplier contract renegotiation, divorce settlement.

**What to do**: invest in your outside option (BATNA) — it's usually the highest-leverage move. Patience helps if delay is costly to the other side. Framing the surplus changes the perceived fairness benchmark (anchor with the right number).

## Stackelberg / first-mover

Leader commits to a quantity, price, or strategy first. Follower observes and best-responds. Leader's payoff: typically higher than under simultaneous moves *if* commitment is credible.

**Real examples**: market entry timing, pricing announcements, public R&D commitments, regulatory rule-making.

**What to do** (leader): commit publicly and irreversibly. **What to do (follower)**: if you can build capacity or differentiate, you can sometimes erase the leader's advantage. Don't move first just because you can — moving first throws away information.

## Cournot / Bertrand competition

- **Cournot**: simultaneous quantity competition; equilibrium price sits above marginal cost but below monopoly.
- **Bertrand**: simultaneous price competition with identical goods; equilibrium price equals marginal cost (the Bertrand paradox). Softened in reality by capacity constraints, product differentiation, switching costs, or repetition.

**What to do**: differentiate the product (move out of Bertrand), build capacity constraints, repeat the interaction (cooperation via tacit understanding), or move to a different competitive dimension (service, brand, speed).

## Signaling games

The informed party moves first, taking a costly action that credibly reveals their type. The signal works only when it's more costly for the bad type than the good type (single-crossing condition).

**Real examples**: degree-as-signal (Spence), warranties (only firms confident in quality offer them), expensive marketing campaigns (only firms with repeat-purchase products afford them), peacock tails, MBA programs, founder taking equity instead of salary, public R&D investment.

**What to do** (if you're informed and good-type): pay the signaling cost. (If you're informed and bad-type): pooling is your friend; avoid being separated.

## Screening games

The uninformed party moves first, offering a menu of contracts. Each type self-selects the contract designed for them.

**Real examples**: insurance with deductibles (high-risk picks high coverage, low-risk picks high deductible), airline pricing (business vs leisure travelers), product line versioning, employment contracts with performance pay.

**What to do** (designer): satisfy incentive-compatibility — make each option preferred by exactly the type you want it to attract. Check that informed players can't profitably misrepresent.

## Auctions

- **First-price sealed-bid**: bid below your value; shading depends on competition.
- **Second-price (Vickrey)**: bidding your true value is a dominant strategy.
- **English (ascending)**: strategically equivalent to Vickrey.
- **Dutch (descending)**: strategically equivalent to first-price sealed-bid.

**Revenue equivalence** (under standard assumptions: risk-neutral, independent private values): expected revenue is the same across all four formats. Real-world deviations: risk aversion (first-price raises more revenue), asymmetric values, common-value (winner's curse).

**What to do** (bidder): in **common-value** auctions (oil leases, M&A bidding wars, ad inventory), winning means you overestimated — shade your bid for the winner's curse. In **private-value** Vickrey/English, just bid your true value.

## Repeated games

**Folk theorem**: in indefinitely repeated games with sufficiently patient players, any feasible payoff above the minmax can be sustained as an equilibrium via punishment strategies. The theory under-predicts; norms and salience select among equilibria.

In a repeated PD, cooperation is sustainable iff δ ≥ (T − R) / (T − P), where (T, R, P, S) are the per-round PD payoffs and δ is the discount factor.

**Trigger strategies** sustain cooperation: cooperate while the other does; punish defection harshly enough that defection is unprofitable. **Tit-for-tat** is robust; **generous tit-for-tat** handles noise; **grim trigger** is harshest.

**Finite known-horizon games** unravel by backward induction (chain-store paradox): if you both know it ends at round 100, the last round is PD, so round 99 is too, all the way back.

**What to do**: make the relationship feel indefinite (don't signal "this is our last interaction"); build small reputations early; use graduated punishment (start mild, escalate if needed); preserve the option to forgive.

## Public-goods / collective-action problems

N players each decide how much to contribute to a shared good. Free-riding is dominant in one-shot interactions; cooperation is sustainable with repetition, observability, small group size (Olson), or selective incentives.

**Real examples**: open-source contribution, neighborhood organizing, climate policy, internal company initiatives that aren't anyone's KPI, voter turnout, joint research.

**What to do**: shrink the effective group (committees, working groups), make contributions observable (recognition, public credit), tie contribution to other benefits (status, future favors), appoint a "champion" who internalizes a disproportionate share of the benefit, or formalize via a mechanism with enforced contributions.

## Principal-agent / moral hazard

Principal hires agent; agent's effort is costly to the agent and not directly observable to the principal. Without aligning incentives, agent shirks.

**Real examples**: employer-employee, shareholder-CEO, doctor-patient, lawyer-client, fund manager-investor.

**What to do**: tie pay to observable outcomes that correlate with effort (performance pay, equity, bonuses); accept some risk-bearing inefficiency as the price of incentive alignment; use multiple signals to reduce the noise; engineer relational contracts and reputation.

## Hold-up problem

Player A makes a relationship-specific investment (sunk cost only valuable in this relationship); afterward, Player B can renegotiate terms to capture the surplus. Anticipating this, A under-invests.

**Real examples**: supplier builds a custom factory for one buyer, employee acquires firm-specific skills, country builds a pipeline that only goes to one neighbor.

**What to do**: vertical integration (own the supplier), long-term contracts with explicit terms, mutual hostage (interlocking specific investments), reputation in repeated dealing, or third-party governance.
