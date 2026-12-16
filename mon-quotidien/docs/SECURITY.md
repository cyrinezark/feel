# Security

What protects Feel accounts and data, and the few settings that must be set by hand in the
Supabase dashboard (spec 032).

## In the app (tested)

- **Passwords**: at least 10 characters, letters and a number, not a common or easy pattern,
  not containing the email's name. A strength meter and the four rules show while typing; the
  password is typed twice. Weak passwords are refused before anything is sent.
- **Wrong passwords**: after 5 wrong passwords in a row this device waits 30 s, then 1 min,
  2 min… up to 15 min, with a countdown. The attempts stay on the device only.
- **No account fishing**: "wrong email or password" never says which one, and creating an
  account with an email that is already used answers like a new one ("if this email can be
  used, a link is on its way").
- **Emails** are trimmed and lower-cased before being sent.
- **Me › Account**: change the password (the current one is checked first), sign out on every
  device, delete the account (type DELETE to confirm).
- **Web page rules** (`public/index.html`): Content Security Policy (only Feel's own scripts,
  connections only to itself and Supabase, no plugins, no forms to other sites, https only),
  and no referrer sent to other sites.
- **Data**: health answers (cycle, symptoms, meds, mood, gym) are stored with `sync: false`
  and never leave the device. Synced values are protected by row-level security: a person can
  only read or change their own rows (`supabase/migrations`).
- **Deleting**: `delete_my_account()` removes the person's rows and their login, and can only
  ever act on the signed-in person.

## In the Supabase dashboard (by hand, once)

`supabase/config.toml` holds the same values for the CLI; set them on the live project too:

1. **Authentication → Providers → Email**: Confirm email **on**, Secure email change **on**,
   Secure password change **on**, Minimum password length **10**, Password requirements
   **Letters and digits**.
2. **Authentication → URL Configuration**: Site URL `https://cyrinezark.github.io/feel/`;
   Redirect URLs: the same address.
3. **Authentication → Rate Limits**: keep the defaults or lower them (emails per hour 4).
4. **Authentication → Attack Protection**: turn on **Leaked password protection** if the
   plan offers it (checks new passwords against known leaks, without sending them).
5. **SQL Editor**: run `supabase/migrations/20261216130000_delete_my_account.sql` if
   migrations are not applied automatically, so "Delete my account" works.

## Bank connection (spec 016, by hand, once)

The bank key is only on the server: a Supabase Edge Function (`supabase/functions/bank`).

1. **Table**: Supabase → SQL Editor → paste and run
   `supabase/migrations/20261216140000_bank_sessions.sql` (skip if migrations run by themselves).
2. **Function**, from this folder (the key file never leaves the computer except to Supabase):
   ```bash
   npx supabase login
   npx supabase functions deploy bank --project-ref <project-ref>
   npx supabase secrets set --project-ref <project-ref> ENABLE_BANKING_APP_ID=<app id>
   npx supabase secrets set --project-ref <project-ref> ENABLE_BANKING_PRIVATE_KEY="$(cat <path to the .pem>)"
   ```
   `<project-ref>` is the part before `.supabase.co` in the project URL.
3. **Enable Banking** control panel (enablebanking.com/cp/applications): the application's
   redirect URLs must include `https://cyrinezark.github.io/feel/budget` (and
   `http://localhost:8081/budget` to try it locally). For personal use, "Activate by linking
   accounts" puts the application in restricted production: it can only read the accounts
   linked there.

What the server keeps: only the session id, bank name and expiry (`bank_sessions`, readable by
its owner only). Balances and payments go straight to the device and are never stored on the
server or synced to the account.
