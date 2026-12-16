# 016 — Bank connection: Money fills in by itself

**Status:** Done
**Module:** budget
**Branch:** worked on `main`, as asked (16-12-2026)

## Why

Typing balances and costs by hand is exactly the kind of chore Feel should take away. With the
bank linked, Money must be right without any typing.

## What it does

- **Connect**: Money → pick a country → search the bank → the bank's own page opens (Feel never
  sees the bank password; access is read-only). Back in Feel, balances and the last 89 days of
  payments come in at once.
- **Sync**: every time Money or Today opens, if the data is older than 4 hours (14 days back,
  pending payments replaced once booked). "Sync now" forces it.
- **Worked out, never typed**:
  - payments sorted into categories (the person's own rules first, then the defaults);
  - monthly costs found (same payee in 2 of the last 3 months, steady amount and day; shops,
    groceries and eating out never count);
  - the income date (last CAF / salary payment, or a regular payment over €100);
  - left to spend = balances − monthly costs still to come before the next income.
- **Money screen** (as in the prototype): left to spend, spending this month with one bar per
  day and the change from last month, where it goes (open a category, move a payment and Feel
  remembers the place), worth a look (same payment twice, much bigger than usual, monthly costs
  found, payments to sort), still to pay, accounts, latest payments. On a computer the parts
  sit in columns that end on one line.
- **Renewal**: banks ask to renew access every 90–180 days; 14 days before, Money says so and
  shows the bank picker.
- **Disconnect**: ends access at the bank and forgets the bank data on the device.
- Without a bank, the old "typed by hand" sections stay available.

## Privacy and security

- The Enable Banking private key lives only in the server function
  (`supabase/functions/bank`), as a secret. The app never has it.
- The server keeps only ids and dates (`bank_sessions`, row-level security); balances and
  payments go straight to the device and stay there (`budget.bank.v1`, never synced).
- Every server call needs the person's sign-in; data is only fetched for accounts that person
  linked. Return addresses are a fixed list. A random `state` protects the return from the
  bank; a return that this device did not start is ignored.
- Nothing about amounts or payments is logged.

## Acceptance criteria

1. Given a bank answer, amounts become exact cents, money out is negative, other currencies and
   broken lines are skipped, only the last 4 IBAN characters are kept.
2. Given 3 months of payments, rent, phone and gym are found as monthly costs, groceries are not.
3. Given CAF payments, the next income date comes from the last one.
4. Given the same payment twice on a day, or one twice the usual amount, it shows in "Worth a
   look"; "It's fine" hides it for good.
5. Given a payment moved to another category, later payments at that place go there too.
6. Given a return from the bank with another `state`, nothing is sent to the bank.
7. Given the bank cannot be reached, the last numbers stay and a gentle message says so.
8. The bank data is never sent to the Feel account.

## Setting it up (once)

See docs/SECURITY.md → "Bank connection".
