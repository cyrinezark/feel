# 000 — Project foundation

**Status:** Done
**Module:** —
**Branch:** `spec/000-foundation`

## Why

Have a project that is safe to build on: strict types, tests, automatic checks, and clear rules,
before writing any feature.

## What it does

- Expo SDK 58 app with Expo Router and native tabs, opening on a "Today" screen that shows
  today's date (DD-MM-YYYY).
- Strict TypeScript, ESLint (with a rule keeping `domain/` pure), Prettier, Jest with 90%
  coverage on `domain/` and `lib/`.
- `npm run check` runs everything; GitHub Actions runs it on every push and pull request.
- Shared building blocks: `src/lib/money.ts` (cents) and `src/lib/dates.ts` (DD-MM-YYYY ↔ YYYY-MM-DD).
- Budget domain engine: categories, sorting rules, account balance, month summary.
- Documentation: CLAUDE.md, ARCHITECTURE, WORKFLOW, ROADMAP, ADRs, spec template.

## Acceptance criteria

1. `npm run check` passes on a fresh `npm install`.
2. The app opens in Expo Go on the iPhone and shows "Today" with the date as DD-MM-YYYY.
3. Importing React or Expo from a `domain/` file fails lint.
4. Everything visible and written is in English.

## Out of scope

Any real feature (budget screens, bank connection…): those are specs 001+.

## Open questions

None.
