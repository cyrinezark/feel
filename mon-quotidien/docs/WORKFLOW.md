# Working with Claude Code, step by step

## 1. Write or pick a spec

- Pick the next row in [ROADMAP.md](ROADMAP.md).
- Copy `specs/TEMPLATE.md` to `specs/NNN-name.md` (or ask Claude: _"Draft spec 004 for the
  shopping list using the template"_).
- Read it, answer the **Open questions**, then set the status to **Approved**.

## 2. Ask Claude to build it

In a terminal, inside the `mon-quotidien` folder:

```bash
claude
```

Then, for example:

> Implement spec 001. Create the branch, follow the order in CLAUDE.md, and run `npm run check`.

Claude will: create `spec/001-left-to-spend`, write domain types, then one test per acceptance
criterion, then the code, then storage, then the screen.

## 3. Try it on the iPhone

```bash
npm start
```

Scan the QR code with the iPhone camera. Changes reload automatically while `npm start` runs.
If it won't connect, see "If the app does not open" in the [README](../README.md).

## 4. Finish

- `npm run check` passes.
- The spec status is **Done**; `CHANGELOG.md` and `ROADMAP.md` are updated.
- Commit, push, open a pull request; CI runs the same checks.

## Tips

- One spec per conversation keeps things focused. Start a new conversation with `/clear`.
- If something feels like too many taps or too many choices on screen, say so: that is a
  bug for this app, not a matter of taste.
