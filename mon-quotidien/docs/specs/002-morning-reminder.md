# 002 — Morning reminder

**Status:** Done
**Module:** reminders
**Branch:** `spec/002-morning-reminder`

## Why

Cyrine asked for this first: a notification every morning, at a time she sets, that opens
the day. It is the entry point of the daily routine (the "I'm up" step of the Today dashboard,
spec 003, comes next).

## What it does

A new **Me** tab (settings). Its first card is **Morning reminder**: a switch and, when it is
on, a time field (HH:MM, 24-hour). The phone then shows "Good morning" every day at that time.
Tapping the notification opens the app on Today.

## Acceptance criteria

1. Given a first launch, the reminder is off and nothing is scheduled.
2. When the switch is turned on, permission is asked, and one daily notification is scheduled
   at 07:30 (the default); the card says "Every day at 07:30".
3. Given it is on, when the time is changed to 6h45, the old notification is replaced by one at
   06:45. Typing accepts 7, 7:30, 07:30, 7h30, 7.30, 730; anything else goes back to the saved time.
4. When the switch is turned off, the notification is removed.
5. Given the phone blocks notifications, turning it on leaves it off and says where to allow them.
6. The choice is saved on the phone and rescheduled every time the app opens.

## Out of scope

- Snooze button and "I'm up" action inside the notification (spec 003).
- Other reminders (medication, laundry…): they will reuse the same scheduler and the Me tab.
- Smart time from the calendar (spec 005).

## Screen

- Main action: the switch.
- Text: "Good morning — Tap when you are up and your day plan will be ready."
- Taps for the usual case: 1 (switch), 2 if the time changes.
- Undo: turn the switch off.

## Data

`reminders.settings.v1` in the phone's key-value store: `{ morning: { enabled, time: { hour, minute } } }`.
Nothing leaves the phone. Local notifications only (no push server).

## Open questions

- [x] Default time? → 07:30, changeable.
