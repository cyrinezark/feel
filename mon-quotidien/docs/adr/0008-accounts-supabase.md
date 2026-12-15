# 0008 — Accounts and sync with Supabase

**Status:** Accepted (15-12-2026). Step 2 of ADR 0006.

## Decision

- Supabase (EU region) for sign-in by email (link or 6-digit code, no password) and storage.
- One table, `user_data (user_id, key, value jsonb, updated_at)`, with row-level security:
  a person can only read and write their own rows. Created by `supabase/migrations`, applied
  by the Supabase GitHub integration when `main` changes.
- Every `createKvStore` value records when it last changed (`<key>::updatedAt`). On sign-in and
  app start, `syncAll` compares each value with the account: the most recent change wins.
  Each later local change is pushed at once (`pushOne`). Offline, the app keeps working.
- The app only knows the public URL and publishable key (`EXPO_PUBLIC_…`); without them the
  Account card is hidden and nothing is sent.

## Consequences

- Same data on phone, computer and the online test version.
- Health data is not synced yet: it will be encrypted on the device before it ever leaves it.
- Sharing with up to 2 people (household vs friend) will add tables and policies later.
