# 003 — First-launch questions

**Status:** Done
**Module:** profile (with meds, from spec 006)
**Branch:** worked on `main`, as asked ("yes build", 16-12-2026)

## Why

Feel must not assume anything (no coffee advice for someone who does not drink coffee, no
cycle from a gender). A few questions on first launch make every part fit the person.

## What it does

After signing in (or straight away when accounts are off), one question per screen, as in
the design prototype: name; gender and pronouns; cycle (length, last period); hormones;
usual wake-up and work days; coffee and alcohol; daily meds; which parts of Feel to use;
what Mind should adapt to; morning notification. Every step can be skipped. The last screen
says what was set up, and "Open Today" ends it. Me can change the name, turn parts on and
off, edit meds, and go through the questions again.

## Acceptance criteria

1. Given a first launch, when the questions are answered and "Finish" is tapped, then the
   answers are saved and "You're set, Cyrine" sums them up ("No coffee talk", "See you at 08:00").
2. Given any step, when "Skip this" is tapped, then the next step shows and nothing is assumed.
3. Given the answer "No" to "Do you have a menstrual cycle?", then Cycle is neither offered
   nor shown, whatever the gender. Never guessed from gender.
4. Given a part turned off, then it is hidden from Today's wheel, the overview and the bar.
5. Given gender, cycle, hormones, habits, Mind profiles or meds, then they stay on the phone
   and are never sent to the account; name, wake-up, work days and parts follow the account.
6. Given meds added, then Today's Mood part shows one tick per med ("Meds · 1 of 2").

## Out of scope

- Reading calendars for work hours (spec 005), look and colours (spec 024).
- Med reminders and refills (spec 006, later).

## Screen

- Main action: Next (Start on the first screen, Finish on the last question).
- Taps for the usual case: about 12, all optional.
- Undo: Back on every question; everything can be changed later in Me.

## Data

- `profile.v1` (synced): done, name, pronouns, wake, workDays, workFrom, workTo, modules.
- `profile.health.v1` (phone only): gender, genderText, cycle, cycleLength, lastPeriod,
  hormones, coffee, alcohol, mindProfiles.
- `meds.list.v1` and `meds.taken.v1` (phone only): the meds and today's ticks.

## Open questions

None.
