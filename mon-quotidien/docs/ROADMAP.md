# Roadmap

One spec at a time, in this order. Statuses: **Idea** → **Draft** → **Approved** → **In progress** → **Done**.
Only an **Approved** spec gets coded (see `CLAUDE.md`). "Idea" rows have no spec file yet:
copy `specs/TEMPLATE.md` to start one. Order agreed with Cyrine on 15-12-2026; it can change.

| #    | Spec                                                                                                          | Module     | Status      |
| ---- | ------------------------------------------------------------------------------------------------------------- | ---------- | ----------- |
| 000  | [Project foundation](specs/000-foundation.md)                                                                 | —          | Done        |
| 001  | [Left to spend](specs/001-left-to-spend.md)                                                                   | budget     | Done        |
| 002  | [Morning reminder](specs/002-morning-reminder.md)                                                             | reminders  | Done        |
| 003  | [Onboarding: first-launch questions](specs/003-onboarding.md) (name, gender, cycle, habits, meds, parts)      | onboarding | Done        |
| 003b | Today dashboard: one screen, no scroll, every tile opens its details; "I'm up" wake time                      | today      | Idea        |
| 004  | Sleep plan from wake time + work hours (bedtime, wind-down), built in spec 033                                | sleep      | Done        |
| 005  | Calendars: read Apple and Google calendars on the phone (built in spec 034)                                   | calendar   | Done        |
| 006  | Medication: list, schedule, "taken" check on Today, gentle reminders                                          | meds       | In progress |
| 007  | Emotions: log anxiety, crises, crying, conflicts; emotion cards; DBT skills; crisis help                      | emotions   | Done        |
| 008  | [Cycle](specs/008-cycle.md): whole-cycle view, length learned, daily symptoms                                 | cycle      | Done        |
| 009  | Food: daily macros on Today, "what to eat next", pantry → grocery lists, several lists                        | food       | Done        |
| 010  | Receipt scan: photo of the receipt fills the grocery spend and pantry                                         | food       | Idea        |
| 011  | [Gym](specs/011-gym.md): gym days, week, sessions with exercises and weights                                  | gym        | Done        |
| 012  | Sleep dashboard: week and month notes, "what led to my best nights"                                           | sleep      | Idea        |
| 013  | Health app link: Apple Health / Health Connect (built in spec 034)                                            | health     | Done        |
| 014  | Advice engine: suggestions that take sleep, cycle, emotions and calendar into account                         | insights   | Idea        |
| 015  | Money goals: one savings goal, merged into Money (spec 033)                                                   | budget     | Done        |
| 016  | Bank connection (Enable Banking) instead of typing statements                                                 | budget     | Done        |
| 017  | Home: chores that repeat every N days (laundry, tidying), with gentle reminders                               | home       | Done        |
| 018  | ~~Goals: weight and routine goals~~ (cut after the feature study)                                             | goals      | Cut         |
| 019  | Accounts: sign-in, several users, encrypted sync                                                              | accounts   | Idea        |
| 020  | Sharing: share a profile with chosen people, restricted to chosen information                                 | accounts   | Idea        |
| 021  | Profiles for the emotions part: ADHD, autism, BPD… adapted wording and tools                                  | emotions   | Idea        |
| 023  | Watches, through the phone's health app (built in spec 034)                                                   | health     | Done        |
| 024  | Appearance: wine, sky, green or violet, each in dark and light (dark by default)                              | settings   | Idea        |
| 025  | People dashboards: see what a partner or friend chose to share with you                                       | accounts   | Idea        |
| 026  | Shared home: chores split with a partner, turns and reminders for both                                        | home       | Idea        |
| 027  | Computer version: wide layout of the same app in the browser                                                  | —          | Idea        |
| 028  | Fidgets: merged into Mind (breathing, bubble wrap)                                                            | mind       | Done        |
| 029  | [Online test version](TESTING-ONLINE.md): web app on GitHub Pages, installable on the home screen             | —          | In progress |
| 030  | Accounts (Supabase, EU): sign-in, sharing lists and chores with up to 2 people                                | accounts   | In progress |
| 031  | [New look and Today wheel](specs/031-new-look-and-today.md): prototype colours, parts, curved wheel           | today      | In progress |
| 032  | [Sign-in design and security](specs/032-sign-in-security.md): strong passwords, cool-down, account management | account    | Done        |
| 033  | [Feel v2 from the feature study](specs/033-feel-v2-study.md): light/detailed parts, sleep plan, no guilt      | all        | Done        |
| 034  | [Health app, watches and calendars](specs/034-health-calendar-watches.md): read only, needs a phone build     | health     | Done        |

Why this order: 003–008 work with data typed on the phone only, so they can be built and used
now. 013, 016 and 019–020 need outside services, accounts or a paid Apple developer account
(see [research/integrations.md](research/integrations.md)), so they come once the core is solid.

Every module can be turned on or off in **Me** (settings); everything is off until turned on.
