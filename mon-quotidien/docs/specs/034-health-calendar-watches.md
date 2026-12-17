# 034 — Health app, watches and calendars

**Status:** Done in code; needs a phone build to use (see "How to get it on the phone")
**Module:** health (also sleep, gym, cycle)
**Replaces:** roadmap 005 (calendars), 013 (Health link), 023 (watches)

## Why

The feature study's first principle: Feel fills itself. Sleep, workouts and periods are
already on the phone; watches write them there. Reading them removes typing.

## What it does

- **Me › Connected:** connect the phone's health app (Apple Health on iPhone, Health Connect
  on Android) and the phone's calendars. Read only; nothing leaves the phone
  (`health.data.v1`, `calendar.v1`, `connections.v1` are never synced).
- **Watches:** Apple Watch, and the apps of Garmin, Withings, Oura, Fitbit, Samsung, Polar…
  write into the phone's health app, so connecting it covers them. No watch-brand account
  is needed.
- **Sleep:** last night (time asleep, bed → wake) and the week's average, in Body and on Today.
- **Gym:** a day with 15 minutes of workouts or more counts as trained, by itself.
- **Cycle:** periods logged on the watch or another app start a cycle in Feel too.
- **Calendars:** only when each of the next 8 days starts (never titles). An early first event
  tomorrow moves the wake-up and tonight's bedtime earlier (90 minutes to get ready).
- Read when the app opens or comes back: health every 2 hours at most, calendars every hour.
- On the web nothing can be read: Me says to open Feel on the phone.

## How to get it on the phone

These need a real app build (Expo Go cannot load them):

- **Android:** `npx eas-cli@latest build --profile preview --platform android` gives an APK to
  install. Free.
- **iPhone:** Apple Health needs the HealthKit capability, so an **Apple Developer account
  (99 USD a year)**, then `npx eas-cli@latest build --profile development --platform ios`
  and install through the link EAS gives.

## Acceptance criteria

1. Given the person allows Apple Health, the last 45 days are read and last night shows.
2. Given they say no, nothing is read and Me explains how to allow it.
3. Given 50 minutes of workouts on a day, Gym marks it as trained.
4. Given flow on 10-12 and 11-12, a period start on 10-12 reaches the cycle.
5. Given a 07:00 event tomorrow, wake is 05:30 and bed 21:30 with 8 h of sleep.
6. Nothing read from the phone is sent to the account.
