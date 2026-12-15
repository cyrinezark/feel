# My Day

A personal iPhone app for everyday life: a budget with connected bank accounts,
a shopping list, a to-do list, and meal and medication tracking.

Built with Expo (React Native) and TypeScript, developed one spec at a time with Claude Code.

## Getting started (Windows + iPhone)

Requirements: [Node.js 22 LTS or newer](https://nodejs.org), Git, and the **Expo Go** app on
the iPhone (App Store).

```bash
cd mon-quotidien
npm install
npm start
```

A QR code appears: scan it with the iPhone camera and the app opens in Expo Go.

`npm start` uses a **tunnel**: the phone reaches the PC through the internet, so it works on
any Wi-Fi (or on 4G) and is not blocked by the Windows firewall. The first load takes a bit
longer.

## If the app does not open

| What you see                                           | What to do                                                                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Expo Go spins forever, or "Could not connect"          | Make sure you used `npm start` (tunnel), not `npx expo start`.                                                            |
| "Port 8081 is being used by another process"           | An older `npm start` is still running in another terminal. Close that terminal (or press Ctrl+C in it), then start again. |
| "Project is incompatible with this version of Expo Go" | Update Expo Go from the App Store. This project uses Expo SDK 58.                                                         |
| "Tunnel connection has been closed" / ngrok error      | Press Ctrl+C and run `npm start` again. If it keeps failing, check the PC's internet connection.                          |
| Scanning the QR code does nothing                      | Open Expo Go itself and scan from there, or type the `exp://…` address shown in the terminal.                             |

### Faster: direct Wi-Fi mode (optional)

`npm run start:lan` connects the phone to the PC directly over Wi-Fi, which reloads faster.
It only works if the PC and the iPhone are on the same Wi-Fi **and** Windows lets them talk.
On this PC, the Wi-Fi is set as a _Public_ network and the firewall blocks Node.js on public
networks. If this is your home Wi-Fi, you can allow it once, in an **administrator** PowerShell:

```powershell
Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private
```

Then, the first time you run `npm run start:lan`, accept the Windows Firewall prompt for
Node.js on **private** networks. Don't do this on public Wi-Fi (cafés, stations).

## Checking the code

```bash
npm run check   # TypeScript + ESLint + Prettier + tests (the same as GitHub CI)
```

## Documentation

| File                                         | Contents                                   |
| -------------------------------------------- | ------------------------------------------ |
| [CLAUDE.md](CLAUDE.md)                       | Project rules, read by Claude Code         |
| [docs/ROADMAP.md](docs/ROADMAP.md)           | The specs, in order, and their status      |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the code is organised                  |
| [docs/specs/](docs/specs/)                   | One spec per feature                       |
| [docs/adr/](docs/adr/)                       | Technical decisions and why they were made |
| [docs/WORKFLOW.md](docs/WORKFLOW.md)         | How to work with Claude Code, step by step |
| [CHANGELOG.md](CHANGELOG.md)                 | What changed, version by version           |

## Installing the app "for real" on the iPhone

During development, Expo Go is enough. Later, when some features need native code
(advanced notifications, Face ID…), you will need a "development build" via EAS
(built in the cloud, no Mac needed) and an Apple Developer account ($99/year).
See `docs/adr/0001-stack-expo.md`.
