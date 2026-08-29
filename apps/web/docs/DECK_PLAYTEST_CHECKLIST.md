# Steam Deck / couch playtest checklist

## Automation preflight (before Deck session)

Run on a laptop; paste build id into the footer when green.

```bash
pnpm gate1:smoke
node scripts/steam-readiness.mjs
# optional soak:
# pnpm soak:gate1 3
```

Expect:

- gate1 smoke exit 0 (currently ~1642 files / ~2101 tests — floors rise)
- readiness: `foundry tip coverage (see readiness OK)` (or current mission count) in OK
- readiness: `lab coaches locale-complete (living spine locked; 40+ path coaches)` (or current coach count) in OK
- readiness: `stranger-quality contracts` + packs:
  - living-spine MIT softlock pack **7/7**
  - cert spine MIT pack **3/3**
  - post-cert MIT pack **6/6**
    (coach coverage, empty freepass, CODE body, fail coaches, path/practice quiz glue bar, AI proposal safety, welcome Predict, optional Demand Dial)
- readiness: AppID blockers remain until partner AppID is set (honest)
- optional: `node scripts/deck-preflight-stamp.mjs` → paste stamp into sign-off footer

Human Deck rows below still required for any 90%+ claim.

## Software-backed map (gate1 / stranger contracts)

These behaviors are **implemented and contract-tested**. Keep the human `[ ]` rows above for Deck _feel_, but do not treat missing product code as the gap:

| Deck theme                           | Evidence (repo)                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| Offline badge + local progress       | `data-offline` / `data-offline-studio` + `focusOfflineBackup`                        |
| Mute clear chime                     | `muteSimSound` → `playClearFanfare({ muted })`                                       |
| UI scale 130/150 arm-length          | `uiScale.ts` → `html[data-ui-scale]`                                                 |
| Reduce motion master                 | `reduceMotion.ts` → `html[data-reduce-motion]`                                       |
| Track BUILD/RUN/EXPLAIN              | `data-mission-track`, home `data-home-still-required-track`                          |
| Fail toast + vectors + Why           | `askWhyOnFail`, `data-fail-vector`, causal drivers                                   |
| Still-required chips open lab        | Home `data-home-still-required-chip` / Studio `data-stage-required-id` + `forceSeed` |
| Gate arm toast                       | `toast.gateArmed` + `toast.gateFallback` (Gates tray)                                |
| Seq D/Q/CLK labels on                | `missionWantsSeqLabels` → `showValues` + `html[data-seq-labels]`                     |
| Edge step samples D→Q                | `data-seq-edge-step` + `status.edgeStepTip` / rise-fall status                       |
| X vs Z stats split                   | `data-sim-stat-x` / `data-sim-stat-z` + `why.xzSplitTip`                             |
| Magnet / pin values Living Device    | `status.magnetOn`/`Off`, `status.pinValuesHidden`, `status.snapPin`                  |
| Adder pin values on                  | `missionWantsPinValues` → `html[data-pin-values]` + half/full-add coach              |
| Mux select control                   | `muxCoach` Y=S?B:A + pin values on `sf.mux21`                                        |
| K-map SOP Living Device              | `kmapCoach` Gray groups → SOP must match Y lamps                                     |
| SR illegal + JK edge                 | `srCoach` S=R=1 → X; JK edge-samples Q on Living Device                              |
| Counter wrap + NAND De Morgan        | `counterCoach` mod 2^n; `nandCoach` Y lamp = De Morgan                               |
| Edge Mealy + setup/hold window       | `edgeCoach` Y=A∧¬Q; `setupHoldCoach` t_su/t_h on Living Device Q                     |
| Gray adjacency + FSM state           | `grayCoach` 1-bit; `fsmCoach` state memory on Living Device                          |
| Ripple vs CLA GP                     | `rippleCoach` serial carry; `claCoach` g/p parallel depth on Living Device           |
| Priority encode + majority PLA       | `priEncCoach` A>B·V; `majorityCoach` AB+AC+BC = Living Device Y                      |
| Mutex one-hot + tcd/tpd + shift wire | `mutexCoach` SAFE; `delayCoach` contamination; `shiftCoach` wiring                   |
| ALU OP lanes + Next-PC TAKEN         | `aluCoach` mux lanes; `branchPcCoach` NEXT=TGT                                       | PC+4 on Living Device |
| CMOS restoring + WE mem bit          | `cmosCoach` pull-up/down; `membitCoach` load/hold on Living Device Q                 |
| Ring token + VALID/READY + regfile   | `ringCoach` one-hot; `handshakeCoach` fire/stall; `regfileCoach` SEL mux             |
| CPI hazards + single-cycle datapath  | `cpiCoach` stalls; `datapathCoach` add/lw/sw/beq on Living Device                    |
| ROM LUT + RV decode/PC + twos bits   | `romCoach` wired truth; `rvCoach` NEXT; `bitsCoach` twos complement                  |
| DM cache hit/miss + voltage levels   | `cacheCoach` tag/AMAT; `voltageCoach` VIL/VIH contract on Living Device              |
| All lab coaches Living Device        | Every `*Coach.ts` names Living Device / Dispositivo Vivo                             |
| Lab coach Living Device face         | `LabCoachDock` `faceLiving` suffix                                                   |
| Deck mode global                     | `html[data-deck-mode]` via `applyDeckMode`                                           |
| Demand max → Make Chip               | `data-demand-max-tip`                                                                |
| Make Chip / stamp → wire             | `shouldOfferFold`, `status.stampDone` + `setTool("wire")`                            |
| RV assemble honesty                  | spine labels + Core lab Sum 1..3 (not a finished core)                               |
| Stage unlock titles                  | `data-stage-toast-unlocks`                                                           |
| Pause → Support FAQ                  | `data-pause-support` → Settings support details                                      |
| Home Support above reset             | `data-home-support` before `data-reset-progress`                                     |
| Controller tip once                  | `circuit-studio.padTip` + `data-controller-tip-once`                                 |
| Local backup export/import           | `data-backup-export` / `data-backup-import`                                          |
| Board Foundry                        | Optional endgame only — `docs/BOARD_FOUNDRY_ENDGAME.md`                              |

