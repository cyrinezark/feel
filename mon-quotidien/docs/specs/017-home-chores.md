# 017 — Home: chores that come back

**Status:** Done
**Module:** home
**Branch:** worked on `main`, as asked (16-12-2026)

## Why

Chores pile up silently and then feel huge. Feel shows only what is due today, one at a time,
and spreads the rest so no day gets heavy. No red marks, no guilt.

## What it does

- Add a chore in one line: a name and how often (every day, 3 or 4 days, week, 2 weeks, month).
  The picture comes from the name (laundry, sheets, bins, plants… in English or French).
- **Today**: the chores due, longest waiting first. "Done" (with undo) or "Later" (back
  tomorrow, no mark).
- **The next 7 days**: each chore on its day, at most 2 a day (daily ones apart); the rest
  slides to the next free day.
- **All chores**: how far along each one is, when it was last done, remove.
- Summary: chores done this week, the daily chore's days in a row, what comes next.
- Empty at first, with a suggested rhythm that can be added in one tap.
- Today shows the first due chore with a big tick; on a computer, the Home panel lists the due
  ones.
- Synced with the account (not health data), so a phone and a computer agree.

## Acceptance criteria

1. Given a chore every 4 days last done on 14-12, it is due on 18-12; never done means due now.
2. Given "Later", the chore is not due today and is due tomorrow.
3. Given "Done", it restarts from today, and "Undo" puts it back.
4. Given 4 chores due the same day, the week plan shows 2 that day and 2 the next.
5. Given an empty name, nothing is added.
6. Given broken saved data, good chores are kept and broken ones dropped.
