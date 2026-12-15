# Test Feel on your phone without your computer

Until Feel is in the App Store, the test version is a **web app** published on GitHub Pages:
<https://cyrinezark.github.io/feel/>. GitHub rebuilds it at every push to `main`
(`.github/workflows/pages.yml`), so no computer needs to stay on.

## One-time setup (Cyrine, 1 minute)

On GitHub: **cyrinezark/feel → Settings → Pages → Build and deployment → Source: GitHub Actions**.
Then **Actions → Publish test version → Run workflow** (or just push to `main`).

## Install it on a phone (you and your friends)

- **iPhone:** open the link in **Safari** → **Share → Add to Home Screen → Add** → open **Feel**
  from the home screen.
- **Android:** open the link in Chrome → menu ⋮ → **Install app**.

## What works, and what does not yet

| Works now                                   | Not yet                                                 |
| ------------------------------------------- | ------------------------------------------------------- |
| Every screen and calculation                | Accounts and sharing (spec 030, Supabase)               |
| Data saved on each phone, kept between uses | Morning notification, Apple Health, camera (TestFlight) |
| Light and dark, every setting               | Offline use before the first load                       |

Each phone keeps its own data in the browser until accounts arrive. Clearing Safari's website
data erases it.

## Check the build on your computer (optional)

```bash
npm run build:web
```
