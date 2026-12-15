# Architecture

## Overview

```
src/
  app/                 Expo Router routes only: every file is a screen, _layout.tsx defines navigators
  features/<module>/   one folder per module (budget, groceries, todo, health…)
    domain/            pure TypeScript: types, rules, calculations
    data/              storage (expo-sqlite) and network calls
    ui/                components and hooks for this module
  lib/                 shared, pure utilities (money.ts, dates.ts)
  components/          shared UI components (themed text/view, tab bar)
  constants/           theme: colours, spacing, fonts
  hooks/               shared React hooks (colour scheme, theme)
```

## Layers and dependencies

```
screen (src/app)  →  ui/ hooks  →  data/  →  domain/
                              ↘──────────→  domain/
                                   lib/  ←  everyone
```

- **domain/** is pure: no React, no Expo, no storage, no clock. Today's date is a parameter.
  ESLint blocks forbidden imports (`eslint.config.js`). This is where the rules live and
  where tests are cheapest, so coverage is held at 90%+.
- **data/** turns domain types into rows (SQLite) and API calls, and back.
- **ui/** exposes hooks such as `useLeftToSpend()` that screens call; screens stay thin.
- **lib/** holds the shared building blocks every layer may use.

## Money

All amounts are `Cents` (whole numbers). Parsing (`parseEuros`) accepts English and French
formats because bank statements are often French; display (`formatCents`) is English: `€1,084.96`.
See [ADR 0002](adr/0002-money-in-cents.md).

## Dates

Shown and typed as **DD-MM-YYYY**, stored and compared as **YYYY-MM-DD**.
`formatDate` and `parseDate` in `src/lib/dates.ts` are the only bridge between the two.
See [ADR 0003](adr/0003-dates.md).

## Data and privacy

- Bank data comes from Enable Banking through a small server that holds the private key
  (spec 002). The app never holds the key.
- Health data (meals, medication, mood) is stored only on the phone.
- Nothing sensitive is logged.

## Navigation

Native tabs (`src/components/app-tabs.tsx`; `app-tabs.web.tsx` for the web preview).
Each new module adds a tab in both files and a route in `src/app/`.
