# Steam AppID setup (required before public depot)

Public Steam shipping is **blocked** until a real Steamworks AppID is set. Do not invent one.

## Fast path

```bash
# after Steamworks partner app exists:
node scripts/set-steam-appid.mjs <AppID> --env
node scripts/steam-readiness.mjs --strict
pnpm pack:steam
```

`--env` writes `apps/web/.env.local` → `VITE_STEAM_APP_ID` (gitignored).  
`--clear` resets VDF/map back to `0` for honesty in dev forks.

## Manual checklist

1. Create/join the Steamworks partner app → copy **App ID**.
2. Write it into:
   - `apps/desktop/steam/app_build.vdf` → `"AppID" "<id>"`
   - `apps/desktop/steam/achievements.map.json` → `"appid": <id>`
   - Web/desktop env: `VITE_STEAM_APP_ID=<id>` (wishlist CTA on Home)
3. Confirm each `local_id` in `achievements.map.json` matches `steamBridge.ts` API names
   (`pnpm steam:readiness` checks parity).
4. Code-sign / notarize — see `SIGNING.md`:
   - macOS: `mac.identity` or `CSC_LINK` + Apple notary env
   - Windows: Authenticode via `CSC_LINK`
5. Run:
   ```bash
   node scripts/steam-readiness.mjs --strict
   pnpm pack:steam
   pnpm soak:gate1
   ```
6. Human **Deck 2h + ≥10 stranger first-30** per `SOAK_PROTOCOL.md` before any 90%+ review claim.

## Honesty

Never invent an AppID.

- `steamStore` refuses AppID `0` so Home never deep-links a fake store page.
- `readyForNinetyPlusClaim` stays **false** in automation even when depot gates clear.
- Do not commit a real AppID to public forks unless the partner app is yours to publish.

After AppID: see `SHIP_CHECKLIST.md`.

## After AppID lands

```bash
pnpm steam:appid -- <AppID>
pnpm steam:ship-check
```

`readyForNinetyPlusClaim` stays **false** until Deck 2h + stranger N≥10 are filed. Do not claim 90%+ from AppID alone.
