# 008 — Cycle

**Status:** Done (first version)
**Module:** cycle (in Body)
**Branch:** worked on `main`, as asked ("yes build", 16-12-2026)

## Why

Energy, mood, hunger and training change over a cycle. Knowing the day and the phase, without
counting, helps plan the day and be kinder to yourself on hard days.

## What it does

Body › Cycle, as in the design prototype: the phase wheel with today's day, "Period in about
9 days", the usual and learned length, one button "My period started today", what the phase
may bring (feel, eat, move), today's symptoms in one tap each, and past cycles. Today's Cycle
part and the overview show the same day. Only for people who said they have a cycle.

## Acceptance criteria

1. Given a last period on 27-11-2026 and a usual length of 28 days, on 16-12-2026 the day is
   20, the phase luteal, and the period is expected in about 9 days.
2. Given a cycle of length L, ovulation is shown about 14 days before the next period
   (days L−15 to L−13), the period on days 1–5.
3. Given a period that is late, the day keeps counting and the text stays gentle.
4. Given at least two logged starts, the length is learned from the average gap of the last
   6 cycles (gaps under 18 or over 60 days are ignored).
5. Given "My period started today" tapped by mistake, it can be taken back.
6. Cycle data (starts, symptoms) stays on the phone.

## Out of scope

- "Worth a doctor's look" patterns and export (needs months of data).
- Apple Health cycle import (spec 013).

## Data

- `cycle.starts.v1` (phone only): period start dates.
- `cycle.symptoms.v1` (phone only): symptoms per day, last 400 days.
- Usual length and last start are in `profile.health.v1` (spec 003).

## Open questions

None.
