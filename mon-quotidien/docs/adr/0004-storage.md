# ADR 0004 — On-phone storage with expo-sqlite

**Status:** Accepted
**Date:** 15-12-2026

## Context

Spec 001 needs to keep typed-in balances, fixed costs and the last CAF payment date.
Data must stay on the phone, work in Expo Go, and also work in the web preview used to
design screens on the computer.

## Decision

- Use **expo-sqlite** (included in Expo Go, supports web).
- Small settings blobs use its key-value store, `expo-sqlite/kv-store`, as versioned JSON
  (`budget.settings.v1`). Reading is defensive (`parseBudgetSettings`): damaged or
  unknown data is dropped, never crashes the app.
- Lists that grow (transactions from spec 002, meals, medication logs) will use real
  SQLite tables in the same database.
- Each module has a small store in `data/` with an in-memory copy and listeners, so every
  screen updates at once (`useSyncExternalStore` in `ui/`).
- Web preview: `metro.config.js` serves `.wasm` files and sets the COOP/COEP headers that
  SQLite needs in the browser.

## Consequences

- No extra third-party library; works in Expo Go, on iPhone and in the browser.
- Changing the shape of saved data means a new key version and a migration step.
