# 031 — New look and Today wheel

**Status:** In progress
**Module:** today
**Branch:** `spec/031-new-look`

Approved by Cyrine on 16-12-2026 ("let's build the app"), after she reviewed and validated the
Today screen of the design prototype ("Feel — app prototype", Today artboard). The prototype
is the reference for anything this spec does not spell out.

## Why

The app looked nothing like the prototype. Today showed one card and nothing else; Cyrine wants
one calm part at a time, with colour and motion telling her where she is.

## What it does

- **Colours:** the wine palette from the prototype, dark and light (follows the phone).
- **Bottom bar:** Today, Food, Body, Mind, Home, Money. Sections not built yet say honestly what
  is coming. **Me** (settings) opens from the round button at the top left of every tab screen,
  and has a "‹ Today" button back.
- **Computer:** from 900 px wide, the bottom bar becomes a sidebar and Today shows its parts
  side by side.
- **Signed out** (accounts on): a welcome screen comes first, with the email step, the link and,
  as a fallback, the code from the email.
- **Motion:** buttons sink under the finger and spring back; "I'm up" pops and ripples.
- **Icon:** a pink heart on wine, for the favicon, the home screen and the app.
- **Today** is a set of parts, one per screen, swiped sideways. Above the bottom bar, a curved
  wheel shows the parts: the current one in the middle, big and coloured, its neighbours on
  each side. Tapping one goes to it; swiping turns the wheel with the finger.
- The **whole screen** takes the colour of the current part, with a soft light that moves.
- Parts for now: **Overview** (bubbles that open each part), **Hello** (greeting, the time,
  "I'm up", then the day's energy curve), **Money** (left to spend, opens Money).
- **Where Today opens:** on Hello until "I'm up" is tapped that day, then on Overview.

## Acceptance criteria

1. Given 3 parts and part 0 current, the wheel shows part 1 at +1 and part 2 at −1 (both sides),
   never at +2.
2. Given someone woke at 07:00, the energy curve says: most awake around 10:00, a dip around
   14:00, a second wind around 17:00, and bed around 23:00 (16 hours after waking).
3. Given "I'm up" was not tapped today, Today opens on Hello; once tapped (saved with today's
   date), it opens on Overview. A wake time saved yesterday does not count.
4. Greeting by hour: 05–11 "Good morning", 12–17 "Good afternoon", 18–22 "Good evening",
   otherwise "Hello".
5. A part's background is its colour mixed 30% into the page colour (e.g. `#590D22` into
   `#0E0809` gives `#250A11`).
6. With "Reduce motion" on, parts change without the wheel and light animating.

## Out of scope

- Real data for meds, food, cycle, gym and home (each comes with its own module spec). Until
  then their parts show the prototype's visuals empty, with a note saying what to set up.
- The first-launch questions (spec 003).
- Other palettes (spec 024).

## Screen

- Main action: on Hello, "I'm up"; elsewhere, open the part's full screen.
- Text on screen: "Good morning", "I'm up", "Up at 07:42", "Most awake around 10:00".
- Taps for the usual case: 1 ("I'm up").
- Undo: "Not yet" under the wake time clears it for today.

## Data

- `today.wake.v1`: `{ date: IsoDate, minutes: number }` (minutes after midnight), on the phone,
  synced with the account like other settings.
- `today.mood.v1`: `{ date: IsoDate, level: 0–4 }`, on the phone only: health data is never
  sent to the account (the store is created with `sync: false`).

## Update (16-12-2026, after Cyrine's review)

- Today has the prototype's 8 parts: Overview, Hello, Mood (with meds), Food, Cycle, Gym,
  Money, Home. A part without data still shows its rings or gauge, empty, and a "Set up ›"
  button to the screen where it will be set up.
- The computer uses the same pager and wheel as the phone, next to the sidebar.
- Sign-in uses an email and a password: sign in, create an account (confirmed by email), and
  "Forgot your password?" (a link to choose a new one). The emailed sign-in link is gone.
