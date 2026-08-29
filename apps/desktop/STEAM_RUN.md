# Steam / desktop pack

## Local unpacked build

```bash
pnpm pack:desktop
# → apps/desktop/release/<platform-unpacked>/
```

## Steam depot

See [`steam/SETUP_APPID.md`](./steam/SETUP_APPID.md) before upload.

1. Run `pnpm pack:steam` (builds + prints depot notes).
2. Point SteamPipe content root at the unpacked directory.
3. Map `apps/web/src/lib/achievements.ts` ids in Steamworks.
4. Launch target: the packaged `Signal Foundry` binary.

## Dev shell

```bash
pnpm dev:desktop
```

Notarization / code-signing is **not** automated here — required before public Steam depot on macOS/Windows.

## Achievements map

See `steam/achievements.map.json` for local_id → Steamworks API names.
Crash dumps: `{userData}/crashes/crashes.jsonl` via `desktop:reportCrash`.

## Teaching spine (product)

Full Gate-1 → pipeline spine is clearable in web (`pnpm gate1:smoke` — 550+ files / 1200+ tests).
Steam 90%+ still blocked on AppID, signing/notarization, and stranger playtests — see `apps/web/docs/STEAM_MIT_QUALITY_BAR.md`.

## Regression soak (automated)

```bash
pnpm soak:gate1        # 3 rounds
pnpm soak:gate1 5      # N rounds
# → .local/soak/gate1-soak.jsonl
```

Human Deck/stranger 2h soak still required before 90%+ claims.
Stranger panel template: `steam/STRANGER_PANEL.md`.
