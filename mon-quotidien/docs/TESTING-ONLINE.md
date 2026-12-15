# Test Feel on your phone without your computer

Until Feel is in the App Store, the test version is a **web app**: a link that opens Feel in
Safari, and that you add to the home screen so it opens full screen like an app. It is rebuilt
online at every push, so your computer does not need to be on.

## One-time setup (Cyrine, ~10 minutes)

1. Create a free account on <https://www.netlify.com> and choose **Sign up with GitHub**.
2. **Add new site → Import an existing project → GitHub →** pick `cyrinezark/feel`.
3. Netlify reads `netlify.toml` at the root of the repo: base `mon-quotidien`, build
   `npx expo export -p web`, publish `dist`. Leave those as they are.
4. **Branch to deploy:** `main` (the stable version). Every push to `main` updates the site in
   about 2 minutes. Pull requests get their own preview link.
5. **Site configuration → Change site name** → e.g. `feel-test` → the link becomes
   `https://feel-test.netlify.app`.

## Install it on an iPhone (you and your friends)

1. Open the link in **Safari**.
2. Tap **Share → Add to Home Screen → Add**.
3. Open **Feel** from the home screen.

On Android: open the link in Chrome → menu ⋮ → **Install app**.

## What works in the test version, and what does not yet

| Works now                                    | Not yet (needs the App Store version, ADR 0006)                           |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Every screen and calculation                 | Morning notification (iPhone web apps can't schedule local notifications) |
| Data saved on the phone, kept between visits | Apple Health, Apple Watch                                                 |
| Light and dark, every setting                | Receipt scan with the camera, offline use                                 |

**Data stays on each phone** until accounts arrive (spec 030). Your friends each have their own
data; nothing is shared or sent anywhere. Accounts, sharing chores and grocery lists with
someone need the backend described in ADR 0006.

## Check a build on your computer first (optional)

```bash
npm run build:web     # makes the dist/ folder exactly as Netlify will
```
