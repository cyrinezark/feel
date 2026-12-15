# 001 — Left to spend

**Status:** Draft
**Module:** budget
**Branch:** `spec/001-left-to-spend`

## Why

Knowing at a glance how much money is left until the next income, without opening the bank
apps or doing maths, removes a daily source of stress.

## What it does

The "Today" screen shows one big number: **left to spend** until the next expected income,
plus a gentle per-day hint ("about €12 a day until 05-01-2027").

Left to spend = available balance of the current accounts
− fixed costs still to come before the next income (rent, bills, subscriptions, gym)
− the savings goal for the month, if any.

Built on the existing domain: `accountBalance`, `summarizeMonth`, categories of kind `fixed`.

## Acceptance criteria

To be completed with real (anonymised) figures. Draft:

1. Given an available balance of €194.15 with €101.26 pending, the starting point is €91.89.
2. Fixed costs already paid this month are not subtracted twice.
3. Transfers between my own accounts and savings never change the number.
4. When the amount is negative, the screen says "€12 over" in a neutral colour — no red alert,
   no guilt wording.
5. The per-day hint uses the number of days until the next income date, shown as DD-MM-YYYY.

## Out of scope

- Connecting banks automatically (spec 002): until then balances and fixed costs are typed in.
- Charts and history.

## Screen

- Main action: none needed — the number is the screen. One tap opens the detail.
- Text: "Left to spend", "about €X a day until DD-MM-YYYY", "€X over".
- Taps for the usual case: 0.
- Undo: n/a (read-only).

## Data

- Typed-in balance per account (`BalanceAnchor`) until spec 002.
- List of fixed costs with amount and day of month.
- Next income date (e.g. CAF, salary) and optional monthly savings goal.
- All stored on the phone (expo-sqlite).

## Open questions

- [ ] Which accounts count as "spending money" (Revolut only, or Fortuneo too)?
- [ ] When is the next income: a fixed day of the month, or the date of the last CAF payment + 1 month?
- [ ] Is there a monthly savings goal to set aside first? How much?
- [ ] Per-day hint: helpful, or extra pressure? Should it be optional?
