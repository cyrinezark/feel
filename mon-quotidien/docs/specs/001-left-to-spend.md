# 001 — Left to spend

**Status:** Approved
**Module:** budget
**Branch:** `spec/001-left-to-spend`

## Why

Knowing at a glance how much money is left until the next income, without opening the bank
apps or doing maths, removes a daily source of stress.

## What it does

The "Today" screen shows one big number: **left to spend** until the next CAF payment,
and under it a gentle hint: "About €12 a day until 05-01-2027".

    Left to spend = money on every account (current accounts and savings)
                  − fixed costs still to come before the next CAF payment

- **Next CAF payment** = date of the last CAF payment + 1 month (31-01 → 28-02 or 29-02).
  Until bank connection (spec 002), the date of the last CAF payment is typed in.
- **Fixed costs still to come** = each fixed cost (rent, bills, subscriptions, gym) whose
  next due day falls after today and before the next CAF payment. A cost due today is
  considered already paid.
- **Per day** = left to spend ÷ days until the next CAF payment (at least 1 day), rounded down
  to the cent. Shown only when the amount is positive.

A second tab, **Budget**, is where balances, fixed costs and the last CAF payment date are
typed in. Tapping the number on "Today" opens it.

## Acceptance criteria

1. Balances of every account are added up, savings included.
2. The next CAF payment is the last one + 1 month; a last payment on 31-01-2027 gives 28-02-2027.
3. A fixed cost due between tomorrow and the day before the next CAF payment is subtracted once;
   one due today, or on/after the CAF date, is not.
4. A fixed cost due on the 31st counts on the last day of shorter months.
5. With €600 left and 20 days to go, the hint is "About €30.00 a day until DD-MM-YYYY".
6. When the amount is negative, the screen says "€12.00 over" in the normal text colour — no red,
   no guilt wording — and no per-day hint.
7. Without a last CAF payment date, fixed costs are counted until the end of the month and
   there is no per-day hint.
8. Everything typed in is kept after closing the app.

## Out of scope

- Connecting banks automatically (spec 002): until then balances and fixed costs are typed in.
- Detecting the CAF payment from transactions (comes with spec 002).
- Savings goals, charts and history.

## Screen

- Today: one big number, the hint, nothing else. Tap → Budget tab.
- Budget: three short sections — Accounts, Fixed costs, Last CAF payment. Edits save on their own.
- Text: "Left to spend", "About €X a day until DD-MM-YYYY", "€X over".
- Taps for the usual case: 0 (just open the app).
- Undo: deleting an account or fixed cost can be undone straight away.

## Data

- Per account: name, current balance (typed in) → `BalanceAnchor` dated today.
- Per fixed cost: name, amount, day of the month.
- Last CAF payment date.
- Stored on the phone with `expo-sqlite/kv-store` (also works in the web preview).

## Answers (15-12-2026)

- Accounts that count: **every account**, savings included.
- Next income: **last CAF payment + 1 month**.
- Monthly savings goal: not needed, since savings are part of the total.
- Per-day hint: **yes, shown**.
