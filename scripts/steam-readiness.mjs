#!/usr/bin/env node
/**
 * Steam ship readiness — honest blockers for 90%+ claims.
 * Exit 0 always for local dev report; exit 2 if --strict and blockers remain.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strict = process.argv.includes("--strict");
const blockers = [];
const warnings = [];
const ok = [];
const next = [];

function read(p) {
  return readFileSync(join(root, p), "utf8");
}
function exists(p) {
  return existsSync(join(root, p));
}

// AppID
let appId = 0;
let mapCount = 0;
try {
  const vdf = read("apps/desktop/steam/app_build.vdf");
  const m = vdf.match(/"AppID"\s+"(\d+)"/);
  if (m) appId = Number(m[1]);
} catch {
  blockers.push("missing apps/desktop/steam/app_build.vdf");
}
try {
  const map = JSON.parse(read("apps/desktop/steam/achievements.map.json"));
  if (!map.appid || map.appid === 0) blockers.push("achievements.map.json appid is 0");
  else ok.push(`achievements map appid ${map.appid}`);
  if (!Array.isArray(map.achievements) || map.achievements.length < 5) {
    blockers.push("achievements map too thin");
  } else {
    mapCount = map.achievements.length;
    ok.push(`${map.achievements.length} achievement mappings`);

    // pt-BR Steamworks display pack (optional upload strings)
    try {
      const dpt = JSON.parse(read("apps/desktop/steam/achievements.display.pt-BR.json"));
      const n = Array.isArray(dpt.achievements) ? dpt.achievements.length : 0;
      const mapped = Array.isArray(map.achievements) ? map.achievements.length : 0;
      if (n >= mapped && mapped > 0) {
        const untranslated = dpt.achievements.filter(
          (a) => a.display_en && a.display_pt_BR && a.display_en === a.display_pt_BR,
        ).length;
        ok.push(`achievements pt-BR display pack ${n}/${mapped}`);
        if (untranslated > mapped * 0.25) {
          warnings.push(`achievements pt-BR still EN-identical: ${untranslated}/${n}`);
        }
      } else {
        warnings.push(`achievements.display.pt-BR.json thin (${n} vs map ${mapped})`);
      }
    } catch (e) {
      warnings.push("achievements.display.pt-BR.json unreadable");
    }

    try {
      if (exists("apps/desktop/steam/achievements.steamworks_import.csv")) {
        const csv = read("apps/desktop/steam/achievements.steamworks_import.csv");
        const lines = csv.split(/\n/).filter((l) => l.trim());
        const mapped = Array.isArray(map.achievements) ? map.achievements.length : 0;
        if (lines.length >= mapped + 1) ok.push(`achievements steamworks CSV ${mapped} rows`);
        else warnings.push(`achievements CSV thin (${lines.length - 1} vs ${mapped})`);
      } else warnings.push("achievements.steamworks_import.csv missing");
    } catch (e) {
      warnings.push("achievements CSV check failed: " + e.message);
    }

    const apis = map.achievements.map((a) => a.steam_api).filter(Boolean);
    if (apis.length !== map.achievements.length) blockers.push("achievement missing steam_api");
    if (new Set(apis).size !== apis.length)
      blockers.push("duplicate steam_api in achievements map");
    const locals = map.achievements.map((a) => a.local_id).filter(Boolean);
    if (new Set(locals).size !== locals.length)
      blockers.push("duplicate local_id in achievements map");
  }
  if (appId > 0 && map.appid && Number(map.appid) !== appId) {
    blockers.push(`AppID mismatch: vdf=${appId} map=${map.appid}`);
  }
} catch (e) {
  blockers.push(`achievements.map.json unreadable: ${e.message}`);
}
if (!appId || appId === 0) {
  blockers.push("Steam AppID is 0 — set Steamworks partner AppID before depot upload");
  next.push("node scripts/set-steam-appid.mjs <SteamworksAppID> --env");
} else ok.push(`VDF AppID ${appId}`);

// Bridge parity with map
try {
  const bridge = read("apps/web/src/lib/steamBridge.ts");
  const map = JSON.parse(read("apps/desktop/steam/achievements.map.json"));
  const br = new Map([...bridge.matchAll(/(\w+):\s*"(ACH_[^"]+)"/g)].map((m) => [m[1], m[2]]));
  let miss = 0;
  let mism = 0;
  for (const a of map.achievements || []) {
    if (!br.has(a.local_id)) miss += 1;
    else if (br.get(a.local_id) !== a.steam_api) mism += 1;
  }
  if (miss) blockers.push(`steamBridge missing ${miss} map local_id(s)`);
  if (mism) blockers.push(`steamBridge API mismatch on ${mism} id(s)`);
  if (!miss && !mism) ok.push("steamBridge matches achievements.map.json");
} catch (e) {
  warnings.push(`bridge parity check skipped: ${e.message}`);
}

// Pack artifacts
const release = join(root, "apps/desktop/release");
if (!existsSync(release)) warnings.push("no apps/desktop/release — run pnpm pack:desktop");
else ok.push("desktop release/ present");

// Signing honesty
const yml = read("apps/desktop/electron-builder.yml");
if (/identity:\s*null/.test(yml)) {
  warnings.push("mac identity: null — notarization/signing not configured");
  next.push("set mac.identity / CSC_LINK (see SETUP_APPID.md) before public Mac/Win depot");
}
if (!/win:/.test(yml)) warnings.push("win target block missing");
else ok.push("win target block present");
if (exists("apps/desktop/steam/SIGNING.md")) ok.push("SIGNING.md present");
else warnings.push("missing apps/desktop/steam/SIGNING.md");

// Documented AppID path
if (exists("apps/desktop/steam/SETUP_APPID.md")) ok.push("SETUP_APPID.md present");
else blockers.push("missing apps/desktop/steam/SETUP_APPID.md");
if (exists("scripts/set-steam-appid.mjs")) ok.push("set-steam-appid.mjs present");
else warnings.push("missing scripts/set-steam-appid.mjs");
if (exists("apps/desktop/steam/ENV.example")) {
  const envEx = read("apps/desktop/steam/ENV.example");
  if (/VITE_STEAM_APP_ID=\d{3,}/.test(envEx))
    blockers.push("ENV.example hardcodes a real-looking AppID");
  else ok.push("ENV.example present (no fictional AppID)");
} else warnings.push("missing apps/desktop/steam/ENV.example");
if (
  exists("apps/web/docs/STEAM_MIT_QUALITY_BAR.md") ||
  exists("apps/web/docs/DECK_PLAYTEST_CHECKLIST.md")
) {
  ok.push("Deck/MIT quality docs present");
}

// Product gates documented
if (!exists("apps/web/docs/STEAM_MIT_QUALITY_BAR.md"))
  blockers.push("missing STEAM_MIT_QUALITY_BAR.md");
else ok.push("STEAM_MIT_QUALITY_BAR.md present");
if (!exists("apps/desktop/steam/STORE_PAGE.md")) warnings.push("missing STORE_PAGE.md");
else ok.push("STORE_PAGE.md present");
if (exists("apps/desktop/steam/STORE_PAGE.pt-BR.md")) ok.push("STORE_PAGE.pt-BR.md present");
else warnings.push("STORE_PAGE.pt-BR.md missing (BR store draft)");
if (exists("apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md"))
  ok.push("STORE_CAPSULE_CHECKLIST.md present");
else warnings.push("STORE_CAPSULE_CHECKLIST.md missing");
if (exists("apps/desktop/steam/SHIP_CHECKLIST.md")) ok.push("SHIP_CHECKLIST.md present");
else warnings.push("SHIP_CHECKLIST.md missing");
if (!exists("apps/desktop/steam/SUPPORT_FAQ.md")) warnings.push("missing SUPPORT_FAQ.md");
else ok.push("SUPPORT_FAQ.md present");
if (exists("apps/desktop/steam/SUPPORT_FAQ.pt-BR.md")) ok.push("SUPPORT_FAQ.pt-BR.md present");
else warnings.push("SUPPORT_FAQ.pt-BR.md missing");
if (!exists("apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"))
  warnings.push("missing DECK_PLAYTEST_CHECKLIST.md");
else ok.push("DECK_PLAYTEST_CHECKLIST.md present");
if (!exists("apps/desktop/steam/SOAK_PROTOCOL.md")) warnings.push("missing SOAK_PROTOCOL.md");
else ok.push("SOAK_PROTOCOL.md present");
if (
  exists("apps/desktop/steam/STRANGER_PANEL.md") &&
  exists("apps/desktop/steam/STRANGER_PANEL.csv")
)
  ok.push("STRANGER_PANEL template present");
else warnings.push("STRANGER_PANEL.md/.csv missing");

// steamStore never deep-links app 0
const store = read("apps/web/src/lib/steamStore.ts");
if (!/steamStoreReady/.test(store) || !/appId > 0/.test(store)) {
  blockers.push("steamStore must refuse AppID 0 deep-links");
} else ok.push("steamStore refuses AppID 0");

// Human gates (never auto-clear)
const humanGates = [
  "Steamworks partner AppID live in VDF + map + VITE_STEAM_APP_ID",
  "macOS notarization / Windows Authenticode configured",
  "Human Deck 2h soak signed in DECK_PLAYTEST_CHECKLIST.md",
  "≥10 stranger first-30-min playtests with zero softlock notes",
];
next.push("pnpm soak:gate1  # automated regression; not a Deck substitute");
next.push("file human soak results in apps/web/docs/DECK_PLAYTEST_CHECKLIST.md");

// Pedagogy / lab spine (in-repo quality — not a live Steam rating)
try {
  const tips = read("apps/web/src/lib/notTip.ts");
  const tipIds = new Set([...(tips.matchAll(/sf\.[a-z0-9-]+/g) || [])].map((m) => m[0]));
  const curr = read("apps/web/src/lib/foundryCurriculum.ts");
  const missionIds = [...curr.matchAll(/id:\s*"(sf\.[^"]+)"/g)].map((m) => m[1]);
  const missingTips = missionIds.filter((id) => !tipIds.has(id));
  if (missingTips.length === 0 && missionIds.length >= 50) {
    ok.push(`foundry tip coverage ${missionIds.length}/${missionIds.length}`);
  } else if (missingTips.length) {
    warnings.push(`missing stuck tips: ${missingTips.slice(0, 8).join(", ")}`);
  }
  if (exists("scripts/gate1-smoke.mjs")) ok.push("gate1-smoke script present");
  if (exists("apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"))
    ok.push("Deck playtest checklist present");
  // Software stranger-quality contracts (not a Deck substitute)
  const softContracts = [
    "apps/web/src/lib/deckSoftwareSpineContract.test.ts",
    "apps/web/src/lib/notTipI18nContract.test.ts",
    "apps/web/src/lib/missionCheckCopyI18nContract.test.ts",
    "apps/web/src/lib/missionFailStatusI18nContract.test.ts",
    "apps/web/src/lib/contractFrameStatusI18nContract.test.ts",
    "apps/web/src/lib/placeTokenCopyContract.test.ts",
    "apps/web/src/lib/componentDisplayNameI18nContract.test.ts",
    "apps/web/src/lib/whyFallbackI18nContract.test.ts",
    "apps/web/src/lib/engineExplainContract.test.ts",
    "apps/web/src/lib/explainSummaryCopyContract.test.ts",
    "apps/web/src/lib/scaffoldHintCoverageContract.test.ts",
    "apps/web/src/lib/cmosXnorStaticContract.test.ts",
    "apps/web/src/lib/codeXnorElaborateContract.test.ts",
    "apps/web/src/lib/minispecXnorContract.test.ts",
    "apps/web/src/lib/xnorDepthLevelsContract.test.ts",
    "apps/web/src/lib/xnorElaboratePlaceContract.test.ts",
    "apps/web/src/lib/xnorPaletteSearchContract.test.ts",
    "apps/web/src/lib/missionClearedTitleI18nContract.test.ts",
    "apps/web/src/lib/clearedToastI18nContract.test.ts",
    "apps/web/src/lib/freePlayI18nContract.test.ts",
    "apps/web/src/lib/firstLightI18nContract.test.ts",
    "apps/web/src/lib/nextMissionKeptI18nContract.test.ts",
    "apps/web/src/lib/stageGateBlurbI18nContract.test.ts",
    "apps/web/src/lib/buildRunExplainI18nContract.test.ts",
    "apps/web/src/lib/softlockLoanwordI18nContract.test.ts",
    "apps/web/src/lib/chromeVerbI18nContract.test.ts",
    "apps/web/src/lib/seedLoanwordI18nContract.test.ts",
    "apps/web/src/lib/emptyBoardWireI18nContract.test.ts",
    "apps/web/src/lib/spineNextTipI18nContract.test.ts",
    "apps/web/src/lib/projectPageEmptyI18nContract.test.ts",
    "apps/web/src/lib/supportFaqPtRescueI18nContract.test.ts",
    "apps/web/src/lib/placeTokenPtI18nContract.test.ts",
    "apps/web/src/lib/depotSupportFaqPtContract.test.ts",
    "apps/web/src/lib/storePageHonestyContract.test.ts",
    "apps/web/src/lib/achievementCopyPtI18nContract.test.ts",
    "apps/web/src/lib/halfAdderPtI18nContract.test.ts",
    "apps/web/src/lib/missionStageCheckPtI18nContract.test.ts",
    "apps/web/src/lib/checkSimPtI18nContract.test.ts",
    "apps/web/src/lib/supportFaqPtLabTermsContract.test.ts",
    "apps/web/src/lib/supportFaqInAppPtTermsContract.test.ts",
    "apps/web/src/lib/pathCraftOficioI18nContract.test.ts",
    "apps/web/src/lib/pathScaleCopyPtContract.test.ts",
    "apps/web/src/lib/primaryNextPtTermsContract.test.ts",
    "apps/web/src/lib/onboardPtTermsContract.test.ts",
    "apps/web/src/lib/firstHourPtCarryFaceContract.test.ts",
    "apps/web/src/lib/blueprintEsqueletoI18nContract.test.ts",
    "apps/web/src/lib/missionBlueprintEsqueletoContract.test.ts",
    "apps/web/src/lib/datapathProsePtContract.test.ts",
    "apps/web/src/lib/rvSpinePtTermsContract.test.ts",
    "apps/web/src/lib/nextPcRegfilePtContract.test.ts",
    "apps/web/src/lib/pipeMemPathPtContract.test.ts",
    "apps/web/src/lib/notTipPlaceTokenPtContract.test.ts",
    "apps/web/src/lib/rvExplainEspinhaPtContract.test.ts",
    "apps/web/src/lib/esqueletoScaffoldPtContract.test.ts",
    "apps/web/src/lib/cmosDesignPlaceTokenPtContract.test.ts",
    "apps/web/src/lib/commitThenVerifyPtContract.test.ts",
    "apps/web/src/lib/staticFinaleProjetoPtContract.test.ts",
    "apps/web/src/lib/missionCheckRegisterPtContract.test.ts",
    "apps/web/src/lib/coachToastRegisterPtContract.test.ts",
    "apps/web/src/lib/placeTokenHoldUartPtContract.test.ts",
    "apps/web/src/lib/posedgeHazardPtContract.test.ts",
    "apps/web/src/lib/coachFaceRegfilePosedgePtContract.test.ts",
    "apps/web/src/lib/coachFaceHazardIffPtContract.test.ts",
    "apps/web/src/lib/coachFaceSingleCyclePtContract.test.ts",
    "apps/web/src/lib/writeEnableLiveToastPtContract.test.ts",
    "apps/web/src/lib/missionCheckDecoderGtPtContract.test.ts",
    "apps/web/src/lib/decoderMutexToastPtContract.test.ts",
    "apps/web/src/lib/notTipDecoderOutPtContract.test.ts",
    "apps/web/src/lib/coachFaceScreenshotPtContract.test.ts",
    "apps/web/src/lib/coachFaceOpSetupPtContract.test.ts",
    "apps/web/src/lib/coachFaceTitleResiduePtContract.test.ts",
    "apps/web/src/lib/cmosHandshakePtContract.test.ts",
    "apps/web/src/lib/labCoachFixHandshakePtContract.test.ts",
    "apps/web/src/lib/setupHoldStatusPtContract.test.ts",
    "apps/web/src/lib/coreRunCpiTitlePtContract.test.ts",
    "apps/web/src/lib/cpiBlurbPtContract.test.ts",
    "apps/web/src/lib/pipeDatapathPtContract.test.ts",
    "apps/web/src/lib/membitWriteEnablePtContract.test.ts",
    "apps/web/src/lib/branchPcTitlePtContract.test.ts",
    "apps/web/src/lib/branchPcFallthroughPtContract.test.ts",
    "apps/web/src/lib/scaffoldHintBuildPtContract.test.ts",
    "apps/web/src/lib/rewardToastPtContract.test.ts",
    "apps/web/src/lib/missionGoalProsePtContract.test.ts",
    "apps/web/src/lib/missionAluPipeEdgePtContract.test.ts",
    "apps/web/src/lib/pipeHazardBlurbPtContract.test.ts",
    "apps/web/src/lib/lateSpineBlurbPtContract.test.ts",
    "apps/web/src/lib/majorityBlueprintPtContract.test.ts",
    "apps/web/src/lib/notTipHalfPlaPtContract.test.ts",
    "apps/web/src/lib/add2BlueprintPtContract.test.ts",
    "apps/web/src/lib/add2GeneratePropagatePtContract.test.ts",
    "apps/web/src/lib/mispredictHoldSetPtContract.test.ts",
    "apps/web/src/lib/branchPcPredicaoPtContract.test.ts",
    "apps/web/src/lib/cpiMispredictTitlePtContract.test.ts",
    "apps/web/src/lib/meioSomadorPluralPtContract.test.ts",
    "apps/web/src/lib/srLatchMissionCheckPtContract.test.ts",
    "apps/web/src/lib/mutexLightMissionPtContract.test.ts",
    "apps/web/src/lib/factoryScoreGhostPtContract.test.ts",
    "apps/web/src/lib/cmosNandJkRvCoachFirstFailContract.test.ts",
    "apps/web/src/lib/widthPathCoachFirstFailContract.test.ts",
    "apps/web/src/lib/curriculumTailCoachFirstFailContract.test.ts",
    "apps/web/src/lib/aliasMissionCoachFirstFailContract.test.ts",
    "apps/web/src/lib/placeTokenPtPolishContract.test.ts",
    "apps/web/src/lib/foundryDomainPtContract.test.ts",
    "apps/web/src/lib/hierarchyWallPtContract.test.ts",
    "apps/web/src/lib/explainSummaryPhraseSafetyContract.test.ts",
    "apps/web/src/lib/humanizeExplainLocaleContract.test.ts",
    "apps/web/src/lib/coachFaceDontCarePtContract.test.ts",
    "apps/web/src/lib/componentSubcircuitPtContract.test.ts",
    "apps/web/src/lib/paletteFamilyI18nContract.test.ts",
    "apps/web/src/lib/quizMissingKeysI18nContract.test.ts",
    "apps/web/src/lib/predRiseIdentityPtContract.test.ts",
    "apps/web/src/lib/coreRunFailedNoLeakContract.test.ts",
    "apps/web/src/lib/statusErrorNoLeakContract.test.ts",
    "apps/web/src/lib/missionCheckNoEnLeakPtContract.test.ts",
    "apps/web/src/lib/statusToolFailedContract.test.ts",
    "apps/web/src/lib/predStartEscIdentityPtContract.test.ts",
    "apps/web/src/lib/menuDebuggerIdentityPtContract.test.ts",
    "apps/web/src/lib/offlineHoldCmosIdentityPtContract.test.ts",
    "apps/web/src/lib/shareErrScaleCpiPtContract.test.ts",
    "apps/web/src/lib/homeBackupAlertNoLeakContract.test.ts",
    "apps/web/src/lib/softlockTipEscapePtContract.test.ts",
    "apps/web/src/lib/softlockResetCoverageContract.test.ts",
    "apps/web/src/lib/unlockBlueprintsPtContract.test.ts",
    "apps/web/src/lib/unlockMissionIdSyncContract.test.ts",
    "apps/web/src/lib/unlockSyncMergedCompletionsContract.test.ts",
    "apps/web/src/lib/mergedUnlockLockContract.test.ts",
    "apps/web/src/lib/homeMergedCertProgressContract.test.ts",
    "apps/web/src/lib/blankMissionSeedRestoreContract.test.ts",
    "apps/web/src/lib/missionSeedResolveContract.test.ts",
    "apps/web/src/lib/statusMissionTitleI18nContract.test.ts",
    "apps/web/src/lib/pathHandoffI18nSeedContract.test.ts",
    "apps/web/src/lib/labPathChromeI18nSeedContract.test.ts",
    "apps/web/src/lib/relatedAndRailForceSeedContract.test.ts",
    "apps/web/src/lib/resetAndStampI18nContract.test.ts",
    "apps/web/src/lib/namedResourceI18nHomePathContract.test.ts",
    "apps/web/src/lib/missionFailCoachI18nContract.test.ts",
    "apps/web/src/lib/layersViaTipI18nContract.test.ts",
    "apps/web/src/lib/predCoachBlurbI18nContract.test.ts",
    "apps/web/src/lib/centerFailCoachI18nContract.test.ts",
    "apps/web/src/lib/repModeCodeLabelI18nContract.test.ts",
    "apps/web/src/lib/archIsaFactoryI18nContract.test.ts",
    "apps/web/src/lib/palettePlaceStatusI18nContract.test.ts",
    "apps/web/src/lib/selectStatusNameI18nContract.test.ts",
    "apps/web/src/lib/layersAddFloorI18nContract.test.ts",
    "apps/web/src/lib/layersFloorNameI18nContract.test.ts",
    "apps/web/src/lib/pathHardnessAriaContract.test.ts",
    "apps/web/src/lib/historyDiffI18nContract.test.ts",
    "apps/web/src/lib/versionDiffEnrichI18nContract.test.ts",
    "apps/web/src/lib/agentDraftDiffI18nContract.test.ts",
    "apps/web/src/lib/homeSteamBrandI18nContract.test.ts",
    "apps/web/src/lib/componentCopySeqMemContract.test.ts",
    "apps/web/src/lib/designNamePlaceholderI18nContract.test.ts",
    "apps/web/src/lib/missionSeedCmosCatalogContract.test.ts",
    "apps/web/src/lib/unknownStarterSeedI18nContract.test.ts",
    "apps/web/src/lib/starterSeedToastPtPolishContract.test.ts",
    "apps/web/src/lib/coachReadyBridgePtContract.test.ts",
    "apps/web/src/lib/blueprintPtKeyPhrasesContract.test.ts",
    "apps/web/src/lib/blueprintModelAnswerI18nContract.test.ts",
    "apps/web/src/lib/scaffoldNotAliasPtContract.test.ts",
    "apps/web/src/lib/coachGrayFlipsI18nContract.test.ts",
    "apps/web/src/lib/metaPhaseLabelI18nContract.test.ts",
    "apps/web/src/lib/budgetFailStatusContract.test.ts",
    "apps/web/src/lib/coreRunModeI18nContract.test.ts",
    "apps/web/src/lib/coachMetricChipsI18nContract.test.ts",
    "apps/web/src/lib/coachHitMissDomainI18nContract.test.ts",
    "apps/web/src/lib/coachFaceLoadMemPtContract.test.ts",
    "apps/web/src/lib/datapathCoachI18nContract.test.ts",
    "apps/web/src/lib/pipeCoachTitleI18nContract.test.ts",
    "apps/web/src/lib/hdlPinMicroTitleI18nContract.test.ts",
    "apps/web/src/lib/microRvAnalogI18nContract.test.ts",
    "apps/web/src/lib/setupHoldTitleToggleFpI18nContract.test.ts",
    "apps/web/src/lib/ghostClearTitleI18nContract.test.ts",
    "apps/web/src/lib/factoryDomainMemPtContract.test.ts",
    "apps/web/src/lib/branchPcChipI18nContract.test.ts",
    "apps/web/src/lib/stageNarrativeProgressI18nContract.test.ts",
    "apps/web/src/lib/spineProgressLinePtContract.test.ts",
    "apps/web/src/lib/syllabusHoursI18nContract.test.ts",
    "apps/web/src/lib/coachStageNLabelI18nContract.test.ts",
    "apps/web/src/lib/quizDomainHumanizeI18nContract.test.ts",
    "apps/web/src/lib/debugDriveAssessPtContract.test.ts",
    "apps/web/src/lib/foundryBrandPtContract.test.ts",
    "apps/web/src/lib/pathPickerEnterI18nContract.test.ts",
    "apps/web/src/lib/pathTopicChipI18nContract.test.ts",
    "apps/web/src/lib/limpeVerbI18nContract.test.ts",
    "apps/web/src/lib/boardLoanwordI18nContract.test.ts",
    "apps/web/src/lib/spineLoanwordI18nContract.test.ts",
    "apps/web/src/lib/scaleCopyBoardI18nContract.test.ts",
    "apps/web/src/lib/clearChimeQuizI18nContract.test.ts",
    "apps/web/src/lib/reviewPathLoanwordI18nContract.test.ts",
    "apps/web/src/lib/pathChromeI18nContract.test.ts",
    "apps/web/src/lib/finaleHeldoutI18nContract.test.ts",
    "apps/web/src/lib/coachToastPathI18nContract.test.ts",
    "apps/web/src/lib/perfLoanwordI18nContract.test.ts",
    "apps/web/src/lib/chromeStudioI18nContract.test.ts",
    "apps/web/src/lib/brandI18nContract.test.ts",
    "apps/web/src/lib/signalFoundryLoopContract.test.ts",
    "apps/web/src/lib/demandDial.test.ts",
    "apps/web/src/lib/livingDevice.test.ts",
    "apps/web/src/lib/livingDeviceGuide.test.ts",
    "apps/web/src/lib/firstLightLedLivingContract.test.ts",
    "apps/web/src/lib/canvasChromeI18nContract.test.ts",
    "apps/web/src/lib/certLampSeedContract.test.ts",
    "apps/web/src/lib/spineLampSeedContract.test.ts",
    "apps/web/src/lib/makeChipStampContract.test.ts",
    "apps/web/src/lib/makeChipLanguageContract.test.ts",
    "apps/web/src/lib/hierarchyWallMakeChipContract.test.ts",
    "apps/web/src/lib/labFrameI18nContract.test.ts",
    "apps/web/src/lib/storeFactoryPitchContract.test.ts",
    "apps/web/src/lib/welcomeFactoryPitchContract.test.ts",
    "apps/web/src/lib/qualityBarFactoryLoopContract.test.ts",
    "apps/web/src/lib/deckFactoryLoopChecklistContract.test.ts",
    "apps/web/src/lib/pauseFactoryTipContract.test.ts",
    "apps/web/src/lib/homeWelcomeFactoryTipContract.test.ts",
    "apps/web/src/lib/clearedFactoryTipContract.test.ts",
    "apps/web/src/lib/canvasLivingDeviceTipContract.test.ts",
    "apps/web/src/lib/statusFirstLightLivingContract.test.ts",
    "apps/web/src/lib/whyLivingDeviceTipContract.test.ts",
    "apps/web/src/lib/predictLivingDeviceTipContract.test.ts",
    "apps/web/src/lib/makeChipDiscoverabilityContract.test.ts",
    "apps/web/src/lib/hierarchyMakeChipTipContract.test.ts",
    "apps/web/src/lib/onboardLivingDeviceTipContract.test.ts",
    "apps/web/src/lib/supportFactoryBlurbContract.test.ts",
    "apps/web/src/lib/livingDeviceDeckContrastContract.test.ts",
    "apps/web/src/lib/controllerFactoryTipContract.test.ts",
    "apps/web/src/lib/foundryInventoryDeckContract.test.ts",
    "apps/web/src/lib/stampModeBannerContract.test.ts",
    "apps/web/src/lib/stampModeCursorContract.test.ts",
    "apps/web/src/lib/stampDoneFactoryTipContract.test.ts",
    "apps/web/src/lib/demandTierLabelContract.test.ts",
    "apps/web/src/lib/hierarchyChipNavContract.test.ts",
    "apps/web/src/lib/insideChipEmptyBoardContract.test.ts",
    "apps/web/src/lib/chipSelectedTipContract.test.ts",
    "apps/web/src/lib/makeChipSealNextStepsContract.test.ts",
    "apps/web/src/lib/stampWireHandoffContract.test.ts",
    "apps/web/src/lib/wireModeChromeContract.test.ts",
    "apps/web/src/lib/wireConnectedLivingContract.test.ts",
    "apps/web/src/lib/livingDeviceSimStateContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryLoopContract.test.ts",
    "apps/web/src/lib/dockRunLivingContract.test.ts",
    "apps/web/src/lib/keymapFactoryLoopContract.test.ts",
    "apps/web/src/lib/testPaletteLivingContract.test.ts",
    "apps/web/src/lib/predictBudgetFactoryContract.test.ts",
    "apps/web/src/lib/failRebuildLivingContract.test.ts",
    "apps/web/src/lib/stuckHelperLivingContract.test.ts",
    "apps/web/src/lib/nextMissionLivingContract.test.ts",
    "apps/web/src/lib/certFactoryGrowthContract.test.ts",
    "apps/web/src/lib/pathPickerFactoryContract.test.ts",
    "apps/web/src/lib/pathDifficultyFactoryContract.test.ts",
    "apps/web/src/lib/isaPathFactoryContract.test.ts",
    "apps/web/src/lib/stageFactoryBlurbContract.test.ts",
    "apps/web/src/lib/datapathCoachLivingContract.test.ts",
    "apps/web/src/lib/pipelineCoachFactoryContract.test.ts",
    "apps/web/src/lib/domainCoachFactoryContract.test.ts",
    "apps/web/src/lib/seqCoachFactoryContract.test.ts",
    "apps/web/src/lib/cacheCmosCoachFactoryContract.test.ts",
    "apps/web/src/lib/failLoopLivingContract.test.ts",
    "apps/web/src/lib/emptyPlaceLivingContract.test.ts",
    "apps/web/src/lib/demandDialFactoryChromeContract.test.ts",
    "apps/web/src/lib/stampInventoryLivingContract.test.ts",
    "apps/web/src/lib/whyPredictLivingContract.test.ts",
    "apps/web/src/lib/supportFaqLivingRescueContract.test.ts",
    "apps/web/src/lib/homeHeroLivingContract.test.ts",
    "apps/web/src/lib/livingDeviceRunCtaContract.test.ts",
    "apps/web/src/lib/emptyChipUpContract.test.ts",
    "apps/web/src/lib/wireTestLivingChromeContract.test.ts",
    "apps/web/src/lib/welcomeTimedPlaceLivingContract.test.ts",
    "apps/web/src/lib/missionCoachLivingChromeContract.test.ts",
    "apps/web/src/lib/toggleSeedLivingChromeContract.test.ts",
    "apps/web/src/lib/placeModeLivingBannerContract.test.ts",
    "apps/web/src/lib/firstHourToastLivingContract.test.ts",
    "apps/web/src/lib/railFirstSessionLivingContract.test.ts",
    "apps/web/src/lib/stampHandoffLivingContract.test.ts",
    "apps/web/src/lib/modeBannerIndependenceContract.test.ts",
    "apps/web/src/lib/stuckOscillationLivingContract.test.ts",
    "apps/web/src/lib/debugAluLivingContract.test.ts",
    "apps/web/src/lib/boolCarryLivingCoachContract.test.ts",
    "apps/web/src/lib/seqMemLivingCoachContract.test.ts",
    "apps/web/src/lib/datapathAluLivingCoachContract.test.ts",
    "apps/web/src/lib/foundationCoachLivingContract.test.ts",
    "apps/web/src/lib/decoderRvLivingCoachContract.test.ts",
    "apps/web/src/lib/pathPlaceLivingChromeContract.test.ts",
    "apps/web/src/lib/failWhyRecoveryContract.test.ts",
    "apps/web/src/lib/edgeCmosHardlineLivingContract.test.ts",
    "apps/web/src/lib/coreLabFreeplayLivingContract.test.ts",
    "apps/web/src/lib/pathPinLivingChromeContract.test.ts",
    "apps/web/src/lib/bossImportHomeLivingContract.test.ts",
    "apps/web/src/lib/quizPlaceMissionLivingContract.test.ts",
    "apps/web/src/lib/coachGhostSelectLivingContract.test.ts",
    "apps/web/src/lib/placeResearchSelectLivingContract.test.ts",
    "apps/web/src/lib/failVectorLivingContract.test.ts",
    "apps/web/src/lib/softlockCoreSelectLivingContract.test.ts",
    "apps/web/src/lib/clearWhyDebugLivingContract.test.ts",
    "apps/web/src/lib/examLivingDeviceChromeContract.test.ts",
    "apps/web/src/lib/pauseBackupOfflineLivingContract.test.ts",
    "apps/web/src/lib/demandStampOscLivingContract.test.ts",
    "apps/web/src/lib/deckThumbLivingLayoutContract.test.ts",
    "apps/web/src/lib/quitStuckPathLivingContract.test.ts",
    "apps/web/src/lib/missionCopyLivingEnContract.test.ts",
    "apps/web/src/lib/coachToastLivingContract.test.ts",
    "apps/web/src/lib/missionCheckScaffoldLivingContract.test.ts",
    "apps/web/src/lib/whyStageLivingContract.test.ts",
    "apps/web/src/lib/blueprintFoundryLivingContract.test.ts",
    "apps/web/src/lib/coachNotTipAchievementLivingContract.test.ts",
    "apps/web/src/lib/glossaryLivingContract.test.ts",
    "apps/web/src/lib/supportFaqLivingResidualContract.test.ts",
    "apps/web/src/lib/foundryHintHomeLivingContract.test.ts",
    "apps/web/src/lib/quizStatusCurriculumLivingContract.test.ts",
    "apps/web/src/lib/residualStatusAchievementLivingContract.test.ts",
    "apps/web/src/lib/placeTokenSteamLivingContract.test.ts",
    "apps/web/src/lib/makeChipClearDiscoverabilityContract.test.ts",
    "apps/web/src/lib/hierarchyEmptyChipLivingContract.test.ts",
    "apps/web/src/lib/firstGlowDemandPathLivingContract.test.ts",
    "apps/web/src/lib/spinePathLivingDeviceContract.test.ts",
    "apps/web/src/lib/failWhyInspectContract.test.ts",
    "apps/web/src/lib/stuckWhyFailInspectContract.test.ts",
    "apps/web/src/lib/failVectorInWhyContract.test.ts",
    "apps/web/src/lib/whyDriversCausalContract.test.ts",
    "apps/web/src/lib/predictLockStuckFailContract.test.ts",
    "apps/web/src/lib/contentionExplainClearContract.test.ts",
    "apps/web/src/lib/edgeLiveSampleTimedContract.test.ts",
    "apps/web/src/lib/pipeMetaLivingCoachContract.test.ts",
    "apps/web/src/lib/coachDockLivingChromeContract.test.ts",
    "apps/web/src/lib/lockPathLivingChromeContract.test.ts",
    "apps/web/src/lib/cmosForgeTrackHomeContract.test.ts",
    "apps/web/src/lib/stageToastUnlocksContract.test.ts",
    "apps/web/src/lib/rvAssembleHonestyContract.test.ts",
    "apps/web/src/lib/uiScaleGlobalContract.test.ts",
    "apps/web/src/lib/offlineBackupCtaContract.test.ts",
    "apps/web/src/lib/reduceMotionGlobalContract.test.ts",
    "apps/web/src/lib/boardFoundryEndgameContract.test.ts",
    "apps/web/src/lib/pauseSupportFaqContract.test.ts",
    "apps/web/src/lib/demandMaxMakeChipTipContract.test.ts",
    "apps/web/src/lib/deckModeGlobalContract.test.ts",
    "apps/web/src/lib/coachFaceLivingSuffixContract.test.ts",
    "apps/web/src/lib/seqLabelsShowValuesContract.test.ts",
    "apps/web/src/lib/seqEdgeStepPedagogyContract.test.ts",
    "apps/web/src/lib/simXzSplitPedagogyContract.test.ts",
    "apps/web/src/lib/wireMagnetPinValuesI18nContract.test.ts",
    "apps/web/src/lib/addCoachPinValuesContract.test.ts",
    "apps/web/src/lib/muxSelectControlPedagogyContract.test.ts",
    "apps/web/src/lib/kmapSopLivingPedagogyContract.test.ts",
    "apps/web/src/lib/srJkLivingPedagogyContract.test.ts",
    "apps/web/src/lib/counterNandLivingPedagogyContract.test.ts",
    "apps/web/src/lib/edgeSetupHoldLivingPedagogyContract.test.ts",
    "apps/web/src/lib/grayFsmLivingPedagogyContract.test.ts",
    "apps/web/src/lib/rippleClaLivingPedagogyContract.test.ts",
    "apps/web/src/lib/priMajLivingPedagogyContract.test.ts",
    "apps/web/src/lib/mutexDelayShiftLivingPedagogyContract.test.ts",
    "apps/web/src/lib/aluBranchLivingPedagogyContract.test.ts",
    "apps/web/src/lib/cmosMembitLivingPedagogyContract.test.ts",
    "apps/web/src/lib/ringHsRegfileLivingPedagogyContract.test.ts",
    "apps/web/src/lib/cpiDatapathLivingPedagogyContract.test.ts",
    "apps/web/src/lib/romRvBitsLivingPedagogyContract.test.ts",
    "apps/web/src/lib/cacheVoltageLivingPedagogyContract.test.ts",
    "apps/web/src/lib/finalCoachesLivingPedagogyContract.test.ts",
    "apps/web/src/lib/statusChromeLivingContract.test.ts",
    "apps/web/src/lib/editStatusLivingContract.test.ts",
    "apps/web/src/lib/cmdPaletteLivingContract.test.ts",
    "apps/web/src/lib/pauseSettingsLivingContract.test.ts",
    "apps/web/src/lib/homeChromeLivingContract.test.ts",
    "apps/web/src/lib/emptyBoardLivingContract.test.ts",
    "apps/web/src/lib/quizShareLivingContract.test.ts",
    "apps/web/src/lib/canvasChromeLivingContract.test.ts",
    "apps/web/src/lib/onboardRailLivingContract.test.ts",
    "apps/web/src/lib/edgeRailSettingsLivingContract.test.ts",
    "apps/web/src/lib/demandDialLivingContract.test.ts",
    "apps/web/src/lib/missionPinSeqSpineContract.test.ts",
    "apps/web/src/lib/coachVectorBackwardContract.test.ts",
    "apps/web/src/lib/pathSpineLivingContract.test.ts",
    "apps/web/src/lib/oscillationStuckRescueContract.test.ts",
    "apps/web/src/lib/xzStatClickWhyContract.test.ts",
    "apps/web/src/lib/failVectorAutoReplayContract.test.ts",
    "apps/web/src/lib/seqEdgeOpenCoachContract.test.ts",
    "apps/web/src/lib/blueprintMissConceptsContract.test.ts",
    "apps/web/src/lib/failLampsSelectContract.test.ts",
    "apps/web/src/lib/xzUnsettledStatusContract.test.ts",
    "apps/web/src/lib/cmosFactoryLoopLivingContract.test.ts",
    "apps/web/src/lib/predMismatchLivingContract.test.ts",
    "apps/web/src/lib/edgeStepSetupHoldStatusContract.test.ts",
    "apps/web/src/lib/widthLabOpenCoachContract.test.ts",
    "apps/web/src/lib/pipeLabOpenCoachContract.test.ts",
    "apps/web/src/lib/pathLabOpenCoachContract.test.ts",
    "apps/web/src/lib/coachTabOpenContract.test.ts",
    "apps/web/src/lib/homeSpineFoundryLivingContract.test.ts",
    "apps/web/src/lib/relatedLockLivingContract.test.ts",
    "apps/web/src/lib/freePlayLivingPhysicsContract.test.ts",
    "apps/web/src/lib/softlockStudioCrashLivingContract.test.ts",
    "apps/web/src/lib/pauseExamRetrievalLivingContract.test.ts",
    "apps/web/src/lib/achievementPtLivingContract.test.ts",
    "apps/web/src/lib/shareQuizHeldoutLivingContract.test.ts",
    "apps/web/src/lib/paletteLivingChromeContract.test.ts",
    "apps/web/src/lib/hierarchyWallLivingContract.test.ts",
    "apps/web/src/lib/homeExamDelayedLivingContract.test.ts",
    "apps/web/src/lib/strangerHomeSettingsLivingContract.test.ts",
    "apps/web/src/lib/spineCoachModelLivingContract.test.ts",
    "apps/web/src/lib/microarchDomainTaxonomyContract.test.ts",
    "apps/web/src/lib/examWeakDomainLivingLabContract.test.ts",
    "apps/web/src/lib/missionCheckLivingDeviceContract.test.ts",
    "apps/web/src/lib/coachToastLivingDeviceContract.test.ts",
    "apps/web/src/lib/notTipLivingDeviceContract.test.ts",
    "apps/web/src/lib/skillLivingDeviceContract.test.ts",
    "apps/web/src/lib/domainBlueprintLivingContract.test.ts",
    "apps/web/src/lib/pathFactoryLivingContract.test.ts",
    "apps/web/src/lib/foundryCapsuleLivingContract.test.ts",
    "apps/web/src/lib/hierarchySyllabusLivingContract.test.ts",
    "apps/web/src/lib/syllabusGlossaryLivingContract.test.ts",
    "apps/web/src/lib/componentCopyLivingContract.test.ts",
    "apps/web/src/lib/supportFaqLivingContract.test.ts",
    "apps/web/src/lib/stageCopyLivingContract.test.ts",
    "apps/web/src/lib/pathQuizLivingTaxonomyContract.test.ts",
    "apps/web/src/lib/assertLivingDeviceContract.test.ts",
    "apps/web/src/lib/forwardMuxLivingContract.test.ts",
    "apps/web/src/lib/loadUseStallLivingContract.test.ts",
    "apps/web/src/lib/pipeCoachHazardGraphContract.test.ts",
    "apps/web/src/lib/readyValidLivingContract.test.ts",
    "apps/web/src/lib/tagHitLivingContract.test.ts",
    "apps/web/src/lib/setupLiveSpineContract.test.ts",
    "apps/web/src/lib/twoFfLivingContract.test.ts",
    "apps/web/src/lib/orCoverLivingContract.test.ts",
    "apps/web/src/lib/wbMuxLivingContract.test.ts",
    "apps/web/src/lib/pipelineLivingFirstContract.test.ts",
    "apps/web/src/lib/edgeRiseSpineContract.test.ts",
    "apps/web/src/lib/rvStageFullRequiredContract.test.ts",
    "apps/web/src/lib/trafficSpineContract.test.ts",
    "apps/web/src/lib/stallTaxLivingContract.test.ts",
    "apps/web/src/lib/aluBitSpineContract.test.ts",
    "apps/web/src/lib/add2SpineContract.test.ts",
    "apps/web/src/lib/memBitSpineContract.test.ts",
    "apps/web/src/lib/seq10SpineContract.test.ts",
    "apps/web/src/lib/mutexLightSpineContract.test.ts",
    "apps/web/src/lib/priEncSpineContract.test.ts",
    "apps/web/src/lib/dec24SpineContract.test.ts",
    "apps/web/src/lib/romLutSpineContract.test.ts",
    "apps/web/src/lib/cmpGtSpineContract.test.ts",
    "apps/web/src/lib/counter2SpineContract.test.ts",
    "apps/web/src/lib/claIdeaSpineContract.test.ts",
    "apps/web/src/lib/metaSyncSpineContract.test.ts",
    "apps/web/src/lib/cacheHitSpineContract.test.ts",
    "apps/web/src/lib/x86MicroSpineContract.test.ts",
    "apps/web/src/lib/fpOrderSpineContract.test.ts",
    "apps/web/src/lib/coachToggleLivingChromeContract.test.ts",
    "apps/web/src/lib/labCoachDockLivingChromeContract.test.ts",
    "apps/web/src/lib/canvasToolStripLivingChromeContract.test.ts",
    "apps/web/src/lib/coachDemoNextLivingChromeContract.test.ts",
    "apps/web/src/lib/menuCoachLivingChromeContract.test.ts",
    "apps/web/src/lib/spineProgressLivingChromeContract.test.ts",
    "apps/web/src/lib/analyticsLivingChromeContract.test.ts",
    "apps/web/src/lib/projectErrorLivingChromeContract.test.ts",
    "apps/web/src/lib/layersVersionsLivingChromeContract.test.ts",
    "apps/web/src/lib/inspTourHistoryLivingChromeContract.test.ts",
    "apps/web/src/lib/selDesignLivingChromeContract.test.ts",
    "apps/web/src/lib/livingBlurbSpineContract.test.ts",
    "apps/web/src/lib/labBeatProgressContract.test.ts",
    "apps/web/src/lib/labBeatClearToastContract.test.ts",
    "apps/web/src/lib/labPathBeatGroupsContract.test.ts",
    "apps/web/src/lib/homeSpineBeatPacingContract.test.ts",
    "apps/web/src/lib/stillRequiredBeatContextContract.test.ts",
    "apps/web/src/lib/labContinueBeatHintContract.test.ts",
    "apps/web/src/lib/missionBeatChromeContract.test.ts",
    "apps/web/src/lib/blueprintOralFreepassContract.test.ts",
    "apps/web/src/lib/stageGateFullLabPathContract.test.ts",
    "apps/web/src/lib/stageToastBeatGoContract.test.ts",
    "apps/web/src/lib/primaryAssembleSpineContract.test.ts",
    "apps/web/src/lib/orCoverAssembleCoachContract.test.ts",
    "apps/web/src/lib/livingSpinePlaceTypeContract.test.ts",
    "apps/web/src/lib/spineBinaryMuxCoachContract.test.ts",
    "apps/web/src/lib/seqSpineTextbookCoachContract.test.ts",
    "apps/web/src/lib/boolSeqTextbookCoachContract.test.ts",
    "apps/web/src/lib/encoderDecoderMemCoachContract.test.ts",
    "apps/web/src/lib/remainingSpineCoachContract.test.ts",
    "apps/web/src/lib/softlockBeatTipContract.test.ts",
    "apps/web/src/lib/livingSpineCoachCoverageContract.test.ts",
    "apps/web/src/lib/livingPathEmptyFreepassContract.test.ts",
    "apps/web/src/lib/codeLabBodyFreepassContract.test.ts",
    "apps/web/src/lib/codeCoachFailI18nContract.test.ts",
    "apps/web/src/lib/livingSpineFailCoachContract.test.ts",
    "apps/web/src/lib/deckPreflightLivingSpineContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockBeatContract.test.ts",
    "apps/web/src/lib/stuckLabBeatCoachContract.test.ts",
    "apps/web/src/lib/labPathBlueprintRigorContract.test.ts",
    "apps/web/src/lib/storePageReadinessFloorsContract.test.ts",
    "apps/web/src/lib/certSpineFailCoachContract.test.ts",
    "apps/web/src/lib/deckPreflightCertSpineContract.test.ts",
    "apps/web/src/lib/demandDialOptionalInviteContract.test.ts",
    "apps/web/src/lib/welcomeMitPredictContract.test.ts",
    "apps/web/src/lib/pathQuizFreepassContract.test.ts",
    "apps/web/src/lib/practiceQuizMinPhraseContract.test.ts",
    "apps/web/src/lib/storeShortMitPredictContract.test.ts",
    "apps/web/src/lib/quizGlueFreepassContract.test.ts",
    "apps/web/src/lib/soakProtocolPacksContract.test.ts",
    "apps/web/src/lib/agentProposalSafetyI18nContract.test.ts",
    "apps/web/src/lib/storeAboutMitLoopContract.test.ts",
    "apps/web/src/lib/deckChecklistPacksContract.test.ts",
    "apps/web/src/lib/failVectorMitTraceContract.test.ts",
    "apps/web/src/lib/gitExportHonestyContract.test.ts",
    "apps/web/src/lib/shareVerilogExportContract.test.ts",
    "apps/web/src/lib/freePlayMitPhysicsContract.test.ts",
    "apps/web/src/lib/remixPauseMitLoopContract.test.ts",
    "apps/web/src/lib/livingStarvedOptionalContract.test.ts",
    "apps/web/src/lib/hierarchyEmptyPtClarityContract.test.ts",
    "apps/web/src/lib/pathDifficultyMitHardlineContract.test.ts",
    "apps/web/src/lib/pauseControllerMitDeckContract.test.ts",
    "apps/web/src/lib/toastMakeChipOptionalContract.test.ts",
    "apps/web/src/lib/toastStagePaceContract.test.ts",
    "apps/web/src/lib/livingDeviceBlurbOptionalContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryOptionalContract.test.ts",
    "apps/web/src/lib/deckTipMitLoopContract.test.ts",
    "apps/web/src/lib/stuckBeatAchievementHonestyContract.test.ts",
    "apps/web/src/lib/settingsMuteBackupHonestyContract.test.ts",
    "apps/web/src/lib/predictMissionPanelCopyContract.test.ts",
    "apps/web/src/lib/stuckFailPredictNextMissionContract.test.ts",
    "apps/web/src/lib/pathChoiceMissionCopyContract.test.ts",
    "apps/web/src/lib/gate1BossMissionCopyContract.test.ts",
    "apps/web/src/lib/depotSupportFaqFactoryOptionalContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockMissionContract.test.ts",
    "apps/web/src/lib/onboardOpenQuestLivingContract.test.ts",
    "apps/web/src/lib/nextMissionFomoOnboardLivingContract.test.ts",
    "apps/web/src/lib/factoryDemandOptionalHomeContract.test.ts",
    "apps/web/src/lib/clearReviewPathStaticOptionalContract.test.ts",
    "apps/web/src/lib/spineExplainMissionTipContract.test.ts",
    "apps/web/src/lib/coachToastMissionInstructionalContract.test.ts",
    "apps/web/src/lib/emptyThinkingMissionContract.test.ts",
    "apps/web/src/lib/steamReadinessQualityBarFloorContract.test.ts",
    "apps/web/src/lib/pathMissionEixoArchContract.test.ts",
    "apps/web/src/lib/failOverBudgetLivingContract.test.ts",
    "apps/web/src/lib/supportFaqBudgetLivingContract.test.ts",
    "apps/web/src/lib/coreLabArchTabNavContract.test.ts",
    "apps/web/src/lib/stuckKickerLivingContract.test.ts",
    "apps/web/src/lib/hierarchyFoldOptionalContract.test.ts",
    "apps/web/src/lib/makeChipFoldStatusLivingContract.test.ts",
    "apps/web/src/lib/hierarchyNeedModulesInviteContract.test.ts",
    "apps/web/src/lib/supportFaqHierarchyInviteContract.test.ts",
    "apps/web/src/lib/livingDemandOptionalNudgeContract.test.ts",
    "apps/web/src/lib/pathIsaSkinHonestyContract.test.ts",
    "apps/web/src/lib/qualityBarMissionHandoffContract.test.ts",
    "apps/web/src/lib/codeTipMissionBlocksContract.test.ts",
    "apps/web/src/lib/supportBlurbHierarchyContract.test.ts",
    "apps/web/src/lib/hierarchyReliefSupportFaqContract.test.ts",
    "apps/web/src/lib/hierarchyWallSupportFaqButtonContract.test.ts",
    "apps/web/src/lib/stuckSupportFaqButtonContract.test.ts",
    "apps/web/src/lib/failSupportFaqButtonContract.test.ts",
    "apps/web/src/lib/blueprintStampArmI18nContract.test.ts",
    "apps/web/src/lib/commentByAuthorLivingContract.test.ts",
    "apps/web/src/lib/pauseSupportFaqHierarchyContract.test.ts",
    "apps/web/src/lib/seedRescueSupportFaqContract.test.ts",
    "apps/web/src/lib/buildRescueSupportFaqContract.test.ts",
    "apps/web/src/lib/placeArmBoardLivingContract.test.ts",
    "apps/web/src/lib/chromeBoardCanvasCalqueContract.test.ts",
    "apps/web/src/lib/wireBridgeSupportFaqContract.test.ts",
    "apps/web/src/lib/wirePlaceModeSupportFaqContract.test.ts",
    "apps/web/src/lib/stampModeSupportFaqContract.test.ts",
    "apps/web/src/lib/homeWelcomeLivingDeviceContract.test.ts",
    "apps/web/src/lib/primaryNextSupportFaqContract.test.ts",
    "apps/web/src/lib/foundryInvSupportFaqContract.test.ts",
    "apps/web/src/lib/openMissionCtaLivingContract.test.ts",
    "apps/web/src/lib/wallMeterSupportFaqContract.test.ts",
    "apps/web/src/lib/seqCoachSupportFaqContract.test.ts",
    "apps/web/src/lib/labCoachSupportFaqContract.test.ts",
    "apps/web/src/lib/demandDialSupportFaqContract.test.ts",
    "apps/web/src/lib/celebrateSupportFaqContract.test.ts",
    "apps/web/src/lib/nextUnlockSupportFaqContract.test.ts",
    "apps/web/src/lib/whyLivingGuideSupportFaqContract.test.ts",
    "apps/web/src/lib/examDifficultyLivingContract.test.ts",
    "apps/web/src/lib/failWaveAchievementsSupportFaqContract.test.ts",
    "apps/web/src/lib/historyPredSupportFaqContract.test.ts",
    "apps/web/src/lib/pathPrereqSupportFaqContract.test.ts",
    "apps/web/src/lib/archBlueprintSupportFaqContract.test.ts",
    "apps/web/src/lib/researchCodeRelatedSupportFaqContract.test.ts",
    "apps/web/src/lib/pathHandoffRepHonestyContract.test.ts",
    "apps/web/src/lib/shareDesignSupportFaqContract.test.ts",
    "apps/web/src/lib/codeEmptySupportFaqContract.test.ts",
    "apps/web/src/lib/researchLockSupportFaqContract.test.ts",
    "apps/web/src/lib/onboardMasterySupportFaqContract.test.ts",
    "apps/web/src/lib/spineTipSupportFaqContract.test.ts",
    "apps/web/src/lib/stageRequiredPathDelayedSupportFaqContract.test.ts",
    "apps/web/src/lib/stageLabCoachSupportFaqContract.test.ts",
    "apps/web/src/lib/stageNarrativeSupportFaqContract.test.ts",
    "apps/web/src/lib/railCompactSupportFaqContract.test.ts",
    "apps/web/src/lib/pathPickerCoreLabSupportFaqContract.test.ts",
    "apps/web/src/lib/freePlayCmosDockSupportFaqContract.test.ts",
    "apps/web/src/lib/assessCanvasSupportFaqContract.test.ts",
    "apps/web/src/lib/settingsChromeSupportFaqContract.test.ts",
    "apps/web/src/lib/deckChromeSupportFaqContract.test.ts",
    "apps/web/src/lib/failClearPathSupportFaqContract.test.ts",
    "apps/web/src/lib/stageLabGlossarySupportFaqContract.test.ts",
    "apps/web/src/lib/stuckModulePrivacySupportFaqContract.test.ts",
    "apps/web/src/lib/missionFailPocketSupportFaqContract.test.ts",
    "apps/web/src/lib/pagesCoachScaffoldSupportFaqContract.test.ts",
    "apps/web/src/lib/homeTipsSupportFaqContract.test.ts",
    "apps/web/src/lib/logisimImportSupportFaqContract.test.ts",
    "apps/web/src/lib/emptyBoardPauseSupportFaqContract.test.ts",
    "apps/web/src/lib/menuPaletteSupportFaqContract.test.ts",
    "apps/web/src/lib/debugPanelSupportFaqContract.test.ts",
    "apps/web/src/lib/livingAchToastSupportFaqContract.test.ts",
    "apps/web/src/lib/questCalqueCodeViewSupportFaqContract.test.ts",
    "apps/web/src/lib/budgetCoachLivingDeviceContract.test.ts",
    "apps/web/src/lib/gamepadHintSupportFaqContract.test.ts",
    "apps/web/src/lib/agentImportModalSupportFaqContract.test.ts",
    "apps/web/src/lib/supportFaqAiLogisimContract.test.ts",
    "apps/web/src/lib/supportFaqDeckAchievementsLanguageDepthContract.test.ts",
    "apps/web/src/lib/lawFirstScaffoldHintContract.test.ts",
    "apps/web/src/lib/supportFaqThinTopicsDepthContract.test.ts",
    "apps/web/src/lib/supportFaqProgressDepthContract.test.ts",
    "apps/web/src/lib/cmosNetworkSupportFaqContract.test.ts",
    "apps/web/src/lib/coachFirstFailLawContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockDepthContract.test.ts",
    "apps/web/src/lib/supportFaqEmptyEndgameDepthContract.test.ts",
    "apps/web/src/lib/coachLabLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqExamPathAchievementsDepthContract.test.ts",
    "apps/web/src/lib/supportFaqMitTestStructureDepthContract.test.ts",
    "apps/web/src/lib/coachPipeRvLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqCrashLanguageAiDepthContract.test.ts",
    "apps/web/src/lib/failWhyLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqProgressDeckDepthContract.test.ts",
    "apps/web/src/lib/whyDebugPredictLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockExamPathEndgameDepthContract.test.ts",
    "apps/web/src/lib/stuckSeqLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqCrashMitAchievementsDepthContract.test.ts",
    "apps/web/src/lib/edgeCanvasBudgetLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLanguageDepthContract.test.ts",
    "apps/web/src/lib/makeChipHierarchyLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqPathLogisimDepthContract.test.ts",
    "apps/web/src/lib/stampWhyHomeQuizLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqHierarchyExamDeckAiDepthContract.test.ts",
    "apps/web/src/lib/homeRailFoldLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryTestProgressDepthContract.test.ts",
    "apps/web/src/lib/firstLightPlaceStatusLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqAchievementsEndgameDepthContract.test.ts",
    "apps/web/src/lib/predictPlaceCmosStatusLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockDeckHierarchyCrashDepthContract.test.ts",
    "apps/web/src/lib/wireConnectSettingsLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqMitPathLanguageAiFourStateDepthContract.test.ts",
    "apps/web/src/lib/fourStateAssertLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryHierarchyProgressExamDepthContract.test.ts",
    "apps/web/src/lib/importPredictXzLawPrefixContract.test.ts",
    "apps/web/src/lib/makeChipAssistCoachLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockPathAiEndgameDepthContract.test.ts",
    "apps/web/src/lib/stampSelectSimShareLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqTestMitLanguageDepthContract.test.ts",
    "apps/web/src/lib/clockPathExamQuizLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqDeckSelfRescueDepthContract.test.ts",
    "apps/web/src/lib/setupHoldStampPathCoachLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqMitHazardGlitchDepthContract.test.ts",
    "apps/web/src/lib/pipeHazardSetupHoldLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqPathLanguageKmapDepthContract.test.ts",
    "apps/web/src/lib/predictHoldWidthSyllabusLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqMitFsmMealyDepthContract.test.ts",
    "apps/web/src/lib/fsmOneHotHandshakeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqStatic1GrayDepthContract.test.ts",
    "apps/web/src/lib/kmapEdgeMetaLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqCrashDeckCoreDepthContract.test.ts",
    "apps/web/src/lib/coreVoltDockChromeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqMitMetaSyncDepthContract.test.ts",
    "apps/web/src/lib/coreLabCoachPassLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqDeMorganDynamicHazardDepthContract.test.ts",
    "apps/web/src/lib/blueprintChainPathStaticLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqNoiseMarginDriveDepthContract.test.ts",
    "apps/web/src/lib/keymapArchHomeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryCmosFightDepthContract.test.ts",
    "apps/web/src/lib/cmosVoltLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqThinRescueDepthContract.test.ts",
    "apps/web/src/lib/quizModeGoalLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLogisimAiRejectDepthContract.test.ts",
    "apps/web/src/lib/shareAgentWhyStuckLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqExamAchievementsOfflineDepthContract.test.ts",
    "apps/web/src/lib/missionCoreSettingsBackupLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqHierarchyDeckStayClearDepthContract.test.ts",
    "apps/web/src/lib/quizBackupPassSettingsLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqCrashLanguageStaticDeskDepthContract.test.ts",
    "apps/web/src/lib/missionPathRailStaticFinaleLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockPathGate1BossDepthContract.test.ts",
    "apps/web/src/lib/gate1DatapathCacheHandshakeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLanguageProgressSteamDepthContract.test.ts",
    "apps/web/src/lib/climbLabsReadinessSteamLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqExamCrashHeldoutDepthContract.test.ts",
    "apps/web/src/lib/pathUnlockIsaQuizFactoryLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLanguageDeckPostCertDepthContract.test.ts",
    "apps/web/src/lib/dockClearCoreSingleLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqCrashPathFreePlayDepthContract.test.ts",
    "apps/web/src/lib/freePlayElectiveRunBeatLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSoftlockAchievementsRescueDepthContract.test.ts",
    "apps/web/src/lib/exportShareCommentLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLogisimHierarchyClassifyDepthContract.test.ts",
    "apps/web/src/lib/livingClearWhyLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqTestStructureAiHonestRowDepthContract.test.ts",
    "apps/web/src/lib/bossCoachSoftlockCapsuleLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqFactoryEmptyEndgameScaleDepthContract.test.ts",
    "apps/web/src/lib/staticDeskPathClearCertLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqExamReadinessBadgeDepthContract.test.ts",
    "apps/web/src/lib/pathToastBossDemandLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqMitOriginalBoardsDepthContract.test.ts",
    "apps/web/src/lib/netlistShareSpineLawPrefixContract.test.ts",
    "apps/web/src/lib/nandDemorganCoachLawPrefixContract.test.ts",
    "apps/web/src/lib/examFailMapRebuildLawPrefixContract.test.ts",
    "apps/web/src/lib/foundryMitTopicBlurbsContract.test.ts",
    "apps/web/src/lib/welcomeAnalyticsExamLawPrefixContract.test.ts",
    "apps/web/src/lib/foundryRemainingG1LawBlurbsContract.test.ts",
    "apps/web/src/lib/examBlueprintDockLawPrefixContract.test.ts",
    "apps/web/src/lib/foundryCapsuleBlurbsLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqAiHardlineAcceptDepthContract.test.ts",
    "apps/web/src/lib/foundryGoalsLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqEmptyEndgameRitmoDepthContract.test.ts",
    "apps/web/src/lib/coachFaceLawPrefixLivingContract.test.ts",
    "apps/web/src/lib/whyDockPathChromeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqLanguageClkToQDepthContract.test.ts",
    "apps/web/src/lib/onboardMitLoopLawPrefixContract.test.ts",
    "apps/web/src/lib/missionCheckLawPrefixLivingContract.test.ts",
    "apps/web/src/lib/domainLivingLabsCoverageContract.test.ts",
    "apps/web/src/lib/mitSpecialtyLabsContract.test.ts",
    "apps/web/src/lib/stageNarrativeSpecialtyElectivesContract.test.ts",
    "apps/web/src/lib/stageRequiredTipLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqExamAiSpecialtyRebuildDepthContract.test.ts",
    "apps/web/src/lib/spineCompleteElectivesLawPrefixContract.test.ts",
    "apps/web/src/lib/spineCertResetLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSpecialtyElectiveDepthContract.test.ts",
    "apps/web/src/lib/specialtyElectiveDepthContract.test.ts",
    "apps/web/src/lib/specialtyCoachFacePtContract.test.ts",
    "apps/web/src/lib/supportFaqChromeLawPrefixContract.test.ts",
    "apps/web/src/lib/supportFaqSpineLawPrefixContract.test.ts",
    "apps/web/src/lib/supportToastLawPrefixContract.test.ts",
    "apps/web/src/lib/notTipLawPrefixLivingContract.test.ts",
    "apps/web/src/lib/pathQuizSpecialtyDepthContract.test.ts",
    "apps/web/src/lib/pathQuizMicroarchDepthContract.test.ts",
    "apps/web/src/lib/supportTipLawPrefixContract.test.ts",
    "apps/web/src/lib/mealyTimingAchievementContract.test.ts",
    "apps/web/src/lib/chromeTipLawPrefixContract.test.ts",
    "apps/web/src/lib/homeFeatLawPrefixContract.test.ts",
    "apps/web/src/lib/examRebuildScaffoldLabelContract.test.ts",
    "apps/web/src/lib/supportChromeLawPrefixContract.test.ts",
    "apps/web/src/lib/bannerQuitLawPrefixContract.test.ts",
    "apps/web/src/lib/pathStudioLawPrefixContract.test.ts",
    "apps/web/src/lib/pathInterconnectQuizDepthContract.test.ts",
    "apps/web/src/lib/cmosInterconnectHandoffQuizContract.test.ts",
    "apps/web/src/lib/cmosStageAndOrgQuizContract.test.ts",
    "apps/web/src/lib/certSpineCmosWidthElectivesContract.test.ts",
    "apps/web/src/lib/rvStageMemoryQuizDepthContract.test.ts",
    "apps/web/src/lib/faqCmosMitHdlQuizContract.test.ts",
    "apps/web/src/lib/faqCmosDeckLogisimFsmQuizContract.test.ts",
    "apps/web/src/lib/faqAchievementsPathClaQuizContract.test.ts",
    "apps/web/src/lib/storeCmosStageCrossContract.test.ts",
    "apps/web/src/lib/stageCrossLinkBranchHoldQuizContract.test.ts",
    "apps/web/src/lib/advancedArchPathQuizContract.test.ts",
    "apps/web/src/lib/advancedArchFaqStoreContract.test.ts",
    "apps/web/src/lib/memoryIsaPathQuizContract.test.ts",
    "apps/web/src/lib/thinDomainPathQuizContract.test.ts",
    "apps/web/src/lib/stageMemoryGate2FaqContract.test.ts",
    "apps/web/src/lib/gate2CoachTipContract.test.ts",
    "apps/web/src/lib/gate2TipWiringContract.test.ts",
    "apps/web/src/lib/gate2LivePathExamContract.test.ts",
    "apps/web/src/lib/gate2TransferAchievementContract.test.ts",
    "apps/web/src/lib/gate2PathResultHandoffContract.test.ts",
    "apps/web/src/lib/gate2AchievementToastContract.test.ts",
    "apps/web/src/lib/pathFailSpecialtyHandoffContract.test.ts",
    "apps/web/src/lib/stageOpensToastEnContract.test.ts",
    "apps/web/src/lib/faqTransferCompleteCoverageContract.test.ts",
    "apps/web/src/lib/livingDemandLawStageOpensContract.test.ts",
    "apps/web/src/lib/spineTipLawSequentialGate2Contract.test.ts",
    "apps/web/src/lib/relatedLockReasonDemandLawContract.test.ts",
    "apps/web/src/lib/lockLawFailToastCoachContract.test.ts",
    "apps/web/src/lib/homeSupportAboveResetRvContract.test.ts",
    "apps/web/src/lib/settingsSupportBlueprintPathDepthContract.test.ts",
    "apps/web/src/lib/missionTrackBadgePathDepthContract.test.ts",
    "apps/web/src/lib/trackLawExplainBlueprintContract.test.ts",
    "apps/web/src/lib/seedMissionTrackStoreDepthContract.test.ts",
    "apps/web/src/lib/rvLabPathFactorySoftlockContract.test.ts",
    "apps/web/src/lib/deckStrangerDigitalPathContract.test.ts",
    "apps/web/src/lib/stageNarrativePunctuationContract.test.ts",
    "apps/web/src/lib/stageNarrativeGate2CatalogContract.test.ts",
    "apps/web/src/lib/deltaSigmaMicrocodePathContract.test.ts",
    "apps/web/src/lib/fsmSoftlockUiPathContract.test.ts",
    "apps/web/src/lib/firstHourSoftlockUiPathContract.test.ts",
    "apps/web/src/lib/buildRescuePackagingPathContract.test.ts",
    "apps/web/src/lib/galsHbmChipletPathContract.test.ts",
    "apps/web/src/lib/booleanEndgameSoftlockPathContract.test.ts",
    "apps/web/src/lib/emptyLawDftLinkPathContract.test.ts",
    "apps/web/src/lib/electiveDensityFlightChipletPathContract.test.ts",
    "apps/web/src/lib/storeSetDominoNoisePathContract.test.ts",
    "apps/web/src/lib/rasBtbCheckpointPathContract.test.ts",
    "apps/web/src/lib/rasStoreFoundationPathContract.test.ts",
    "apps/web/src/lib/thinDomainFoundationPathContract.test.ts",
    "apps/web/src/lib/strangerExamLawPathContract.test.ts",
    "apps/web/src/lib/timingMemLinkPathContract.test.ts",
    "apps/web/src/lib/arithCoherPathStageToastContract.test.ts",
    "apps/web/src/lib/cmosCacheVmPathContract.test.ts",
    "apps/web/src/lib/deviceInterconnectPathContract.test.ts",
    "apps/web/src/lib/systemsReliabilityPathContract.test.ts",
    "apps/web/src/lib/dftTestabilityPathContract.test.ts",
    "apps/web/src/lib/archExceptionMmPathContract.test.ts",
    "apps/web/src/lib/faqCatalogCollapseMicroPathContract.test.ts",
    "apps/web/src/lib/gate2CatalogUiSocPathContract.test.ts",
    "apps/web/src/lib/pcieSerdesPlatformPathContract.test.ts",
    "apps/web/src/lib/dftReliabilityStrangerPathContract.test.ts",
    "apps/web/src/lib/securityPowerFormalPathContract.test.ts",
    "apps/web/src/lib/jtagDftSignoffPathContract.test.ts",
    "apps/web/src/lib/serdesLinkTestPathContract.test.ts",
    "apps/web/src/lib/autoOpenToolingPathContract.test.ts",
    "apps/web/src/lib/mediaMlVerifyPathContract.test.ts",
    "apps/web/src/lib/pathQuizDomainBalanceContract.test.ts",
    "apps/web/src/lib/fundamentalsCoachBalancePathContract.test.ts",
    "apps/web/src/lib/introSpineFundamentalsPathContract.test.ts",
    "apps/web/src/lib/buildingBlockFundamentalsPathContract.test.ts",
    "apps/web/src/lib/buildingBlockBlueprintLabsContract.test.ts",
    "apps/web/src/lib/ioCpuGlueBlueprintLabsContract.test.ts",
    "apps/web/src/lib/platformSystemsBlueprintLabsContract.test.ts",
    "apps/web/src/lib/verificationSystemsBlueprintLabsContract.test.ts",
    "apps/web/src/lib/embeddedSocBlueprintLabsContract.test.ts",
    "apps/web/src/lib/controllerTipLawPrefixContract.test.ts",
    "apps/web/src/lib/hostFabricSocBlueprintLabsContract.test.ts",
    "apps/web/src/lib/advancedPlatformBlueprintLabsContract.test.ts",
    "apps/web/src/lib/infraPlatformBlueprintLabsContract.test.ts",
    "apps/web/src/lib/formalToolingBlueprintLabsContract.test.ts",
    "apps/web/src/lib/fullLabAchievementCoverageContract.test.ts",
    "apps/web/src/lib/riscvSystemsWirelessRaidContract.test.ts",
    "apps/web/src/lib/sideChannelMicroDftFormalContract.test.ts",
    "apps/web/src/lib/tlbLsqIommuTeeChiContract.test.ts",
    "apps/web/src/lib/coherFabricLinkDesksContract.test.ts",
    "apps/web/src/lib/busStorageSecurityDesksContract.test.ts",
    "apps/web/src/lib/livingFundamentalsHandsOnContract.test.ts",
    "apps/web/src/lib/livingGateHandshakeLabsContract.test.ts",
    "apps/web/src/lib/livingShiftDemuxArbiterContract.test.ts",
    "apps/web/src/lib/livingComputerOrgDatapathContract.test.ts",
    "apps/web/src/lib/livingCmosLfsrSltPwmContract.test.ts",
    "apps/web/src/lib/livingOdRcaRrHazardMooreContract.test.ts",
    "apps/web/src/lib/livingXnorMealyGrayBypassContract.test.ts",
    "apps/web/src/lib/livingMemStackBranchMuxContract.test.ts",
    "apps/web/src/lib/livingCompSkidCreditPrioContract.test.ts",
    "apps/web/src/lib/livingStoreFifoJalClaRobContract.test.ts",
    "apps/web/src/lib/livingTriMajDebounceJkUartContract.test.ts",
    "apps/web/src/lib/livingBeatRstOaiDemuxIrqContract.test.ts",
    "apps/web/src/lib/livingSubEqJalrCacheFwdContract.test.ts",
    "apps/web/src/lib/livingBarrelHazFlushStoreContract.test.ts",
    "apps/web/src/lib/livingAxiMesiTlbMmioFanoutContract.test.ts",
    "apps/web/src/lib/livingGrayShiftPredBtbEccContract.test.ts",
    "apps/web/src/lib/livingNocSpiJohnsonCmosCsrContract.test.ts",
    "apps/web/src/lib/livingMretMieBusSraMesiContract.test.ts",
    "apps/web/src/lib/livingAhbCanDmaTrapReduceContract.test.ts",
    "apps/web/src/lib/livingQspiI2sWfiReduceContract.test.ts",
    "apps/web/src/lib/livingTagWayRasFenceZContract.test.ts",
    "apps/web/src/lib/livingMshrCohereSfenceGfreeContract.test.ts",
    "apps/web/src/lib/livingDramSocWdtContract.test.ts",
    "apps/web/src/lib/livingPorDftNoiseTermContract.test.ts",
    "apps/web/src/lib/livingNmiDftComboSkewContract.test.ts",
    "apps/web/src/lib/livingCmosFsmComboHystContract.test.ts",
    "apps/web/src/lib/livingSiCodingHoldContract.test.ts",
    "apps/web/src/lib/livingSocPmpPlicSatContract.test.ts",
    "apps/web/src/lib/livingEccIrqMirrorSetupContract.test.ts",
    "apps/web/src/lib/livingTrapMicroFifoContract.test.ts",
    "apps/web/src/lib/livingFifoUartSpiSretContract.test.ts",
    "apps/web/src/lib/livingAbsProtoGePassContract.test.ts",
    "apps/web/src/lib/livingMicroPipeRobContract.test.ts",
    "apps/web/src/lib/livingIsaAmoFpNormContract.test.ts",
    "apps/web/src/lib/livingAxiAbsDriveContract.test.ts",
    "apps/web/src/lib/livingMemAxiCachePteContract.test.ts",
    "apps/web/src/lib/livingInterconnectRespIdContract.test.ts",
    "apps/web/src/lib/livingMicroRenamePredictContract.test.ts",
    "apps/web/src/lib/livingAbsLevelsDriveContract.test.ts",
    "apps/web/src/lib/livingMemMesiL2PteContract.test.ts",
    "apps/web/src/lib/livingInterconnectProtBurstContract.test.ts",
    "apps/web/src/lib/livingOrgTrapPrivContract.test.ts",
    "apps/web/src/lib/livingInterconnectBridgeAttrsContract.test.ts",
    "apps/web/src/lib/livingMicroIssueLsqTageContract.test.ts",
    "apps/web/src/lib/livingCombCaseSynthContract.test.ts",
    "apps/web/src/lib/livingCmosRatioDominoContract.test.ts",
    "apps/web/src/lib/livingFsmSafeVendUartContract.test.ts",
    "apps/web/src/lib/livingSeqStaSlackContract.test.ts",
    "apps/web/src/lib/livingMemMoesiDirPteContract.test.ts",
    "apps/web/src/lib/livingOrgPrivPmpSatpContract.test.ts",
    "apps/web/src/lib/livingAbsElmoreMillerContract.test.ts",
    "apps/web/src/lib/livingIcAxiTlChiContract.test.ts",
    "apps/web/src/lib/livingMicroRobLsqTageContract.test.ts",
    "apps/web/src/lib/livingBoolConsensusQuineContract.test.ts",
    "apps/web/src/lib/livingCombCasexIfNbaContract.test.ts",
    "apps/web/src/lib/livingIcAxiTlChannelsContract.test.ts",
    "apps/web/src/lib/livingOrgTrapCsrDelegContract.test.ts",
    "apps/web/src/lib/livingMemMesiDirReplContract.test.ts",
    "apps/web/src/lib/livingMicroRobWakeAgeContract.test.ts",
    "apps/web/src/lib/livingAbsEyeIsiSsoContract.test.ts",
    "apps/web/src/lib/livingIcAxiArBurstQosContract.test.ts",
    "apps/web/src/lib/livingOrgMstatusPrivCsrContract.test.ts",
    "apps/web/src/lib/livingFsmUnreachLockCovContract.test.ts",
    "apps/web/src/lib/livingMemViptTlbFaultContract.test.ts",
    "apps/web/src/lib/livingMicroBhtStlfPregContract.test.ts",
    "apps/web/src/lib/livingIcExclArbUserContract.test.ts",
    "apps/web/src/lib/livingOrgMcauseScratchPmpContract.test.ts",
    "apps/web/src/lib/livingIcTokenReorderFifoContract.test.ts",
    "apps/web/src/lib/livingMemHugePrefDirContract.test.ts",
    "apps/web/src/lib/livingIcChiFlitNocContract.test.ts",
    "apps/web/src/lib/livingOrgMisaSatpTimerContract.test.ts",
    "apps/web/src/lib/livingCmosEffortTauDominoContract.test.ts",
    "apps/web/src/lib/livingSeqSkewScanJtagContract.test.ts",
    "apps/web/src/lib/livingIcMeshRouteTurnContract.test.ts",
    "apps/web/src/lib/livingMicroIqStqWidthContract.test.ts",
    "apps/web/src/lib/livingAbsNoiseMarginVtcContract.test.ts",
    "apps/web/src/lib/livingOrgSstatusDelegPmpContract.test.ts",
    "apps/web/src/lib/livingMemSnoopInclVictimContract.test.ts",
    "apps/web/src/lib/livingCombPrefixBoothCsaContract.test.ts",
    "apps/web/src/lib/livingIcTorusDatelineArbContract.test.ts",
    "apps/web/src/lib/livingMicroRasIttageBtbContract.test.ts",
    "apps/web/src/lib/livingOrgMieMepcSfenceContract.test.ts",
    "apps/web/src/lib/livingIcAgeMatrixCutContract.test.ts",
    "apps/web/src/lib/livingMemStridePlruMshrContract.test.ts",
    "apps/web/src/lib/livingIcQosLookaheadMcastContract.test.ts",
    "apps/web/src/lib/livingOrgMxrTwCounterContract.test.ts",
    "apps/web/src/lib/livingMicroMetaWakeCommitContract.test.ts",
    "apps/web/src/lib/livingAbsMillerEqCdrContract.test.ts",
    "apps/web/src/lib/livingBoolEspressoBddCodeContract.test.ts",
    "apps/web/src/lib/livingIcFlitXbarReorderContract.test.ts",
    "apps/web/src/lib/livingMemMesiHitumVicwContract.test.ts",
    "apps/web/src/lib/livingOrgCycleHpmTimerContract.test.ts",
    "apps/web/src/lib/livingCombWallaceBoothDivContract.test.ts",
    "apps/web/src/lib/livingMicroSqshRobPortContract.test.ts",
    "apps/web/src/lib/livingIcVcSwFlitCreditContract.test.ts",
    "apps/web/src/lib/livingMemSnoopL2MshrContract.test.ts",
    "apps/web/src/lib/livingOrgAsidPmpTrapContract.test.ts",
    "apps/web/src/lib/livingAbsGlitchMetaDriveContract.test.ts",
    "apps/web/src/lib/livingIcXyEscapeDatelineContract.test.ts",
    "apps/web/src/lib/livingMicroLsuBrCacheFwdContract.test.ts",
    "apps/web/src/lib/livingIcMinHolTurnValiantContract.test.ts",
    "apps/web/src/lib/livingOrgWfiPmpMstatusContract.test.ts",
    "apps/web/src/lib/livingMemLlscAmoHazContract.test.ts",
    "apps/web/src/lib/livingBoolConsPrimePetrickContract.test.ts",
    "apps/web/src/lib/livingSeqSetupHoldCdcContract.test.ts",
    "apps/web/src/lib/livingIcSouthEastVcWormContract.test.ts",
    "apps/web/src/lib/livingCombHaClaMuxEncContract.test.ts",
    "apps/web/src/lib/livingMicroLsqRobBypassFlushContract.test.ts",
    "apps/web/src/lib/livingOrgBneAluTrapContract.test.ts",
    "apps/web/src/lib/livingAbsOdPullHizKeepContract.test.ts",
    "apps/web/src/lib/livingMemWbufVicMshrTlbContract.test.ts",
    "apps/web/src/lib/livingIcSkidCreditQosContract.test.ts",
    "apps/web/src/lib/livingMicroWakeRenameRawBtbContract.test.ts",
    "apps/web/src/lib/livingOrgBgeCsrrFenceContract.test.ts",
    "apps/web/src/lib/livingIcRetryNackRouteTokenContract.test.ts",
    "apps/web/src/lib/livingMemWawSnoopOwnerWayContract.test.ts",
    "apps/web/src/lib/livingSeqSlackSkewMtbfLatchContract.test.ts",
    "apps/web/src/lib/livingIcBurstIdLockFanContract.test.ts",
    "apps/web/src/lib/livingOrgXoriJalrLbEbreakContract.test.ts",
    "apps/web/src/lib/livingBoolDmorgAbsorpLawsContract.test.ts",
    "apps/web/src/lib/livingCombSatEqMinClzContract.test.ts",
    "apps/web/src/lib/livingAbsNmVilFanTauContract.test.ts",
    "apps/web/src/lib/livingMicroAgeWakeStallPredContract.test.ts",
    "apps/web/src/lib/livingIcCredVcRetrySkidContract.test.ts",
    "apps/web/src/lib/livingMemTagWayLruFillContract.test.ts",
    "apps/web/src/lib/livingOrgPcImmAluTrapContract.test.ts",
    "apps/web/src/lib/livingMicroRasBtbRenCommitContract.test.ts",
    "apps/web/src/lib/livingIcFlitQosRouteAckContract.test.ts",
    "apps/web/src/lib/livingSeqHoldSetupCdcMetaContract.test.ts",
    "apps/web/src/lib/livingMemMshrTlbPrefExclContract.test.ts",
    "apps/web/src/lib/livingOrgRegDecJalAbiContract.test.ts",
    "apps/web/src/lib/livingAbsNoiseTriHystSchmittContract.test.ts",
    "apps/web/src/lib/livingIcBeatBurstIdReadyContract.test.ts",
    "apps/web/src/lib/livingCombClaRotPopLutContract.test.ts",
    "apps/web/src/lib/livingMicroLsqStqBypassRawContract.test.ts",
    "apps/web/src/lib/livingIcMergeReqArbSkidContract.test.ts",
    "apps/web/src/lib/livingOrgDivFenceEcallAddContract.test.ts",
    "apps/web/src/lib/livingBoolSopPosPrimeNandContract.test.ts",
    "apps/web/src/lib/livingMemTagWayLruMesiContract.test.ts",
    "apps/web/src/lib/livingFsmMooreMealyOnehotJkContract.test.ts",
    "apps/web/src/lib/livingIcBeatBurstCredLockContract.test.ts",
    "apps/web/src/lib/livingMaPredFlushStallHazContract.test.ts",
    "apps/web/src/lib/livingOrgPcImmAluBeqLwContract.test.ts",
    "apps/web/src/lib/livingSeqSetupHoldSkewMetaContract.test.ts",
    "apps/web/src/lib/livingAbsNoiseGlitchTriOdContract.test.ts",
    "apps/web/src/lib/livingMemTagWayLruMesi2Contract.test.ts",
    "apps/web/src/lib/livingIcTokenRouteHopTurnContract.test.ts",
    "apps/web/src/lib/livingCmosNmosPmosPassRatioContract.test.ts",
    "apps/web/src/lib/microarchPathDepthContract.test.ts",
    "apps/web/src/lib/oooPathStoreFaqContract.test.ts",
    "apps/web/src/lib/ilpSimdAtomicPathFaqContract.test.ts",
    "apps/web/src/lib/ilpSimdExtendedPathContract.test.ts",
    "apps/web/src/lib/tournamentVliwStoreFaqPrefsContract.test.ts",
    "apps/web/src/lib/cacheBranchPathDepthContract.test.ts",
    "apps/web/src/lib/cacheBranchFaqStoreCoverageContract.test.ts",
    "apps/web/src/lib/moesiWriteAllocPathContract.test.ts",
    "apps/web/src/lib/pipelineHazardPathDepthContract.test.ts",
    "apps/web/src/lib/foundationBalancePathDepthContract.test.ts",
    "apps/web/src/lib/staDftCacheOrgPathContract.test.ts",
    "apps/web/src/lib/powerDftCacheSharePathContract.test.ts",
    "apps/web/src/lib/coreMitFaqCompactPathContract.test.ts",
    "apps/web/src/lib/strangerFaqSharedFooterContract.test.ts",
    "apps/web/src/lib/livingGuideLawPrefixContract.test.ts",
    "apps/web/src/lib/mtbfIoArithPathContract.test.ts",
    "apps/web/src/lib/ffResetIoPathOnboardContract.test.ts",
    "apps/web/src/lib/cmosLatchClockMicroPathContract.test.ts",
    "apps/web/src/lib/logicalEffortTagePathContract.test.ts",
    "apps/web/src/lib/fo4ElmoreOcvPathContract.test.ts",
    "apps/web/src/lib/reliabilitySoftlockStrangerPathContract.test.ts",
    "apps/web/src/lib/adcDacMemoryIoPathContract.test.ts",
    "apps/web/src/lib/specialtyBlueprintFreepassContract.test.ts",
    "apps/web/src/lib/storeSpecialtyElectivePitchContract.test.ts",
    "apps/web/src/lib/desktopSupportFaqSpecialtyDepthContract.test.ts",
    "apps/web/src/lib/specialtyAchievementElectiveContract.test.ts",
    "apps/web/src/lib/achievementsFaqSpecialtyMasteryContract.test.ts",
    "apps/web/src/lib/supportFaqProgressLocalFirstDepthContract.test.ts",
    "apps/web/src/lib/blueprintExplainLawPrefixContract.test.ts",
    "apps/web/src/lib/scaleLadderLawLivingContract.test.ts",
    "apps/web/src/lib/analyticsStatusRailLawPrefixContract.test.ts",
    "apps/web/src/lib/certSpineEmptyFreepassContract.test.ts",
    "apps/web/src/lib/stageBeatNarrativeContract.test.ts",
    "apps/web/src/lib/jkFfSpineContract.test.ts",
    "apps/web/src/lib/srNorSpineContract.test.ts",
    "apps/web/src/lib/ring3SpineContract.test.ts",
    "apps/web/src/lib/shipChecklistSoftwareContract.test.ts",
    "apps/web/src/lib/deckPreflightStampPresentContract.test.ts",
    "apps/web/src/lib/storeCapsuleCopyGatesContract.test.ts",
    "apps/web/src/lib/starlarkXnorContract.test.ts",
    "apps/web/src/lib/rustXnorSimContract.test.ts",
    "apps/web/src/lib/labCoachStatusI18nContract.test.ts",
    "apps/web/src/lib/labCoachChipFaceContract.test.ts",
    "apps/web/src/lib/labCoachStatusFaceContract.test.ts",
    "apps/web/src/lib/coachLocaleCompleteContract.test.ts",
    "apps/web/src/lib/effectivePredHardlineContract.test.ts",
    "apps/web/src/lib/firstThirty.test.ts",
    "apps/web/src/lib/quizPromptI18nContract.test.ts",
    "apps/web/src/lib/foundryMasteryI18nContract.test.ts",
    "apps/web/src/lib/strangerPanelTemplateContract.test.ts",
    "apps/web/src/lib/achievementLocalePackContract.test.ts",
    "apps/web/src/lib/achievementMapParityContract.test.ts",
    "apps/web/src/lib/storeCapsuleChecklistContract.test.ts",
    "apps/web/src/lib/shipChecklistContract.test.ts",
    "apps/web/src/lib/pauseSupportFaqTipContract.test.ts",
    "apps/web/src/lib/deckSoakSupportFaqContract.test.ts",
    "apps/web/src/lib/i18nHomePtParityContract.test.ts",
    "apps/web/src/lib/i18nCatalogParityContract.test.ts",
    "apps/web/src/lib/lockGenericI18nContract.test.ts",
    "apps/web/src/lib/quizSupportTipContract.test.ts",
    "apps/web/src/lib/storeCapsuleSupportFaqContract.test.ts",
    "apps/web/src/lib/examFailSupportFaqContract.test.ts",
    "apps/web/src/lib/crashSupportFaqTipContract.test.ts",
    "apps/web/src/lib/steamPackNoteShipCheckContract.test.ts",
    "apps/web/src/lib/supportFaqDepotInAppNoteContract.test.ts",
    "apps/web/src/lib/steamShipCheckScriptContract.test.ts",
    "apps/web/src/lib/supportFaqMitLoopContract.test.ts",
    "apps/web/src/lib/strangerPanelMitLoopContract.test.ts",
    "apps/web/src/lib/soakSigningMitLoopContract.test.ts",
    "apps/web/src/lib/achievementsDisplaySyncContract.test.ts",
    "apps/web/src/lib/steamPackNoteHonestyContract.test.ts",
    "apps/web/src/lib/steamVdfAppIdHonestyContract.test.ts",
    "apps/web/src/lib/electronBuilderIdentityHonestyContract.test.ts",
    "apps/web/src/lib/homeSteamCtaI18nContract.test.ts",
    "apps/web/src/lib/steamEnvExampleHonestyContract.test.ts",
    "apps/web/src/lib/setupAppIdDocHonestyContract.test.ts",
    "apps/web/src/lib/foundryFloorI18nContract.test.ts",
    "apps/web/src/lib/lensCoachLoanwordI18nContract.test.ts",
    "apps/web/src/lib/setSteamAppIdScriptHonestyContract.test.ts",
    "apps/web/src/lib/softlockResetLoanwordI18nContract.test.ts",
    "apps/web/src/lib/packageSteamScriptsHonestyContract.test.ts",
    "apps/web/src/lib/privacyCrashTipI18nContract.test.ts",
    "apps/web/src/lib/ciSteamGateHonestyContract.test.ts",
    "apps/web/src/lib/homeNetsRunI18nContract.test.ts",
    "apps/web/src/lib/coreLabFailI18nContract.test.ts",
    "apps/web/src/lib/questArchFactoriesI18nContract.test.ts",
    "apps/web/src/lib/logicCraftStageI18nContract.test.ts",
    "apps/web/src/lib/bossFinaleI18nContract.test.ts",
    "apps/web/src/lib/blueprintTrackVerbI18nContract.test.ts",
    "apps/web/src/lib/hardlineHazardI18nContract.test.ts",
    "apps/web/src/lib/demoHazardBlueprintI18nContract.test.ts",
    "apps/web/src/lib/seedIsaChromeI18nContract.test.ts",
    "apps/web/src/lib/ioNetlistMissaoI18nContract.test.ts",
    "apps/web/src/lib/wireShortcutCoachI18nContract.test.ts",
    "apps/web/src/lib/canvasFanoutI18nContract.test.ts",
    "apps/web/src/lib/spineEixoI18nContract.test.ts",
    "apps/web/src/lib/loopQuenteWireUnitI18nContract.test.ts",
    "apps/web/src/lib/emptyEndgameCopyI18nContract.test.ts",
    "apps/web/src/lib/coachToastSpineCanvasI18nContract.test.ts",
    "apps/web/src/lib/rootReadmeSteamBarContract.test.ts",
    "apps/web/src/lib/foundryReadinessDocContract.test.ts",
    "apps/web/src/lib/releaseScorecardContract.test.ts",
    "apps/web/src/lib/freePlayHintI18nContract.test.ts",
    "apps/web/src/lib/ciSteamSpineContract.test.ts",
    "apps/web/src/lib/logisimImportReportI18nContract.test.ts",
    "apps/web/src/lib/predShiftSuggestI18nContract.test.ts",
    "apps/web/src/lib/supportFaqInAppContract.test.ts",
    "apps/web/src/lib/supportFaqCollapsedContract.test.ts",
    "apps/web/src/lib/supportFaqDocsCollapsedContract.test.ts",
    "apps/web/src/lib/pauseOpensSupportFaqContract.test.ts",
    "apps/web/src/lib/menuResetViaSupportContract.test.ts",
    "apps/web/src/lib/menuSoftlockHelpLabelContract.test.ts",
    "apps/web/src/lib/homeResetOpensSupportContract.test.ts",
    "apps/web/src/lib/resetConfirmSupportCopyContract.test.ts",
    "apps/web/src/lib/supportFaqHomeOrderContract.test.ts",
    "apps/web/src/lib/homeSupportHashContract.test.ts",
    "apps/web/src/lib/supportHashEntryPointsContract.test.ts",
    "apps/web/src/lib/supportFaqSettingsOrderContract.test.ts",
    "apps/web/src/lib/settingsSupportCrossLinkContract.test.ts",
    "apps/web/src/lib/welcomeFreeplaySupportPointerContract.test.ts",
    "apps/web/src/lib/supportFaqAchievementsLanguageContract.test.ts",
    "apps/web/src/lib/examPrivacySupportPointerContract.test.ts",
    "apps/web/src/lib/deckComfortSupportFaqContract.test.ts",
    "apps/web/src/lib/pathChoiceSupportPointerContract.test.ts",
    "apps/web/src/lib/offlinePracticeSupportPointerContract.test.ts",
    "apps/web/src/lib/signingShipCheckContract.test.ts",
    "apps/web/src/lib/crashBackupFailSupportPointerContract.test.ts",
    "apps/web/src/lib/achievementsPathResetSupportPointerContract.test.ts",
    "apps/web/src/lib/delayedPathPlaytimeSupportPointerContract.test.ts",
    "apps/web/src/lib/spineLiveFaceSupportPointerContract.test.ts",
    "apps/web/src/lib/certCompleteSupportPointerContract.test.ts",
    "apps/web/src/lib/steamMitQualityBarSnapshotContract.test.ts",
    "apps/web/src/lib/steamReadmeShipPathContract.test.ts",
    "apps/web/src/lib/setSteamAppIdDisplayPackContract.test.ts",
    "apps/web/src/lib/achievementToastBlurbContract.test.ts",
  ];
  const softOk = softContracts.filter((p) => exists(p));
  if (softOk.length === softContracts.length) {
    ok.push(`stranger-quality contracts ${softOk.length}/${softContracts.length}`);
  } else {
    warnings.push(
      `stranger-quality contracts ${softOk.length}/${softContracts.length} (missing ${softContracts
        .filter((p) => !exists(p))
        .map((p) => p.split("/").pop())
        .join(", ")})`,
    );
  }

  // Living-spine MIT softlock pack (coach coverage / freepass / CODE body / fail coaches)
  const livingSpinePack = [
    "apps/web/src/lib/livingSpineCoachCoverageContract.test.ts",
    "apps/web/src/lib/livingSpineFailCoachContract.test.ts",
    "apps/web/src/lib/livingPathEmptyFreepassContract.test.ts",
    "apps/web/src/lib/codeLabBodyFreepassContract.test.ts",
    "apps/web/src/lib/codeCoachFailI18nContract.test.ts",
    "apps/web/src/lib/remainingSpineCoachContract.test.ts",
    "apps/web/src/lib/softlockBeatTipContract.test.ts",
  ];
  const livingOk = livingSpinePack.filter((p) => exists(p));
  if (livingOk.length === livingSpinePack.length) {
    ok.push(`living-spine MIT softlock pack ${livingOk.length}/${livingSpinePack.length}`);
  } else {
    warnings.push(
      `living-spine MIT softlock pack ${livingOk.length}/${livingSpinePack.length} (missing ${livingSpinePack
        .filter((p) => !exists(p))
        .map((p) => p.split("/").pop())
        .join(", ")})`,
    );
  }
  // All lab *Coach.ts modules must be locale-aware (MIT BR dock)
  try {
    const coachFiles = readdirSync(join(root, "apps/web/src/lib")).filter((n) =>
      n.endsWith("Coach.ts"),
    );
    const noLoc = [];
    for (const name of coachFiles) {
      const src = read(`apps/web/src/lib/${name}`);
      if (!/LocaleId|locale\?:|from "\.\/i18n"/.test(src)) noLoc.push(name);
    }
    if (coachFiles.length >= 30 && noLoc.length === 0) {
      ok.push(`lab coaches locale-complete ${coachFiles.length}/${coachFiles.length}`);
    } else if (noLoc.length) {
      warnings.push(`coaches missing locale: ${noLoc.slice(0, 8).join(", ")}`);
    } else if (coachFiles.length < 30) {
      warnings.push(`only ${coachFiles.length} coach modules found`);
    }
  } catch (e) {
    warnings.push("coach locale scan failed: " + e.message);
  }

  const certSpinePack = [
    "apps/web/src/lib/certSpineEmptyFreepassContract.test.ts",
    "apps/web/src/lib/certSpineFailCoachContract.test.ts",
    "apps/web/src/lib/labPathBlueprintRigorContract.test.ts",
  ];
  const certOk = certSpinePack.filter((p) => exists(p));
  if (certOk.length === certSpinePack.length) {
    ok.push(`cert spine MIT pack ${certOk.length}/${certOk.length}`);
  } else {
    warnings.push(`cert spine MIT pack ${certOk.length}/${certSpinePack.length}`);
  }

  // Lab coach status funnel must not scatter props.onStatus

  const postCertPack = [
    "apps/web/src/lib/pathQuizFreepassContract.test.ts",
    "apps/web/src/lib/practiceQuizMinPhraseContract.test.ts",
    "apps/web/src/lib/welcomeMitPredictContract.test.ts",
    "apps/web/src/lib/demandDialOptionalInviteContract.test.ts",
    "apps/web/src/lib/quizGlueFreepassContract.test.ts",
    "apps/web/src/lib/agentProposalSafetyI18nContract.test.ts",
  ];
  const postOk = postCertPack.filter((p) => exists(p));
  if (postOk.length === postCertPack.length) {
    ok.push(`post-cert MIT pack ${postOk.length}/${postCertPack.length}`);
  } else {
    warnings.push(
      `post-cert MIT pack ${postOk.length}/${postCertPack.length} (missing ${postCertPack
        .filter((p) => !exists(p))
        .map((p) => p.split("/").pop())
        .join(", ")})`,
    );
  }

  try {
    const dock = read("apps/web/src/editor/LabCoachDock.tsx");
    const onStatusSites = (dock.match(/props\.onStatus/g) || []).length;
    if (onStatusSites === 1 && dock.includes("localizeCoachFace(m, localeId())")) {
      ok.push("lab coach status funnel localized");
    } else if (onStatusSites > 1) {
      warnings.push(`lab coach onStatus sites = ${onStatusSites} (want 1 funnel)`);
    }
  } catch {
    /* optional */
  }
  if (exists("apps/web/docs/SOAK_PROTOCOL.md")) ok.push("web SOAK_PROTOCOL pointer present");
  if (exists("apps/desktop/steam/SETUP_APPID.md")) ok.push("SETUP_APPID honesty doc present");
} catch (e) {
  warnings.push("pedagogy coverage check failed: " + e.message);
}

