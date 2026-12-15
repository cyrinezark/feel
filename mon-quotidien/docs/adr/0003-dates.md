# ADR 0003 — Dates: DD-MM-YYYY on screen, YYYY-MM-DD inside

**Status:** Accepted
**Date:** 15-12-2026

## Context

Cyrine wants every calendar date in the app as **DD-MM-YYYY**.

The budget rules compare and sort dates as text: "is this transaction after the balance
date?", "which month comes later?". That only works when the year comes first:

| Format     | Compare 15 Dec 2026 with 02 Jan 2027 | Correct? |
| ---------- | ------------------------------------ | -------- |
| YYYY-MM-DD | `"2026-12-15" < "2027-01-02"`        | yes      |
| DD-MM-YYYY | `"15-12-2026" > "02-01-2027"`        | **no**   |

JavaScript `Date` objects are not an option either: they are UTC instants and can move a
transaction to the previous day.

## Decision

- **On screen and in input: DD-MM-YYYY.** Months as MM-YYYY.
  `formatDate(iso)` → `"15-12-2026"`, `formatMonth("2026-12")` → `"12-2026"`,
  `parseDate("15-12-2026")` → `"2026-12-15"` (also accepts `/` and `.`; rejects impossible days).
- **Inside (domain, storage, tests): `IsoDate` strings, YYYY-MM-DD.** Never shown to the user.
- Today's date comes from `todayIso()`, in the phone's time zone.

## Consequences

- Users only ever see DD-MM-YYYY.
- Screens must never display an `IsoDate` directly; always use `formatDate`.
- Sorting and comparisons stay simple and correct.
