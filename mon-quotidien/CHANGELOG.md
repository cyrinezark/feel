# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Project foundation (spec 000): Expo SDK 58 + strict TypeScript, ESLint, Prettier, Jest,
  GitHub Actions CI, documentation (CLAUDE.md, architecture, ADRs, roadmap).
- Budget engine (pure, tested domain): amounts in cents, categories and sorting rules,
  available balance of an account, month summary (start, end, left this month, internal transfers).
- Dates shown and typed as DD-MM-YYYY (`formatDate`, `parseDate`), stored as YYYY-MM-DD.
- "Today" home screen showing today's date.
- Spec 001 "Left to spend": the Today screen shows what is left until the next CAF payment,
  with a per-day hint; the new Budget tab holds accounts, fixed costs and the last CAF date,
  saved on the phone with expo-sqlite.
- Minimal, neutral design: greys, one blue accent, large steady digits for amounts.

### Changed

- Everything is now in English: interface, category names, comments, docs.
- Amounts are shown English style: `€1,084.96`.
- Expo starter screens replaced by the "Today" screen; app display name is "My Day".
- `npm start` now uses an ngrok tunnel so the iPhone can connect even when the Windows
  firewall blocks the local network; `npm run start:lan` keeps the direct Wi-Fi mode.

### Removed

- Expo starter demo: Explore screen, unused components and images, `expo-device`,
  `expo-web-browser`.
