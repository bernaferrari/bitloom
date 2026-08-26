# Steam release gap list — human-gated items remaining

Status as of the 8.5 release-readiness push. Automation can verify everything
below is *wired*; none of it can be *cleared* without a human. Mirrors the
`humanGates` list in `scripts/steam-readiness.mjs` (never auto-cleared) and the
depot gates in `apps/web/docs/STEAM_MIT_QUALITY_BAR.md`.

## 1. Steam AppID — BLOCKED (placeholder 0)

- Verified current state: `apps/desktop/steam/app_build.vdf` has `"AppID" "0"`
  and `apps/desktop/steam/achievements.map.json` has `"appid": 0`.
- Needed: a Steamworks partner account (one-time fee), app creation, and the
  assigned AppID.
- Then run `pnpm steam:appid` (`scripts/set-steam-appid.mjs`) to write the VDF,
  achievements map, and `VITE_STEAM_APP_ID` together — parity is enforced by
  `pnpm steam:readiness`, which reports `BLOCK` until the AppID is non-zero.
  `pnpm steam:readiness:strict` (and `pnpm steam:ship-check`) exit 2 on it.
- Procedure: `apps/desktop/steam/SETUP_APPID.md`.

## 2. Code signing certificates — BLOCKED (none provisioned)

- Nothing is committed by design; identity comes from the environment:
  - macOS: `CSC_NAME` (keychain) or `CSC_LINK` + `CSC_KEY_PASSWORD`.
  - Windows Authenticode: `CSC_LINK` (+ `CSC_KEY_PASSWORD`) on the win build.
- Unsigned paths skip cleanly: `pack:dir`/`dist` set
  `CSC_IDENTITY_AUTO_DISCOVERY=false`; `dist:signed` is the explicit signed
  path (`apps/desktop/package.json`).
- **Notarization is not wired yet.** `apps/desktop/scripts/notarize.mjs` is a
  gated afterSign hook: clean-skips without `APPLE_ID` +
  `APPLE_APP_SPECIFIC_PASSWORD`; with credentials present it fails the build
  loudly until `@electron/notarize` is added as a direct dependency (today it
  exists only as a transitive dependency of electron-builder, unimportable
  from `apps/desktop` under pnpm isolation) and hardenedRuntime/entitlements
  for Electron JIT are configured. No Apple notary credentials exist yet.
- Windows: win targets are declared (`dir` + `nsis`) but no signed Windows
  build has ever been produced.
- Release gate: `pnpm desktop:manifest` → `pnpm desktop:release:verify:strict`
  fails while `signing.status` is `unsigned-local` (i.e. no `CSC_*` env).
- Procedure: `apps/desktop/steam/SIGNING.md`.

## 3. Steam Deck study — NOT FILED

- `apps/web/docs/DECK_PLAYTEST_CHECKLIST.md` exists as a template; no human
  2-hour Deck soak has been signed into it.
- `pnpm soak:gate1 2` is the automated regression soak — explicitly NOT a
  Deck substitute. `pnpm deck:preflight` (`scripts/deck-preflight-stamp.mjs`)
  stamps preflight only; the soak itself is human time on hardware.
- Protocol: `apps/desktop/steam/SOAK_PROTOCOL.md`.

## 4. Stranger panel — NOT RUN

- Templates exist (`apps/desktop/steam/STRANGER_PANEL.md` + `.csv`); zero
  sessions recorded.
- Gate: ≥10 strangers, first 30 minutes, zero softlock notes
  (`STEAM_MIT_QUALITY_BAR.md`).

## Also tracked (human, non-depot)

- Store capsule art / page / trailer production per
  `apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md` and `STORE_PAGE.md`
  (en + pt-BR drafts exist; art does not).
- The 90%+ rating claim stays closed until 3 and 4 are filed; automation keeps
  `readyForNinetyPlusClaim: false` even when depot blockers clear
  (`scripts/steam-readiness.mjs`).

## Quick re-check

```
pnpm steam:readiness            # non-strict report (CI runs this)
pnpm steam:readiness:strict     # exit 2 while any blocker remains
pnpm steam:ship-check           # depot ship gates bundle
```
