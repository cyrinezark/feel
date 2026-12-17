# Later: when Feel becomes a real phone app

Set aside on 17-12-2026. All of this is already written in code and tested; it only needs an
installed app (not the website, not Expo Go) to work.

## To do

- [ ] **Build the app with EAS** (`eas.json` is ready).
  - [ ] Android: `npx eas-cli@latest build --profile preview --platform android` (free).
  - [ ] iPhone: Apple Developer account (99 USD a year), then
        `npx eas-cli@latest build --profile development --platform ios`.
- [ ] **Apple Health / Health Connect** (spec 034): connect in Me › Connected and check that
      last night's sleep, workouts and periods show up.
- [ ] **Smart watches** (spec 034): wear one for a night and check the sleep shows in Body.
- [ ] **Calendars** (spec 034): add an early event tomorrow and check the bedtime moves.
- [ ] **Bank on the phone**: check the bank link comes back to the app after signing in at the bank.
- [ ] **Morning reminder**: check the notification arrives on the phone.

## Not possible

- Phone usage data (Screen Time on iPhone): Apple only gives that to approved apps.
