# Outside data: what we can connect, and what it costs

Research notes, 15-12-2026. Check again before writing the spec for each one.

## Calendars (spec 005): Apple and Google with one integration

`expo-calendar` reads every calendar the iPhone knows: iCloud **and** Google, Outlook… once the
account is added in iOS Settings → Calendar → Accounts. So no Google sign-in in the app is needed.
Read-only access is enough (work hours, "after work" suggestions). Works in Expo Go.

## Apple Health / Health Connect (spec 013)

- iPhone: HealthKit (sleep, steps, workouts, heart rate, cycle tracking, weight). Needs a
  **development build** (not Expo Go) and the HealthKit capability, which needs a **paid Apple
  Developer account** (99 USD / year). Android: Health Connect.
- Watches (Apple Watch, and most others through their own apps) write to Apple Health, so
  reading Apple Health covers most of them (spec 023).

## Bank accounts (spec 016): no more statements to type

- **Enable Banking** (already chosen, see .env.example): EU open banking (PSD2) API, covers French
  banks and Revolut. The user logs in at their bank; we get balances and transactions for 90 to
  180 days, then consent must be renewed. Needs a small server that holds the private key
  (never in the app).
- **Apple Pay / Wallet**: Apple Pay itself does not expose transactions. Apple's FinanceKit only
  covers Apple's own cards/accounts and is not available for French accounts today, so it does
  not help here.

## Receipt scan (spec 010)

Photo → text on the phone (no upload): Apple's on-device text recognition through a native
module (development build), then our own parser for French receipts (shop, date, lines, total).

## Accounts, several users, sharing (specs 019–020)

Health, cycle, emotions and medication are **special-category data** under GDPR. Before other
people use the app:

- explicit consent per module, data export and deletion (already in the prototype's Me tab);
- hosting in the EU, encryption in transit and at rest; ideally end-to-end encryption for
  shared health data, so the server cannot read it;
- check whether French health-data hosting certification (HDS) applies to us;
- a privacy policy, and App Store health-data rules (no health data for advertising).

## Emotions, cycle and addiction: safety rules for advice

- The app gives general well-being suggestions, never a diagnosis.
- Patterns that may need care (e.g. cycles under 21 or over 35 days, bleeding between periods,
  repeated severe pain, crisis entries several days in a row) show a calm "worth talking to a
  doctor" card, not an alarm.
- A crisis entry always shows help lines first: in France **3114** (suicide prevention, 24/7, free)
  and **112** for emergencies.
- DBT skills (TIPP, STOP, opposite action, wise mind…) are offered as tools to try, written with
  professional sources, and the wording is reviewed before release.
