# Steam 90%+ soak protocol

Canonical copy: [`apps/desktop/steam/SOAK_PROTOCOL.md`](../../desktop/steam/SOAK_PROTOCOL.md).

## Why this file exists

Web and curriculum work lives under `apps/web/`. Agents and web contributors should find soak rules without digging into desktop packaging.

## Automated preflight (laptop / CI)

```bash
pnpm gate1:smoke       # cert + lab spine + tip coverage + review-killer contracts
pnpm soak:gate1        # repeat gate1 under load
node scripts/steam-readiness.mjs   # AppID / map / pedagogy coverage honesty
```

## Human gates (never automated)

1. Steamworks **AppID > 0** in VDF + achievements map + `VITE_STEAM_APP_ID`
2. Code signing / notarization (`SETUP_APPID.md`, `SIGNING.md`)
3. **Deck 2h** using `DECK_PLAYTEST_CHECKLIST.md`
4. **≥10 stranger first-30** notes — zero critical softlocks

`steam-readiness.mjs` keeps `readyForNinetyPlusClaim: false` until humans clear those gates.

Stranger panel template: `apps/desktop/steam/STRANGER_PANEL.md`.
