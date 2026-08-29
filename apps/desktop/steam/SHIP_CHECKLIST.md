# Signal Foundry — ship checklist (honest)

One page. Automation cannot claim Steam 90%+.

## Software preflight (laptop)

```bash
pnpm steam:ship-check        # gate1 + spine + deck stamp + readiness
# or step-by-step:
pnpm gate1:smoke
pnpm spine:smoke             # curriculum spine geometry (fast)
pnpm deck:preflight          # stamp → .local/deck-preflight-stamp.md
pnpm steam:readiness --strict
```

Expect: gate1 green; readiness living/cert/post-cert packs green; readiness **blockers empty only after real AppID**; `readyForNinetyPlusClaim` stays **false**.

Ops narrative: [`README.md`](./README.md) in this folder.

## Partner / Steamworks

- [ ] Real AppID: `pnpm steam:appid -- <AppID>` (or `node scripts/set-steam-appid.mjs <AppID> --env`)
- [ ] Confirm VDF + `achievements.map.json` + `achievements.display.pt-BR.json` appid match
- [ ] Import achievements: `achievements.steamworks_import.csv`
- [ ] Build unpacked: `pnpm pack:steam`
- [ ] Code-sign / notarize: `SIGNING.md`
- [ ] SteamPipe upload (depot content = unpacked dir)

## Store + support (depot contents)

- [ ] Capsules + screenshots + trailer: `STORE_CAPSULE_CHECKLIST.md`
- [x] EN + pt-BR store text: `STORE_PAGE.md`, `STORE_PAGE.pt-BR.md` (honesty contracts; floors current; Early Access until humans)
- [x] Support FAQ markdown EN + pt-BR in depot: `SUPPORT_FAQ.md`, `SUPPORT_FAQ.pt-BR.md` (pt-BR trava/softlock + Início/Ajustes)
- [x] **In-app Support FAQ** ships in build (Home `data-home-support` + Settings `data-settings-support`)
- [x] Smoke: Home + Settings Support is **collapsed** by default; expand “Show answers” / “Mostrar respostas” — lists softlock / Test structure / exam / Deck / MIT (contracts)
- [x] Smoke: open `/#support` expands Home Support FAQ (contracts)
- [x] Support sits **above** Home reset and Settings softlock controls (contracts)
- [x] Store EN/pt-BR pitch Living Device / Demand Dial / Make Chip (`storeFactoryPitchContract`)
- [x] In-app Support FAQ includes factory item (Living Device / Make Chip)
- [x] Stranger panel first-30 checks Living Device + demand + Make Chip
- [x] Welcome chrome sells factory loop (`welcomeFactoryPitchContract`)

## Humans (required for 90%+ claims)

- [ ] Deck 2h: `../../web/docs/DECK_PLAYTEST_CHECKLIST.md` signed
- [ ] Stranger N≥10 first-30: `STRANGER_PANEL.md` / `.csv` — **0 critical softlocks**
- [x] Paste deck-preflight stamp into checklist footer (software only — re-run `pnpm deck:preflight` before human Deck session)
- [ ] Live Steam reviews monitored after launch (not a script gate)

## Never auto-green

| Claim          | Requires                                        |
| -------------- | ----------------------------------------------- |
| Public depot   | AppID>0 + signing                               |
| 90%+ positive  | Depot + Deck 2h + stranger panel + live reviews |
| “MIT official” | **Do not claim**                                |

`scripts/steam-readiness.mjs` keeps `readyForNinetyPlusClaim: false` forever in automation.

## Latest software preflight stamp

Regenerate: `node scripts/deck-preflight-stamp.mjs`.

Full software ship-check chain:
`node scripts/gate1-smoke.mjs && node scripts/curriculum-spine-smoke.mjs && node scripts/deck-preflight-stamp.mjs && node scripts/steam-readiness.mjs`

Current automation snapshot (not a human pass):

- Generated: 2026-07-22T14:19:28.235Z
- AppID: 0
- readyForPublicDepot: false
- readyForNinetyPlusClaim: false (automation never claims 90%+)
- foundry tip coverage 61/61
- lab coaches locale-complete 38/38
- stranger-quality contracts 149/149
- STRANGER_PANEL template present
- achievements steamworks CSV 37 rows
- STORE_CAPSULE_CHECKLIST present
- SHIP_CHECKLIST present
- Blockers: achievements.map.json appid is 0 | Steam AppID is 0 — set Steamworks partner AppID before depot upload
- Warnings: mac identity: null — notarization/signing not configured

Human still required: Deck 2h checklist + STRANGER_PANEL.md (N≥10) + STORE_CAPSULE_CHECKLIST.md assets + SHIP_CHECKLIST.md.
Paste under DECK_PLAYTEST_CHECKLIST sign-off. Still required: human Deck 2h + stranger N≥10.
