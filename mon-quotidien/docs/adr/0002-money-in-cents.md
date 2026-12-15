# ADR 0002 — Money as whole cents

**Status:** Accepted
**Date:** 15-12-2026

## Context

In JavaScript, `0.1 + 0.2 !== 0.3`. A budget app adding hundreds of amounts in euros would
drift by cents and show totals that do not match the bank.

## Decision

- Every amount is a `Cents` integer (`src/lib/money.ts`). Negative = money out.
- Conversion happens only at the edges:
  - input: `parseEuros` (accepts `12.50`, `1,084.96`, and French `12,50`, `1 084,96 €`
    because bank statements are often French);
  - bank APIs: `eurosToCents`;
  - display: `formatCents`, English style `€1,084.96`.

## Consequences

- Totals always match the bank to the cent.
- Any new code that touches amounts must use `Cents`; reviews should reject floats in euros.
