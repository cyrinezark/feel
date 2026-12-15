# ADR 0001 — Expo + TypeScript for an iPhone app built on Windows

**Status:** Accepted
**Date:** 15-12-2026

## Context

The app targets an iPhone, but development happens on a Windows PC with no Mac.
It needs to be quick to iterate on and safe to change with an AI assistant.

## Decision

- **Expo (React Native) SDK 58** with **Expo Router** and **strict TypeScript**.
- During development: run in **Expo Go** on the iPhone via the QR code from `npm start`.
- Later, when native modules outside Expo Go are needed (advanced notifications, Face ID…):
  a **development build with EAS** (built in the cloud, no Mac) and an Apple Developer
  account ($99/year).
- `ios/` and `android/` folders are never written by hand (Continuous Native Generation):
  native settings go in `app.json` and config plugins.

## Consequences

- No Xcode needed; the whole loop works from Windows.
- Only libraries available in Expo Go can be used until the move to a development build.
- Dependencies are installed with `npx expo install` to stay compatible with the SDK.
