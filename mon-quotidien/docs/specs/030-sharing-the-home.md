# 030 — Sharing the home with up to 2 people

**Status:** Done in code; needs the migration `20261217120000_shared_home.sql` run in Supabase
**Module:** account (with food and home)

## Why

Groceries and chores are done together by people who live together. Keeping one list each
means double buys and "I thought you did it". Feel stays about the person: only these lists
are shared, nothing about health, mood or money.

## What it does

- **Me › Sharing the home:** "Invite someone" makes an 8-character code (no look-alikes such
  as 0/O or 1/I), valid once for 48 hours. The other person, signed in to Feel, types it and
  joins. The person and up to 2 others: 3 at most.
- Shared: the grocery list and pantry (`food.pantry.v1`) and the chores (`home.v1`).
  Everything else still goes to each person's own account.
- A change shows up on the others' phones at once (Supabase Realtime), with the most recent
  change winning, as in the own account.
- Joining takes the home's lists (the person joins them, they don't overwrite them). Lists the
  home does not have yet are brought in.
- "Stop sharing" (asked twice): the lists stay on the phone as they are and go back to the own
  account. The last person to leave, or to delete their account, deletes the home and its data.

## Security

- Row-level security: a person only sees the home they belong to, and only its 2 keys.
- Invite codes cannot be read by anyone; only the server functions use them.
- Codes are random (`gen_random_bytes`), single use, and expire after 48 hours.

## Later (not in this spec)

- Friends who don't live with the person, who see only what is ticked (for example a note
  after a strong moment in Mind). Needs its own spec: what is shown, and when.

## Acceptance criteria

1. Given someone invites, a code shows and works once, for 48 hours.
2. Given a valid code, the person joins and gets the home's grocery list.
3. Given a home of 3, a new code or join is refused with "This home already has 3 people."
4. Given sharing, mood, money and health values never go to the shared table.
5. Given "Stop sharing", the lists stay on the phone and the others keep theirs.
