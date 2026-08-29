# Stranger first-30 panel (required for 90%+)

Automation cannot pass this gate. Use this form for **N ≥ 10** people who did **not** ship Signal Foundry.

## Protocol

- **Duration:** first **30 minutes** only
- **Coaching:** none beyond in-app UI (no talking them past softlocks)
- **Locale:** note EN vs pt-BR if they switch
- **Device:** desktop / Deck / laptop — write it down
- **Pass bar:** **0 critical softlocks** across the panel; file every note even on pass

Critical softlock = cannot proceed without external help (wiki, you, restart wipe).

## Session block (copy per tester)

```
Tester #__ / handle: _______________
Date: __________  Locale: EN / pt-BR  Device: _______________
Build id: ____________________

T+0–5  (Home → first mission)
- Knew what to click? Y/N
- Softlock? Y/N  notes:

T+5–15 (Predict → build → test + Living Device)
- Understood Predict-before-Test? Y/N
- Saw LED on Living Device? Y/N
- Fail toast helpful? Y/N
- Softlock? Y/N  notes:

T+15–30 (demand / Make Chip / progress)
- Noticed optional Demand Dial or empty sockets after clear? Y/N (OK if ignored — not FOMO)
- Tried Make Chip or saw chip inventory? Y/N (OK if N in first 30)
- After stamp, did Wire arm / could light Living Device lamps? Y/N (OK if no stamp yet)
- Found next mission? Y/N
- Used stuck helper? Y/N
- Found Support FAQ (Home or Settings — may be collapsed; expand “Show answers” / “Mostrar respostas”; deep link `/#support`)? Y/N
- Rage-quit risk? Y/N
- Softlock? Y/N  notes:

Audio / perf / readability issues:

One sentence: "I wish the app had told me ___":

Critical softlock this session? Y/N
```

## Rollup (facilitator)

|   # | Device | Locale | Critical softlock | Rage-quit risk | Notes file |
| --: | ------ | ------ | :---------------: | :------------: | ---------- |
|   1 |        |        |                   |                |            |
|   2 |        |        |                   |                |            |
|   3 |        |        |                   |                |            |
|   4 |        |        |                   |                |            |
|   5 |        |        |                   |                |            |
|   6 |        |        |                   |                |            |
|   7 |        |        |                   |                |            |
|   8 |        |        |                   |                |            |
|   9 |        |        |                   |                |            |
|  10 |        |        |                   |                |            |

**Ship decision:** pass only if N≥10 rows filled and critical softlocks = 0.

CSV alternative: `STRANGER_PANEL.csv` (same columns; includes `found_support_faq`).

## Facilitator note (software already shipped)

In-app **Support FAQ** lives on Home + Studio Settings (softlock, Test structure, exam, Deck, hierarchy/Make Chip, MIT honesty).  
If testers never find it, that is a UX fail — file under T+15–30 even when no softlock.

Product already teaches the MIT loop in-UI:

- **Predict first** → lock Y → **Test structure** (fail chips, not a mystery red X)
- Track chips **BUILD / RUN / EXPLAIN** (pt-BR: **MONTAR / RODAR / EXPLICAR**)
- Softlock escape + **Restore seed** / placa inicial without wiping project files
- Local-first backup; no silent cloud

Do **not** coach past those surfaces — if they fail, the software needs a fix, not a script.

## What this does _not_ replace

- Steam AppID + signing
- Deck 2h checklist (`apps/web/docs/DECK_PLAYTEST_CHECKLIST.md`)
- Live Steam rating (never auto-claimed)
