# Accounts with Supabase — setup

Feel works without an account (everything stays on the device). With an account, settings
follow the person to every device. The Account card in Me appears only once the two public
values below are set.

## 1. Create the project (Supabase dashboard)

- **New project** → name `feel` → region **Europe (Frankfurt or Paris)** → choose a strong
  database password and keep it in your password manager (it is never needed in the app).

## 2. Connect GitHub so the database is created from the code

- **Project Settings → Integrations → GitHub** → choose `cyrinezark/feel`.
- **Working directory:** `mon-quotidien` (it contains `supabase/migrations`).
- **Production branch:** `main`, and turn on **Deploy to production**.
- From then on, every SQL file added in `supabase/migrations` is applied when `main` changes.
  The first one creates the `user_data` table with row-level security. Connecting does not
  apply anything by itself: the table appears at the next push to `main`.

## 3. Sign-in emails

- **Authentication → URL Configuration**
  - Site URL: `https://cyrinezark.github.io/feel/`
  - Redirect URLs: `https://cyrinezark.github.io/feel/**` and `http://localhost:8081/**`
- Optional, only for the phone app later: **Authentication → Emails → Magic Link** template,
  add the code under the link, for example `<p>Your code: {{ .Token }}</p>`. The website works
  with the link alone. Supabase may lock the template until a custom SMTP sender is set up.

## 4. Give the app the two public values

- Supabase → **Project Settings → Data API**: copy the **Project URL**, only up to
  `.supabase.co` (for example `https://abcd.supabase.co`, without `/rest/v1/`).
- Supabase → **Project Settings → API Keys**: copy the **publishable** key (`sb_publishable_…`).
  Never the secret key.
- GitHub → `cyrinezark/feel` → **Settings → Secrets and variables → Actions → Variables** →
  **New repository variable** twice:
  - `EXPO_PUBLIC_SUPABASE_URL` = the Project URL
  - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = the publishable key
- On your computer, the same two lines in `mon-quotidien/.env` (copy `.env.example`).
- Re-run **Actions → Publish test version** (or push to `main`).

## What is stored

| Stored in the account                    | Stays on the device only                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| Budget settings, reminder time, language | Health data (cycle, mind, meds) until it is encrypted on the device first |

Each value keeps the time it last changed; the most recent change wins (ADR 0008).
