# Signal Foundry — readiness claim (internal)

## Product goal

**MIT 6.1910–aligned readiness**, not a guaranteed MIT result and not MIT endorsement.

## Falsifiable target (not yet measured)

> Among learners who earned the Signal Foundry readiness certificate and used no outside instruction, X% scored at least Y% on unseen 6.1910-aligned examinations under proctored conditions.

Until that study runs, the product ships the **software** readiness spine below — not a published efficacy claim.

## In-repo product spine (automated)

| Surface                                     | Evidence                                                             |
| ------------------------------------------- | -------------------------------------------------------------------- |
| Gate 1 skill graph + six mastery dims       | `foundryCurriculum.ts`, `foundryCopy` i18n                           |
| 61 Signal Foundry missions + stuck tips     | `notTipCopy` / steam-readiness tip coverage                          |
| 38 lab coaches locale-complete (EN + pt-BR) | `coachLocaleCompleteContract`                                        |
| Predict → build → test hardline             | `effectivePredHardlineContract`                                      |
| Quiz / exam + delayed retrieval             | quiz banks + i18n contracts                                          |
| Scale ladder Device→Cluster                 | `scaleLadder` + `scaleCopy`                                          |
| Steam ship honesty                          | `apps/desktop/steam/SHIP_CHECKLIST.md`                               |
| Support FAQ (in-app)                        | Home + Settings **collapsed** (Show answers); depot `SUPPORT_FAQ.md` |

```bash
pnpm steam:ship-check   # gate1 + spine + deck stamp + readiness
```

## Teaching loop (product)

Desire → Predict → Build → Live observe (Living Device) → Test structure → Transfer (Blueprint) → Make Chip / stamp  
(`requirePrediction` before Test structure; fail vectors + stuck helper; Demand Dial is optional pressure)

## Internal certificate thresholds

See `READINESS` in `apps/web/src/lib/foundryCurriculum.ts`:

- Overall exam target 75%, domain floor 65% (study design)
- Product “Gate 1 ready” heuristic: ~70% skills ready, static + predict evidence, ≥4 capsules

## Steam (orthogonal to MIT study)

Software can be Steam-ready while AppID/signing/human soaks remain open:

- Blocked for public depot until real Steamworks AppID (`steam-readiness.mjs`)
- 90%+ review claims require Deck 2h + stranger N≥10 (`STRANGER_PANEL.md`) — **never** auto-claimed
- Details: `apps/web/docs/STEAM_MIT_QUALITY_BAR.md`

## Build order

1. **Phase A** — blueprint (this doc + skill graph) — done
2. **Phase B** — Quiz 1 + full Gate-1/lab spine — **done in-repo** (`pnpm gate1:smoke`)
3. **Phase C** — external proctored transfer study (not started)
4. **Steam humans** — AppID, signing, Deck/stranger soaks (not automatable)

## Disclaimer

Internal alignment with public 6.1910 topics and quiz _structure_.  
Not MIT credit, approval, or branding partnership.

| Board Foundry (optional PCB endgame) | `docs/BOARD_FOUNDRY_ENDGAME.md` — not a Steam gate |
