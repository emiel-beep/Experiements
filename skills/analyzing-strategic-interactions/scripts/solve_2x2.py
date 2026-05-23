#!/usr/bin/env python3
"""
Solve a 2x2 normal-form game: pure Nash equilibria, mixed Nash equilibrium, dominance.

Input (JSON on stdin):
{
  "row_label": "P1",
  "col_label": "P2",
  "row_actions": ["C", "D"],
  "col_actions": ["C", "D"],
  "payoffs": [
    [[3, 3], [0, 5]],
    [[5, 0], [1, 1]]
  ]
}

payoffs[i][j] = [row_payoff, col_payoff] when row plays action i and column plays action j.

Output: human-readable analysis on stdout. Exit code 0 on success, 2 on bad input.
"""

import json
import sys
from fractions import Fraction


def parse(data):
    if "payoffs" not in data:
        raise ValueError("missing 'payoffs'")
    p = data["payoffs"]
    if len(p) != 2 or any(len(row) != 2 for row in p):
        raise ValueError("payoffs must be a 2x2 grid")
    for i in range(2):
        for j in range(2):
            cell = p[i][j]
            if len(cell) != 2:
                raise ValueError(f"payoffs[{i}][{j}] must be [row_payoff, col_payoff]")
    return [
        [(Fraction(p[i][j][0]), Fraction(p[i][j][1])) for j in range(2)]
        for i in range(2)
    ]


def find_dominance(payoffs):
    findings = []

    r0 = [payoffs[0][0][0], payoffs[0][1][0]]
    r1 = [payoffs[1][0][0], payoffs[1][1][0]]
    if all(a >= b for a, b in zip(r0, r1)) and any(a > b for a, b in zip(r0, r1)):
        kind = "strictly" if all(a > b for a, b in zip(r0, r1)) else "weakly"
        findings.append(f"Row 0 {kind} dominates Row 1")
    if all(a >= b for a, b in zip(r1, r0)) and any(a > b for a, b in zip(r1, r0)):
        kind = "strictly" if all(a > b for a, b in zip(r1, r0)) else "weakly"
        findings.append(f"Row 1 {kind} dominates Row 0")

    c0 = [payoffs[0][0][1], payoffs[1][0][1]]
    c1 = [payoffs[0][1][1], payoffs[1][1][1]]
    if all(a >= b for a, b in zip(c0, c1)) and any(a > b for a, b in zip(c0, c1)):
        kind = "strictly" if all(a > b for a, b in zip(c0, c1)) else "weakly"
        findings.append(f"Col 0 {kind} dominates Col 1")
    if all(a >= b for a, b in zip(c1, c0)) and any(a > b for a, b in zip(c1, c0)):
        kind = "strictly" if all(a > b for a, b in zip(c1, c0)) else "weakly"
        findings.append(f"Col 1 {kind} dominates Col 0")

    return findings


def pure_nash(payoffs):
    equilibria = []
    for i in range(2):
        for j in range(2):
            row_u, col_u = payoffs[i][j]
            if row_u < payoffs[1 - i][j][0]:
                continue
            if col_u < payoffs[i][1 - j][1]:
                continue
            equilibria.append((i, j))
    return equilibria


def mixed_nash(payoffs):
    # Column's mixing prob (col plays col 0 with prob c) makes row indifferent.
    # c*U_r(0,0) + (1-c)*U_r(0,1) = c*U_r(1,0) + (1-c)*U_r(1,1)
    # c * [U_r(0,0) - U_r(1,0)] = (1-c) * [U_r(1,1) - U_r(0,1)]
    Ac = payoffs[0][0][0] - payoffs[1][0][0]
    Bc = payoffs[1][1][0] - payoffs[0][1][0]
    if Ac + Bc == 0:
        return None
    c = Bc / (Ac + Bc)
    if not (0 < c < 1):
        return None

    # Row's mixing prob (row plays row 0 with prob r) makes column indifferent.
    Ar = payoffs[0][0][1] - payoffs[0][1][1]
    Br = payoffs[1][1][1] - payoffs[1][0][1]
    if Ar + Br == 0:
        return None
    r = Br / (Ar + Br)
    if not (0 < r < 1):
        return None

    # Expected payoffs at the mixed equilibrium.
    row_expected = (
        r * c * payoffs[0][0][0]
        + r * (1 - c) * payoffs[0][1][0]
        + (1 - r) * c * payoffs[1][0][0]
        + (1 - r) * (1 - c) * payoffs[1][1][0]
    )
    col_expected = (
        r * c * payoffs[0][0][1]
        + r * (1 - c) * payoffs[0][1][1]
        + (1 - r) * c * payoffs[1][0][1]
        + (1 - r) * (1 - c) * payoffs[1][1][1]
    )

    return {
        "row_prob_action_0": r,
        "col_prob_action_0": c,
        "row_expected": row_expected,
        "col_expected": col_expected,
    }


def fmt(x):
    if isinstance(x, Fraction):
        if x.denominator == 1:
            return str(x.numerator)
        return f"{x} (~{float(x):.3f})"
    return str(x)


def main():
    try:
        data = json.load(sys.stdin)
    except json.JSONDecodeError as exc:
        print(f"error: invalid JSON: {exc}", file=sys.stderr)
        return 2

    try:
        payoffs = parse(data)
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2

    row_actions = data.get("row_actions", ["R0", "R1"])
    col_actions = data.get("col_actions", ["C0", "C1"])
    row_label = data.get("row_label", "Row")
    col_label = data.get("col_label", "Col")

    print(f"Game: {row_label} vs {col_label}")
    print(f"  {row_label} actions: {row_actions}")
    print(f"  {col_label} actions: {col_actions}")
    print()
    print("Payoffs (row player, col player):")
    print(f"            {col_actions[0]:>12}  {col_actions[1]:>12}")
    for i in range(2):
        cells = "  ".join(
            f"({fmt(payoffs[i][j][0])},{fmt(payoffs[i][j][1])})".rjust(12)
            for j in range(2)
        )
        print(f"  {row_actions[i]:>8}  {cells}")
    print()

    print("Dominance:")
    dom = find_dominance(payoffs)
    if dom:
        for d in dom:
            print(f"  - {d}")
    else:
        print("  - No dominated strategies")
    print()

    print("Pure-strategy Nash equilibria:")
    pne = pure_nash(payoffs)
    if pne:
        for i, j in pne:
            ru, cu = payoffs[i][j]
            print(
                f"  - ({row_actions[i]}, {col_actions[j]}) "
                f"payoffs ({fmt(ru)}, {fmt(cu)})"
            )
    else:
        print("  - None")
    print()

    print("Mixed-strategy Nash equilibrium:")
    mne = mixed_nash(payoffs)
    if mne:
        print(
            f"  - {row_label} plays {row_actions[0]} with probability "
            f"{fmt(mne['row_prob_action_0'])}"
        )
        print(
            f"  - {col_label} plays {col_actions[0]} with probability "
            f"{fmt(mne['col_prob_action_0'])}"
        )
        print(
            f"  - Expected payoffs: ({fmt(mne['row_expected'])}, "
            f"{fmt(mne['col_expected'])})"
        )
    else:
        print("  - None (interior mixed NE does not exist)")

    return 0


if __name__ == "__main__":
    sys.exit(main())
