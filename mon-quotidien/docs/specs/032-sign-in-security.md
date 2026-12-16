# 032 — Sign-in design and security

**Status:** Done
**Module:** account
**Branch:** worked on `main`, as asked (16-12-2026)

## Why

The sign-in screen is the first thing people see, and the account holds their settings. It
should look like Feel and protect people even when they pick weak passwords or someone tries
to guess them.

## What it does

A new sign-in and account screen (brand panel on a computer, compact on a phone), strong
password rules with a live strength meter, a cool-down after wrong passwords, answers that
never reveal whether an email has an account, and in Me: change the password, sign out
everywhere, delete the account. Details in docs/SECURITY.md.

## Acceptance criteria

1. Given a password under 10 characters, without a number, common, or containing the email's
   name, it is refused before anything is sent, and the failing rule is shown.
2. Given 5 wrong passwords in a row, the device waits 30 s with a countdown, then longer.
3. Given an email that already has an account, "Create an account" answers the same as for a
   new email.
4. Given a new password, it must be typed twice and match.
5. Given "Change password", the current password is checked first.
6. Given "Delete my account", nothing is deleted until DELETE is typed.
7. The web page only runs Feel's own scripts and only connects to itself and Supabase.

## Data

- `account.failures.v1` (device only): times of recent wrong passwords.

## Open questions

None.
