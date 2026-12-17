# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Spec 030: Me › Sharing the home. Up to 2 people who live with you share the grocery list,
  pantry and chores, live, by an 8-character code valid once for 48 hours. Nothing else is shared.
- Spec 034: Me › Connected reads Apple Health or Health Connect (and so smart watches) and the
  phone's calendars, read only and kept on the phone: last night's sleep, workouts as trained
  gym days, periods for the cycle, and an earlier bedtime before an early first event.
- Spec 033 "Feel v2", from the feature study: every part is light by default with a detailed
  mode (Food, Gym, Money), chosen in Me or right on the screen; Food light is "did you eat?"
  and water; Gym light is gym days and "I trained today"; Money light shows left to spend and
  what is still to pay, with details one tap away; one savings goal, filled by a bank account
  or by hand; tonight's sleep plan from tomorrow's wake-up, work hours and the sleep you need;
  Today can be a wheel or a list on the phone.

### Removed

- Spec 033: streaks (Home) and "missed" gym days, so a skipped day leaves no trace.
  Weight goals (spec 018) cut from the roadmap.

- Project foundation (spec 000): Expo SDK 58 + strict TypeScript, ESLint, Prettier, Jest,
  GitHub Actions CI, documentation (CLAUDE.md, architecture, ADRs, roadmap).
- Budget engine (pure, tested domain): amounts in cents, categories and sorting rules,
  available balance of an account, month summary (start, end, left this month, internal transfers).
- Dates shown and typed as DD-MM-YYYY (`formatDate`, `parseDate`), stored as YYYY-MM-DD.
- "Today" home screen showing today's date.
- Spec 001 "Left to spend": the Today screen shows what is left until the next CAF payment,
  with a per-day hint; the new Budget tab holds accounts, fixed costs and the last CAF date,
  saved on the phone with expo-sqlite.
- Spec 002 "Morning reminder": new Me tab (settings) with a daily "Good morning" notification
  at a time you choose; off until turned on, rescheduled at every app start.
- Shared phone storage helper (`createKvStore`), used by budget and reminders.
- Roadmap for the full app (specs 003–023) and research notes on calendars, Apple Health,
  bank connection, receipts, accounts and safety rules.
- Minimal, neutral design: greys, one blue accent, large steady digits for amounts.

### Added (test version)

- **Accounts** (Supabase, EU): sign in by email link or code in Me; settings sync across devices,
  most recent change wins. Hidden until the project is configured. See `docs/ACCOUNTS.md`.

- **French version**: the whole interface in English or French (Me → Language, or like the phone).
  Amounts in French style (1 084,96 €); dates stay DD-MM-YYYY.

- Online test version: installable web app published on GitHub Pages at every push to main
  (https://cyrinezark.github.io/feel/). On the web, data is kept in the browser (ADR 0007).
  See `docs/TESTING-ONLINE.md`.

### Changed

- The app is now called **Feel** (display name, URL scheme `feel://`).

- Everything is now in English: interface, category names, comments, docs.
- Amounts are shown English style: `€1,084.96`.
- Expo starter screens replaced by the "Today" screen; app display name is "My Day".
- `npm start` now uses an ngrok tunnel so the iPhone can connect even when the Windows
  firewall blocks the local network; `npm run start:lan` keeps the direct Wi-Fi mode.

### Removed

- Expo starter demo: Explore screen, unused components and images, `expo-device`,
  `expo-web-browser`.
