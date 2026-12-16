# 009 — Food: today's plate, the pantry and the grocery list

**Status:** Done (barcode and receipt scanning: with the iPhone app, spec 010)
**Module:** food
**Branch:** worked on `main`, as asked (16-12-2026)

## Why

Eating enough and regularly is hard on low days. Feel makes logging a rough guess in one tap,
suggests what to eat from what is already at home, and keeps the grocery list by itself.

## What it does

- **So far today**: energy, protein and water against the person's own goals; goals are
  optional (without them it just counts). Never about weight.
- **Add food**: a name and, if known, kcal and protein; foods eaten before come back as one-tap
  buttons. Remove with the bin.
- **Water**: glasses, + and −.
- **What to eat next**: ideas that use what is at home (not used up), most complete first,
  protein-rich first when protein is still missing.
- **Pantry**: one tap = running low, another = used up, another = have again.
- **Grocery list**: builds itself from used up and running low things, plus anything added;
  tick = bought (back in the pantry).
- Today: the rings and the computer panel show the real totals and a "+ Glass" button.
- What was eaten stays on the device (`food.log.v1`, not synced); the pantry and list are
  synced so every device has the list.

## Acceptance criteria

1. Given two foods today and one yesterday, today's totals only count today's.
2. Given no goals, bars stay empty and numbers are shown without "of".
3. Given eggs tapped twice, eggs are used up and on the grocery list; ticking them puts them back.
4. Given "milk" added to the list while milk is in the pantry, milk shows once, as used up.
5. Given eggs and cheese at home, "Cheese omelette" is suggested as using 2 of 2.
6. Given broken saved data, valid entries are kept.
