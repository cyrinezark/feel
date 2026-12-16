# 007 — Mind: moments, help, skills

**Status:** Done
**Module:** mind (emotions)
**Branch:** worked on `main`, as asked (16-12-2026)

## Why

Strong emotions come fast. Feel should make it easy to note what happened, show help first when
it is serious, offer one concrete skill to try right now, and later show what helps — without
judging, diagnosing or alarming.

## What it does

- **Help line always visible**: 3114 (France, suicide prevention, free, 24/7), one tap to call.
- **Log a moment**: what it is (anxiety, crisis, crying, conflict, anger, emptiness,
  overwhelmed, good moment; several allowed), how strong (1–10), a few words if wanted.
  "Something happened?" on Today opens this form directly.
- **Right after**: a crisis or 8/10+ shows 3114 and 112 first. Then "Try now": skills that fit
  (very strong → TIPP, STOP, paced breathing first; conflict → STOP, DEAR MAN…), with what
  helped before first. Tap what helped.
- **Looking back**: today's timeline, yesterday in one line, the strongest hard moment of each
  of the last 7 days, what helped most this month.
- **Several crisis days in a row (3+)**: a calm card suggests talking to someone; never an alarm.
- **Skills**: 10 DBT skills as cards (TIPP, STOP, paced breathing, self-soothe, opposite
  action, ACCEPTS, check the facts, DEAR MAN, radical acceptance, wise mind), general tools,
  not care. Wording to be reviewed with a professional before release (docs/research).
- **Calm**: a breathing circle (in 4, out 6) and bubble wrap.
- Moments stay on the device (`mind.v1`, never synced).

## Acceptance criteria

1. Given a crisis or a moment at 8/10 or more, help lines show before anything else.
2. Given a conflict at 4/10, STOP comes first, with no help-line card.
3. Given breathing helped twice with anxiety, it comes first next time for anxiety.
4. Given no kind picked, nothing is saved.
5. Given crisis moments 3 days in a row, the "talk to someone" card shows.
6. Moments are never sent to the account.