**Still human-only for 90%+:** Deck 2h soak, stranger panel N≥10, Steam AppID, mac/Windows signing.

Software-complete support/store items are checked in `apps/desktop/steam/SHIP_CHECKLIST.md`; AppID, signing, Deck 2h soak, and stranger N≥10 remain human/partner.

Use before any Steam build claim. Target: no progress loss, readable UI, honest RV wording, factory loop feel (Living Device → demand → Make Chip → stamp).

## Cold start

- [ ] Launch cold → Home loads without crash
- [ ] Create project → studio canvas appears
- [ ] Reload studio URL / re-open project → mission + completed cert still present
- [ ] Toggle offline (airplane) → offline badge; edit still works; reload keeps local progress

## Spine UX

> **Code-backed (still Deck-verify):** still-required, related locks, stage toast unlocks, track badges, fail vectors, deck comfort, pad tip-once, seed missions, and RV honesty are guarded in `gate1:smoke`. Human checks confirm feel on hardware.

- [ ] After cert, Stage 1 shows lab path + still-required chips
- [ ] Click still-required opens that mission
- [ ] Completing a stage required set shows stage toast with unlock titles
- [ ] Locked related chips do not navigate; show lock reason

## Deck controls

- [ ] UI scale 130% / 150% readable at arm length
- [ ] Deck layout mode: bottom chrome thumb-safe
- [ ] Pause (Esc) → Resume / Settings / Quit confirm
- [ ] Mute clear chime
- [ ] Reduce motion master stops large transitions
- [ ] Controller tip appears once on first pad connect

## RV honesty

- [ ] `Assemble RV datapath` asks for spine wires + Core lab (not “you designed a core”)
- [ ] Track badge shows BUILD vs RUN vs EXPLAIN
- [ ] Explain blueprint available after assemble on stage lab path

## Backup

- [ ] Settings → Download local backup produces JSON (missions/campaign/achievements/playtime/prefs)
- [ ] Settings → Restore local backup reloads progress on another profile
- [ ] Cloud disclaimer visible (no silent cloud save)

## Fail bar

- [ ] Fail toast coach + failing vector chips
- [ ] No uncaught exception overlay on seed missions: alu-or, counter4, alu-w4, rv32i-build

## First 30 minutes (stranger path)

Automated coverage:

- [x] `firstThirty.test.ts` — blink/and/or openers + no lab-path leak
- [x] Cold blink clearable (browser)
- [x] `persistenceSmoke.test.ts` — mission/achievements/project local reload
- [x] Offline badge (`data-offline`) in App shell
- [x] Pre-cert spine copy: finish Gate-1 before lab stages
- [x] First light seeds **LED** for Living Device (`firstLightLedLivingContract`, spine lamp contracts)
- [x] Demand Dial defaults to lamp tier + calm post-clear nudge (`makeChipLanguageContract`)
- [x] Make Chip → auto-arm stamp + inventory chrome (`makeChipStampContract`)
- [x] Welcome + store + FAQ factory pitch (`welcomeFactoryPitchContract`, `storeFactoryPitchContract`)

### Human Deck — factory loop feel (still required for 90%+)

