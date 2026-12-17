# 033 — Feel v2: following the feature study

**Status:** Done (approved by Cyrine on 17-12-2026, from the feature study)
**Module:** all
**Study:** "Feel — feature study" (claude.ai doc), summarised in `docs/research/feature-study.md`

## Why

People drop apps that are tedious or that bring guilt: about 3 % still use a mental health app
after 30 days. Feel must fill itself, ask little, and leave no trace of a skipped week. Every
part becomes light by default, with a detailed mode for those who want it.

## What changes

1. **Light and detailed parts.** Each part (food, gym, money, home, mind, meds, cycle, sleep)
   has a light mode (default) and a detailed mode, chosen in Me next to its on/off switch.
2. **Food, light:** "did I eat?" (breakfast, lunch, dinner, snack, one tap each) and water.
   kcal and protein, food entries and goals only in detailed mode. Pantry and groceries stay.
3. **Gym, light:** gym days and "I went today" (yes/no). Sessions and weights only in detailed mode.
4. **Money, light:** left to spend, still to pay, accounts. Categories, "worth a look" and all
   payments behind "Show details" (always shown in detailed mode). One optional **savings goal**:
   a name and a target, filled by a bank account's balance when linked, or by hand.
5. **No guilt:** no streaks (Home), no "missed" days (Gym): a passed day is simply a rest day.
6. **Sleep plan:** tonight's bedtime from tomorrow's wake time. On a work day, wake is at the
   latest 90 minutes before work starts. Sleep need 7–9 h (8 h by default), wind-down 45 min
   before bed. Shown in Body and on Today in the evening.
7. **Today as a list:** a choice in Me between the wheel (one part per screen) and a list
   (every part on one scrolling page). The computer always shows the full dashboard.
8. **Weight goals cut** from the roadmap.

## Not in this spec (next)

- Calendar and Health app links, and phone activity for sleep: need the native iPhone app.
- People and sharing: shared grocery lists and chores with up to 2 people (spec 030).
- Advice engine: later, plain observations only.

## Acceptance criteria

1. Given a new person, every part is light.
2. Given food light, ticking "lunch" saves it for today, and no kcal field is shown.
3. Given food detailed, the kcal and protein panels show as before.
4. Given gym light, "I went today" marks today as done; no session editor is shown.
5. Given a planned gym day that passed without training, it shows as a rest day, not "missed".
6. Given money light, categories are hidden until "Show details" is pressed.
7. Given a savings goal of €1,000 and a linked savings account holding €250, it shows 25 %.
8. Given tomorrow is a work day starting at 08:00 and the usual wake is 07:30, wake is 06:30;
   with an 8 h need, bed is 22:30 and wind-down 21:45.
9. Given Today set to list, the phone shows every part on one page.
10. Home shows no streak.