if (!blockers.some((b) => /AppID/i.test(b))) {
  /* AppID clear — still need human gates */
}
next.push("Human Deck 2h soak + stranger panel (N≥10) before any 90%+ claim");

// Root pnpm steam:ship-check convenience
try {
  const pkg = JSON.parse(read("package.json"));
  const cmd = pkg.scripts?.["steam:ship-check"] || "";
  if (/gate1-smoke/.test(cmd) && /steam-readiness/.test(cmd) && /deck-preflight/.test(cmd)) {
    ok.push("pnpm steam:ship-check script present");
  } else if (cmd) {
    warnings.push("steam:ship-check script incomplete");
  }
} catch {
  /* optional */
}

try {
  if (exists("docs/CIRCUIT_FOUNDRY_READINESS.md")) {
    const fr = read("docs/CIRCUIT_FOUNDRY_READINESS.md");
    if (/steam:ship-check/.test(fr) && /not MIT credit/i.test(fr)) {
      ok.push("foundry readiness doc links ship-check + MIT disclaimer");
    } else {
      warnings.push("foundry readiness doc missing ship-check or MIT disclaimer");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("docs/release-scorecard.md")) {
    const sc = read("docs/release-scorecard.md");
    if (/not started/.test(sc) && /M1 Editor Core/.test(sc) && !/\*\*done\*\*/.test(sc)) {
      warnings.push("release-scorecard.md still lists milestones as not started");
    } else if (/steam:ship-check|gate1:smoke/.test(sc) && /STRANGER_PANEL|human only/i.test(sc)) {
      ok.push("release-scorecard.md reflects product + Steam honesty");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists(".github/workflows/ci.yml")) {
    const ci = read(".github/workflows/ci.yml");
    const runs = [...ci.matchAll(/^\s*-?\s*run:\s*(.+)$/gm)].map((m) => m[1].trim());
    const hasSpine = runs.some((r) => r === "pnpm spine:smoke");
    const hasSteam = runs.some((r) => r === "pnpm steam:readiness");
    const hasStrict = runs.some((r) => r.includes("steam:readiness:strict"));
    if (hasSpine && hasSteam && !hasStrict) {
      ok.push("CI runs spine:smoke + non-strict steam:readiness");
    } else {
      warnings.push("CI missing spine:smoke or non-strict steam:readiness");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/web/src/pages/HomePage.tsx")) {
    const home = read("apps/web/src/pages/HomePage.tsx");
    if (/data-home-support/.test(home) && /supportFaqItems/.test(home)) {
      ok.push("home support FAQ teaser present");
    } else {
      warnings.push("home missing support FAQ teaser");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/web/docs/STEAM_MIT_QUALITY_BAR.md")) {
    const qb = read("apps/web/docs/STEAM_MIT_QUALITY_BAR.md");
    if (
      /(?:9[0-9]\d+|1[0-9]{3})\+/.test(qb) &&
      /(?:1[6-9][0-9]\d|20\d{2})\+/.test(qb) &&
      /[4-9]\d{2}\+/.test(qb) &&
      /readyForNinetyPlusClaim/.test(qb) &&
      /In-app support FAQ|supportFaqInAppContract/.test(qb) &&
      /Make Chip|Living Device/.test(qb)
    ) {
      ok.push("STEAM_MIT quality bar snapshot current");
    } else {
      warnings.push("STEAM_MIT quality bar snapshot stale vs automated spine");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/README.md")) {
    const rm = read("apps/desktop/steam/README.md");
    if (
      /steam:ship-check/.test(rm) &&
      /SHIP_CHECKLIST/.test(rm) &&
      /data-home-support|In-app FAQ/i.test(rm)
    ) {
      ok.push("steam README ship-check + in-app FAQ path");
    } else {
      warnings.push("steam README missing ship-check or in-app FAQ");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("README.md")) {
    const rr = read("README.md");
    if (/steam:ship-check/.test(rr) && /SUPPORT_FAQ/.test(rr) && /In-app|in-app/.test(rr)) {
      ok.push("root README support FAQ + ship-check");
    } else {
      warnings.push("root README missing support FAQ or ship-check");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/SHIP_CHECKLIST.md")) {
    const sh = read("apps/desktop/steam/SHIP_CHECKLIST.md");
    if (
      /steam:ship-check/.test(sh) &&
      /data-home-support/.test(sh) &&
      /data-settings-support/.test(sh)
    ) {
      ok.push("SHIP_CHECKLIST in-app FAQ + ship-check");
    } else {
      warnings.push("SHIP_CHECKLIST missing in-app FAQ markers");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/STRANGER_PANEL.csv")) {
    const csv = read("apps/desktop/steam/STRANGER_PANEL.csv");
    if (/found_support_faq/.test(csv) && /critical_softlock/.test(csv)) {
      ok.push("stranger panel CSV tracks Support FAQ find");
    } else {
      warnings.push("stranger panel CSV missing found_support_faq");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/SUPPORT_FAQ.md")) {
    const faq = read("apps/desktop/steam/SUPPORT_FAQ.md");
    if (/Also in-app|in-app/i.test(faq) && /Support/i.test(faq)) {
      ok.push("SUPPORT_FAQ.md notes in-app Support surface");
    } else {
      warnings.push("SUPPORT_FAQ.md missing in-app Support note");
    }
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/SETUP_APPID.md")) {
    const su = read("apps/desktop/steam/SETUP_APPID.md");
    if (/steam:ship-check/.test(su)) ok.push("SETUP_APPID.md links steam:ship-check");
    else warnings.push("SETUP_APPID.md missing steam:ship-check");
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/SIGNING.md")) {
    const sg = read("apps/desktop/steam/SIGNING.md");
    if (/steam:ship-check/.test(sg)) ok.push("SIGNING.md links steam:ship-check");
    else warnings.push("SIGNING.md missing steam:ship-check");
  }
} catch {
  /* optional */
}

try {
  if (exists("apps/desktop/steam/ENV.example")) {
    const ev = read("apps/desktop/steam/ENV.example");
    if (/steam:ship-check/.test(ev) && /VITE_STEAM_APP_ID/.test(ev)) {
      ok.push("ENV.example documents AppID + ship-check");
    } else {
      warnings.push("ENV.example missing ship-check or VITE_STEAM_APP_ID");
    }
  }
} catch {
  /* optional */
}
const report = {
  ts: new Date().toISOString(),
  appId,
  achievementMappings: mapCount,
  readyForPublicDepot: blockers.length === 0,
  readyForNinetyPlusClaim: false, // always false until humans sign soak — never auto-claim
  blockers,
  warnings,
  ok,
  humanGates,
  next,
  note: "Human Deck/stranger 2h soak still required before 90%+ review claims. readyForNinetyPlusClaim stays false in automation.",
};
const outDir = join(root, ".local");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "steam-readiness.json"), JSON.stringify(report, null, 2));

console.log("Signal Foundry · Steam readiness");
for (const x of ok) console.log("  OK   ", x);
for (const x of warnings) console.log("  WARN ", x);
for (const x of blockers) console.log("  BLOCK", x);
if (next.length) {
  console.log("Next:");
  for (const x of next) console.log("  →", x);
}
console.log(
  report.readyForPublicDepot
    ? "Depot gates: CLEAR (signing/soak still human — 90%+ NOT claimable yet)"
    : "Depot gates: BLOCKED",
);
console.log("90%+ claim gate: NOT CLEAR (human soak required)");
console.log("Wrote .local/steam-readiness.json");

if (strict && blockers.length) process.exit(2);
