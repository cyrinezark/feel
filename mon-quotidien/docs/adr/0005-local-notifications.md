# 0005 — Reminders are local notifications

**Status:** Accepted (15-12-2026)

## Context

The app needs daily reminders (morning, later medication and chores). There is no server yet.

## Decision

Use `expo-notifications` **local** scheduled notifications (daily triggers), one fixed
identifier per reminder. The saved settings are the source of truth: on every app start and
every change, the schedule is cancelled and re-created from them (`applyMorningReminder`).

## Consequences

- Works offline, no server, no push token, nothing leaves the phone.
- Works in Expo Go on iPhone; the web preview cannot send notifications (the screen says so).
- Smart reminders that depend on data the phone does not have (e.g. a partner's events) will
  need push notifications and the backend (spec 015).
