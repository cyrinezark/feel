# 0007 — Browser storage on the web, test version on GitHub Pages

**Status:** Accepted (15-12-2026). Replaces step 1 of ADR 0006 (Netlify).

## Context

Cyrine prefers to keep everything on GitHub. GitHub Pages cannot send custom headers, and
expo-sqlite on the web needs two (COEP/COOP) to run.

## Decision

- `src/lib/storage.ts` picks the storage: expo-sqlite on the phone, the browser's
  `localStorage` on the web (`storage.web.ts`). The data is a few small JSON values, so
  localStorage is enough until accounts (spec 030) sync it.
- The web build is published on GitHub Pages by `.github/workflows/pages.yml` at every push to
  `main`, under `/feel/` (`EXPO_BASE_URL`, read by `app.config.js`). `404.html` is a copy of
  `index.html` so links like `/feel/budget` open the app.
- No more special headers in `metro.config.js`; Netlify files removed.

## Consequences

- Same code everywhere; the phone app still uses expo-sqlite.
- The repository is public, so the code is visible. No secret may ever be committed
  (already the rule); keys for Supabase go in GitHub secrets, never in the code.