- [ ] Living Device visible on first light; LED glow readable at arm length
- [ ] Run (R) / auto-sim after wire lights Living Device fabric
- [ ] Demand Dial / empty sockets understandable without facilitator
- [ ] Demand Dial shows tier labels (Lamp → Computer) and max-demand tip points at Make Chip
- [ ] Make Chip CTA discoverable after a multi-part clear (or inventory after seal)
- [ ] Stamp arm highlight / board place works with pad or mouse
- [ ] After stamp burst completes, Wire tool arms and lamps can light on Living Device
- [ ] Double-click / Open chip guts enters black-box; Up returns to parent fabric
- [ ] Inside-chip empty board copy differs from root New board
- [ ] Factory loop did not cause a critical softlock

Human Deck still required for thumbs/scale/pause.

## Automated

- [x] `gate1:smoke` — full lab spine + Steam review-killer + tip contracts (500+ files)
- [x] Lab coaches locale-complete 38/38 (`coachLocaleCompleteContract` + steam-readiness)
- [x] Lab coach chips/status face i18n (`labCoachChipFaceContract`, `labCoachStatusFaceContract`)
- [x] Quiz prompt + foundry mastery i18n contracts green
- [x] FPGA/STA path depth (CLB/bitstream/PR/slack/XDC) in held-out bank
- [x] `pnpm soak:gate1` — repeat gate1 + spine + steam-readiness (repo — not a Deck substitute)
- [x] `pnpm gate1:smoke` — cert + full spine geometry/blueprints
- [x] `pnpm steam:readiness` — AppID/map/bridge honesty (blockers until real AppID)
- [x] Cold blink clearable in browser smoke
- [x] Spine-complete toast honest (no false “Ring of three”)
- [x] Stuck helper + reseed path exists (`data-stuck-help`)
- [x] Still-required chips open missions (`data-stage-required-id` + tip)
- [x] Locked related chips show stage-gate reason (`data-related-lock-tip`)
- [x] Stage toast includes unlock titles (`stageClearEvent` + `data-stage-toast-tip`)
- [x] Track badge BUILD/RUN/EXPLAIN (`missionTrackOf` + `data-mission-track`)
- [x] Explain handoff after assemble (`data-lab-hint-track` + nextLabPathStep)
- [x] Fail toast coach + vector chips (`data-fail-vector`)
- [x] Deck comfort settings tip (mute / reduce motion / deck / scale)
- [x] Controller tip once per profile (`circuit-studio.padTip`)
- [x] Offline badge + local-first share/backup tips
- [x] Deck seed missions seeded without free solves (alu-or, counter4, alu-w4, rv32i-build)
- [x] RV Core lab honesty tip (BUILD ≠ RUN ≠ invent CPU)
- [x] Canvas empty/tool/palette first-hour tips

Human Deck rows above remain required for thumbs, scale-at-arm, and 2h soak.

## Protocol

Full 90%+ gates: `apps/desktop/steam/SOAK_PROTOCOL.md`.
Stranger N≥10 form: `apps/desktop/steam/STRANGER_PANEL.md`.

## Sign-off (human / Deck — still required for Steam)

- Build id / date:
- Deck OS / Steam client:
- Tester:
- Result: pass / fail notes:

## Support FAQ discoverability (software shipped)

- [ ] Pause → Settings shows **Support** FAQ (collapsed — expand Show answers; softlock / Test structure / MIT honesty)
- [ ] Home shows Support FAQ (`data-home-support`, collapsed) **above** reset controls; `/#support` expands it
- [ ] pt-BR locale: Support section title reads **Suporte**
- [ ] Tester can self-rescue softlock using FAQ without facilitator voice

This is software-complete; still mark during Deck 2h so UX regressions are filed.

## Latest software preflight stamp (auto)

> Not a human Deck pass. Re-run `node scripts/deck-preflight-stamp.mjs` before a session.
> Human Deck rows above remain required for Steam 90%+ claims.

- Generated: 2101-07-22T14:19:28.235Z
- AppID: 0
- readyForPublicDepot: false
- readyForNinetyPlusClaim: false (automation never claims 90%+)
- foundry tip coverage (see readiness OK)
- lab coaches locale-complete (living spine locked; 40+ path coaches)
- stranger-quality contracts + livingSpineCoachCoverageContract + livingPathEmptyFreepassContract + livingSpineFailCoachContract + codeLabBodyFreepassContract 149/149
- STRANGER_PANEL template present
- achievements steamworks CSV 37 rows
- STORE_CAPSULE_CHECKLIST present
- SHIP_CHECKLIST present
- Blockers: achievements.map.json appid is 0 | Steam AppID is 0 — set Steamworks partner AppID before depot upload
- Warnings: mac identity: null — notarization/signing not configured

Human still required: Deck 2h checklist + STRANGER_PANEL.md (N≥10) + STORE_CAPSULE_CHECKLIST.md assets + SHIP_CHECKLIST.md.
Paste under DECK_PLAYTEST_CHECKLIST sign-off. Still required: human Deck 2h + stranger N≥10.
