# Feel — instructions for Claude Code

@AGENTS.md

## The project

**Feel** is an iPhone app (Expo + TypeScript, with a computer version through the web) that
plans the day around how you feel: sleep, food, cycle, gym, mind (emotions, DBT skills), meds,
home chores and money. It started for Cyrine, who lives with ADHD and borderline personality
disorder, and will open to other people: the app must help without adding mental load.

- **Everything can be turned off and customised.** First launch asks the important questions
  (onboarding); nothing is assumed. Example: no coffee advice unless the person drinks coffee.
- **Inclusive by default:** gender is asked (woman, man, non-binary, trans, self-described,
  or not said); cycle tracking depends on "do you have a cycle?", never on gender.
- **The app is about the user.** Up to 2 people (partner, best friend, relative) can be added;
  they only see what the user ticks, and show up when needed (e.g. after a strong moment).

**Code is in English** (names, comments, docs, commit messages, specs). **The interface is in
English and French**: every word on screen comes from `src/lib/i18n.ts` (`useStrings()`), never
hard-coded in a screen. A new key must exist in both languages (TypeScript enforces it). French
uses "tu" and neutral wording (no gendered adjectives about the user).

## Dates: DD-MM-YYYY on screen, YYYY-MM-DD inside

- Every date the user **sees or types** is `DD-MM-YYYY` (e.g. `15-12-2026`). Always go through
  `formatDate` / `parseDate` from `src/lib/dates.ts`; never build a date string by hand in a screen.
- Internally (domain, storage, tests) dates stay `IsoDate` strings `YYYY-MM-DD`, because they
  sort and compare correctly as text. See `docs/adr/0003-dates.md`.
- Never use `toISOString()` for today's date: use `todayIso()`.

## How we work: one spec at a time

1. Each feature has a spec in `docs/specs/NNN-name.md` (template: `docs/specs/TEMPLATE.md`).
2. Only code a spec whose status is **Approved**. If a spec has "Open questions",
   ask Cyrine before writing code.
3. One branch per spec: `spec/NNN-name`. Small, clear commits (Conventional Commits:
   `feat(budget): compute money left to spend`).
4. Order of work: domain types → domain tests (one test per acceptance criterion)
   → domain implementation → storage → screens.
5. When finished: `npm run check` passes, the spec moves to **Done**, `CHANGELOG.md` and
   `docs/ROADMAP.md` are updated. An important technical decision = an ADR in `docs/adr/`.

## Architecture (details: docs/ARCHITECTURE.md)

```
src/
  app/                 Expo Router routes only (thin screens, no logic)
  features/<module>/
    domain/            pure TypeScript: types, rules, calculations. 90%+ test coverage.
    data/              storage (expo-sqlite) and network calls
    ui/                components and hooks for this module
  lib/                 shared, pure utilities (money, dates)
  components/          shared UI components
```

Rules:

- `domain/` never imports React, Expo, `data/` or `ui/` (ESLint blocks it).
- Screens call hooks from `ui/`, which call `data/` and `domain/`.
- No circular imports between modules; anything shared goes in `lib/`.

## Code standards

- Strict TypeScript, no `any`, no `as` to get around the type checker.
- **Money in whole cents** (`Cents` from `src/lib/money.ts`). Never floats in euros.
  Amounts are shown English style with `formatCents`: `€1,084.96`.
- Domain functions are pure and deterministic: today's date is passed in as a parameter.
- Clear names, short functions, one file = one responsibility.
- Always install a dependency with `npx expo install`, and only when needed.

## Tests

- Jest (`jest-expo`) + React Native Testing Library.
- Tests live in `__tests__/` next to the code, files named `*.test.ts(x)`.
- Minimum 90% coverage on `domain/` and `lib/` (blocking in CI).
- Use real, anonymised cases as examples (see `features/budget/domain/__tests__`).

## Security and sensitive data

- No secrets in the repository: `.env` is ignored, see `.env.example`.
- The Enable Banking private key **never** goes in the iPhone app, only on the server.
- Health data (medication, meals, mood) stays on the phone.
- Never log (console) amounts, bank descriptions or health data.

## Tone and accessibility (important for Cyrine)

- As few decisions as possible per screen; one main action, clearly visible.
- Input in 1 to 3 taps; smart defaults; undo always possible.
- Gentle, neutral tone: never guilt ("€12 over", not "You spent too much!").
- Reminders are helpful but never pushy; every reminder can be snoozed in one gesture.
- Short text, big readable numbers, enough contrast, respect the system font size.

## Commands

```bash
npm start              # starts Expo through a tunnel; scan the QR code with the iPhone camera (Expo Go)
npm run start:lan      # direct Wi-Fi mode (faster, needs the firewall to allow Node.js)
npm test               # unit tests
npm run test:coverage  # tests + coverage
npm run typecheck      # TypeScript check
npm run lint           # ESLint
npm run format         # Prettier
npm run check          # everything CI checks — run before saying "done"
```
