# Steam depot stubs

Honest path from this folder to a public depot. **AppID 0 blocks upload.**  
90%+ review rate is a market outcome — never claimed by scripts.

## One-command software preflight

```bash
pnpm steam:ship-check
```

Runs `gate1:smoke` → `spine:smoke` → deck preflight stamp → `steam:readiness`.  
Depot gates stay **BLOCKED** until a real Steamworks AppID is set.

Manual one-pager: [`SHIP_CHECKLIST.md`](./SHIP_CHECKLIST.md)

## Depot steps

1. Build unpacked app: `pnpm pack:desktop` → `apps/desktop/release/`
2. Set real AppID (never invent one):
   ```bash
   pnpm steam:appid -- <SteamworksAppId>
   # or: node scripts/set-steam-appid.mjs <id>
   ```
3. Map achievements via `achievements.map.json` + import CSV in Steamworks
4. Sign / notarize desktop builds ([`SIGNING.md`](./SIGNING.md))
5. Upload with SteamPipe / `steamcmd +run_app_build` (`app_build.vdf`)
6. Crashes: desktop writes `userData/crashes/crashes.jsonl`; web keeps a local ring buffer

## Player support (must ship in depot)

| Surface | Location |
|---------|----------|
| Markdown FAQ (EN) | [`SUPPORT_FAQ.md`](./SUPPORT_FAQ.md) |
| Markdown FAQ (pt-BR) | [`SUPPORT_FAQ.pt-BR.md`](./SUPPORT_FAQ.pt-BR.md) |
| **In-app FAQ** | Home + Settings (`data-home-support` / `data-settings-support`), **collapsed** — expand Show answers |
| Store draft EN | [`STORE_PAGE.md`](./STORE_PAGE.md) |
| Store draft pt-BR | [`STORE_PAGE.pt-BR.md`](./STORE_PAGE.pt-BR.md) |
| Capsule art checklist | [`STORE_CAPSULE_CHECKLIST.md`](./STORE_CAPSULE_CHECKLIST.md) |

In-app FAQ covers softlock, Test structure, progress/backup, exam, Deck comfort, MIT honesty, and post-spine endgame.

## Humans before any 90%+ claim

- Stranger panel N≥10: [`STRANGER_PANEL.md`](./STRANGER_PANEL.md) / `.csv`
- Deck 2h soak: `apps/web/docs/DECK_PLAYTEST_CHECKLIST.md` + `pnpm deck:preflight` stamp
- Soak protocol: [`SOAK_PROTOCOL.md`](./SOAK_PROTOCOL.md)
- AppID setup: [`SETUP_APPID.md`](./SETUP_APPID.md)

`readyForNinetyPlusClaim` stays **false** until those are filed — scripts will not flip it.

## Achievements import

- `achievements.map.json` — local_id → steam_api (**appid must be real** before upload)
- `achievements.display.pt-BR.json` — PT titles/blurbs for Steamworks localization
- `achievements.steamworks_import.csv` — partner paste helper (EN + pt-BR columns)

## QA ladder

```bash
pnpm steam:ship-check          # full software preflight
pnpm steam:readiness           # soft report (AppID 0 → BLOCK)
pnpm steam:readiness:strict    # exit 2 if depot blockers (release only)
pnpm soak:gate1                # automated multi-round lab soak
```

Do **not** ship with `appid: 0`. Set Steamworks AppID, rebuild, re-run ship-check.
