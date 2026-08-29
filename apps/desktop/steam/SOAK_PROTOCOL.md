# Steam 90%+ soak protocol

Automation can prove **no regressions**. Only humans can prove **Deck thumbs + stranger clarity**.

## Automated (CI / laptop)

```bash
pnpm gate1:smoke      # cert + spine + Steam review-killer contracts
pnpm soak:gate1      # repeat gate1 + spine under load
pnpm steam:readiness # AppID / map / docs honesty
```

Pass criteria: exit 0, `.local/steam-readiness.json` has empty `blockers` only after real AppID.

## Software packs (pre-human)

Confirm `node scripts/steam-readiness.mjs` OK lines include:

- living-spine MIT softlock pack 7/7
- cert spine MIT pack 3/3
- post-cert MIT pack 5/5
- stranger-quality contracts (current N/N)
- foundry tip coverage 69/69

These prove automation honesty only — **not** Deck thumbs or 90%+.

## Human Deck 2h (required)

Use `apps/web/docs/DECK_PLAYTEST_CHECKLIST.md` end-to-end on Steam Deck (or Deck-like couch setup):

| Block                         | Min time | Pass bar                           |
| ----------------------------- | -------: | ---------------------------------- |
| Cold start + offline          |      10m | no crash, progress survives reload |
| First-light stranger path     |      30m | zero softlocks, stuck helper works |
| Cert Gate-1 vertical          |      40m | 17/17 clearable without wiki       |
| Lab spine Stage 1–2           |      30m | mission dock + backup restore      |
| Pause / scale / mute / thumbs |      10m | readable at arm length             |

Sign the checklist footer (build id, Deck OS, tester, pass/fail notes).

## Human stranger panel (required for 90%+)

Template: [`STRANGER_PANEL.md`](./STRANGER_PANEL.md) + [`STRANGER_PANEL.csv`](./STRANGER_PANEL.csv).

- **N ≥ 10** people who have **not** shipped the product.
- Each: first **30 minutes** only, no coaching beyond in-app UI.
- Record: softlocks, rage-quits, “I don’t know what to click”, audio/perf issues.
- Ship gate: **0 critical softlocks**; file every note even if pass.

## What never auto-clears

`steam-readiness.mjs` keeps `readyForNinetyPlusClaim: false` forever in automation.
Flip a marketing claim only after:

1. AppID > 0 in VDF + map + env
2. Signing/notarization configured
3. Deck 2h checklist signed
4. ≥10 stranger first-30 notes filed with zero critical softlocks

## Support FAQ (in-app)

During soak, once per build confirm:

1. Home Support FAQ visible **above reset**, collapsed by default — expand **Show answers** / **Mostrar respostas** (or open `/#support`)
2. Studio Settings → Support is **above softlock**, collapsed — expand and confirm softlock + MIT honesty (+ crash/path/achievements)
3. Pause tip blurb mentions Support / Suporte
4. Keyboard: `?` (or Shift+/) opens Settings with Support expanded and scrolled into view; tab to summary, Enter/Space toggles; focus ring visible

## MIT loop (first-hour stranger path)

During the first-30 / first-light block, confirm without coaching:

1. **Predict first** is understandable before **Test structure** (fail chips, not a mystery red X)
2. Track chips show **BUILD / RUN / EXPLAIN** (pt-BR **MONTAR / RODAR / EXPLICAR**) on spine labs
3. Softlock escape / **Restore seed** recovers without wiping project files
4. Support FAQ answers softlock + Test structure without external wiki

File a bug if any step needs facilitator voice.

File a bug if any Support surface is missing — do not treat as optional chrome.
