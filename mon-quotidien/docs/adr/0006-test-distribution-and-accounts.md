# 0006 — Test version online, then accounts, then the App Store

**Status:** Accepted for step 1 (15-12-2026); steps 2–3 proposed, to confirm with Cyrine.

## Context

Cyrine and a few friends want to try Feel on their phones before a real release, without a
computer running `npm start`, and later with accounts so they can share chores and grocery
lists.

## Decision

1. **Now: web app on Netlify.** Expo exports the app as a single-page web app
   (`web.output: "single"`), installable on the home screen (`public/manifest.json`). Netlify
   builds it from GitHub on every push (`netlify.toml`). `public/_headers` sends the same
   COEP/COOP headers as development, which expo-sqlite needs on the web. Free, no Apple account.
2. **Next: accounts with Supabase** (EU region, Frankfurt): sign-in by email link or Apple,
   Postgres with row-level security so a person only reads their own rows and what someone
   chose to share with them. Free tier is enough for testing. Health data stays encrypted;
   shared items are summaries (see `docs/research/integrations.md`).
3. **Later: TestFlight**, then the App Store. Needs the Apple Developer Program (99 USD/year).
   EAS Build makes the iPhone app in the cloud (no Mac needed). Brings local notifications,
   Apple Health and the camera. Up to 10,000 testers by email or public link.

## Consequences

- `npm run web` keeps working for development; `npm run build:web` reproduces the online build.
- The web test cannot send the morning notification; the Me tab already says so on the web.
- No `server` output (no API routes) for now; the backend will be Supabase, not Expo API routes.
