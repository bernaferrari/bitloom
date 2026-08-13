import { For, Show } from "solid-js";
import { Portal } from "solid-js/web";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { ACHIEVEMENTS } from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { availableLocales, t, type LocaleId } from "../lib/i18n";
import { applyLocalBackup, downloadLocalBackup, parseBackupJson } from "../lib/localBackup";
import { formatPlaytime } from "../lib/playtime";
import { gate2TransferCatalog, supportFaqItems } from "../lib/supportFaq";
import { SOFTLOCK_STRANGER_LAW, SOFTLOCK_STRANGER_TIP } from "../lib/softlockRecovery";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";

type UiScale = "100" | "115" | "130" | "150";
type SupportTopic = "deck" | "crash" | "softlock";

export type StudioSettingsPanelProps = {
  open: boolean;
  locale: LocaleId;
  getBackupProject: () => ProjectDocument;
  desktopInfo: { version?: string; platform?: string; name?: string } | null;
  playMs: number;
  supportOpen: boolean;
  unlockedAchievements: readonly string[];
  cleanMode: boolean;
  performanceMode: boolean;
  stayOnClear: boolean;
  reduceMotion: boolean;
  muted: boolean;
  deckMode: boolean;
  uiScale: UiScale;
  onClose: () => void;
  onSupportOpenChange: (open: boolean) => void;
  onOpenSupport: (topic: SupportTopic) => void;
  onCleanModeChange: (enabled: boolean) => void;
  onPerformanceModeChange: (enabled: boolean) => void;
  onStayOnClearChange: (enabled: boolean) => void;
  onReduceMotionChange: (enabled: boolean) => void;
  onMutedChange: (enabled: boolean) => void;
  onDeckModeChange: (enabled: boolean) => void;
  onUiScaleChange: (scale: UiScale) => void;
  onLocaleChange: (locale: LocaleId) => void;
  onStatus: (message: string) => void;
  onResetCertification: () => void;
  onResetProgress: () => void;
  onResetProgressAndPrefs: () => void;
  onResetAll: () => void;
};

type PreferenceProps = {
  label: string;
  checked: boolean;
  dataAttribute: string;
  onChange: (checked: boolean) => void;
};

function Preference(props: PreferenceProps) {
  return (
    <label class="mt-2 flex items-center gap-2 text-[12px]">
      <input
        type="checkbox"
        checked={props.checked}
        ref={(element) => element.setAttribute(props.dataAttribute, "")}
        onChange={(event) => props.onChange(event.currentTarget.checked)}
      />
      {props.label}
    </label>
  );
}

export function StudioSettingsPanel(props: StudioSettingsPanelProps) {
  let panel: HTMLDivElement | undefined;
  let closeButton: HTMLButtonElement | undefined;
  const locale = () => props.locale;
  const focusOwner = createDialogFocusOwner({
    open: () => props.open,
    container: () => panel,
    initialFocus: () => closeButton,
    onEscape: props.onClose,
  });

  const downloadBackup = () => {
    try {
      downloadLocalBackup(props.getBackupProject());
      props.onStatus(t("settings.backupOk", locale()));
    } catch {
      props.onStatus(t("settings.backupFail", locale()));
    }
  };

  const restoreBackup = async (file: File) => {
    try {
      const result = applyLocalBackup(parseBackupJson(await file.text()));
      if (!result.ok) throw new Error(result.error || t("status.restoreFailed", locale()));
      props.onStatus(t("status.backupRestored", locale()));
      location.reload();
    } catch {
      props.onStatus(t("status.restoreFailed", locale()));
    }
  };

  return (
    <Show when={props.open}>
      <Portal>
      <div
        ref={panel}
        class="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4"
        data-settings-panel
        role="dialog"
        aria-modal="true"
        aria-label={t("settings.aria", locale())}
        tabIndex={-1}
        onClick={(event) => event.target === event.currentTarget && props.onClose()}
        onKeyDown={focusOwner.onKeyDown}
      >
        <div class="max-h-[85vh] w-full max-w-md overflow-auto rounded-2xl border border-border/80 bg-card p-4 shadow-2xl" role="document">
          <div class="sticky top-0 z-10 -mx-1 flex items-start justify-between gap-2 bg-card px-1 pb-2">
            <div>
              <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.studio", locale())}</div>
              <h2 class="text-lg font-650 tracking-normal">{t("settings.title", locale())}</h2>
              <div class="mt-0.5 font-mono text-[12px] text-muted-foreground" data-app-version>
                Signal Foundry v0.1.0
                {props.desktopInfo
                  ? ` · ${props.desktopInfo.name ?? "desktop"} ${props.desktopInfo.version ?? ""} (${props.desktopInfo.platform ?? ""})`
                  : t("settings.web", locale())}
              </div>
            </div>
            <button ref={closeButton} type="button" class="cs-btn cs-btn--sm" data-settings-close onClick={props.onClose} aria-label={t("settings.closeAria", locale())}>
              {t("settings.close", locale())}
            </button>
          </div>

          <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-keymap-card>
            <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.keyboard", locale())}</div>
            <ul class="mt-2 space-y-1 font-mono text-[12px] text-foreground/90">
              <li>V {t("settings.keymap.move", locale())} · W {t("settings.keymap.wire", locale())} · Q {t("settings.keymap.placeLast", locale())}</li>
              <li>/ or P {t("settings.keymap.palette", locale())} · R {t("settings.keymap.run", locale())} · F8 {t("settings.keymap.freeze", locale())}</li>
              <li>⌘Z {t("settings.keymap.undo", locale())} · ⇧⌘Z {t("settings.keymap.redo", locale())} · ⌘Enter {t("settings.keymap.test", locale())}</li>
              <li>Space {t("settings.keymap.pan", locale())} · Esc {t("settings.keymap.cancel", locale())} · ? {t("settings.keymap.thisHelp", locale())}</li>
              <li class="text-muted-foreground">{t("settings.keymap.controller", locale())}</li>
            </ul>
          </div>

          <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-studio-playtime>
            <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.playtime", locale())}</div>
            <div class="mt-1 text-[12px] text-foreground/90" data-playtime-value>{formatPlaytime(props.playMs)}</div>
            <p class="mt-1 text-[12px] text-muted-foreground">{t("settings.playtimeHint", locale())}</p>
          </div>

          <details
            class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3"
            data-settings-support
            open={props.supportOpen ? true : undefined}
            onToggle={(event) => props.onSupportOpenChange(event.currentTarget.open)}
          >
            <summary class="cursor-pointer list-none">
              <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.support", locale())}</div>
              <p class="mt-1 text-[12px] leading-snug text-muted-foreground">{t("settings.supportBlurb", locale())}</p>
              <p class="mt-1 text-[12px] font-600 text-sky-200/90" data-settings-support-open-hint>{t("settings.supportOpen", locale())}</p>
            </summary>
            <ul class="mt-2 space-y-2" data-settings-support-list>
              <For each={supportFaqItems(locale())}>
                {(item) => (
                  <li class="rounded-lg border border-border/50 bg-background/40 px-2.5 py-2" data-support-faq={item.id}>
                    <div class="text-[12px] font-650 leading-snug" data-support-q>{item.q}</div>
                    <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground" data-support-a>{item.a}</div>
                    <Show when={item.id === "mit"}>
                      <details class="mt-2 rounded-md border border-sky-500/25 bg-sky-950/20 px-2 py-1.5" data-settings-support-gate2-catalog>
                        <summary class="cursor-pointer list-none text-[12px] font-650 text-sky-200/95">{t("support.gate2CatalogOpen", locale())}</summary>
                        <p class="mt-1.5 whitespace-pre-wrap text-[12px] leading-snug text-sky-100/85">{gate2TransferCatalog(locale())}</p>
                      </details>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </details>

          <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3">
            <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
              {t("settings.achievements", locale())} {props.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </div>
            <ul class="mt-2 max-h-40 space-y-1 overflow-auto text-[12px]">
              <For each={ACHIEVEMENTS}>
                {(achievement) => (
                  <li class="flex items-center gap-1.5" classList={{ "opacity-40": !props.unlockedAchievements.includes(achievement.id) }}>
                    <span class="w-4 text-center">{achievement.icon}</span>
                    <span class="font-600">{achievementCopy(achievement.id, locale(), achievement).title}</span>
                  </li>
                )}
              </For>
            </ul>
          </div>

          <Preference label={t("settings.cleanMode", locale())} checked={props.cleanMode} dataAttribute="data-settings-clean" onChange={props.onCleanModeChange} />
          <Preference label={t("settings.perfMode", locale())} checked={props.performanceMode} dataAttribute="data-settings-perf" onChange={props.onPerformanceModeChange} />
          <Preference label={t("settings.stayOnClear", locale())} checked={props.stayOnClear} dataAttribute="data-settings-stay-clear" onChange={props.onStayOnClearChange} />
          <Preference label={t("settings.reduceMotion", locale())} checked={props.reduceMotion} dataAttribute="data-settings-reduce-motion" onChange={props.onReduceMotionChange} />
          <Preference label={t("settings.mute", locale())} checked={props.muted} dataAttribute="data-settings-mute" onChange={props.onMutedChange} />
          <Preference label={t("settings.deck", locale())} checked={props.deckMode} dataAttribute="data-settings-deck" onChange={props.onDeckModeChange} />

          <div class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug" data-settings-studio-tip>
            <div class="font-650 opacity-90" data-settings-studio-tip-goal>{t("settings.studioTipGoal", locale())}</div>
            <div class="opacity-85" data-settings-studio-tip-blurb>{t("settings.studioTipBlurb", locale())}</div>
            <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-settings-studio-tip-support-faq onClick={() => props.onOpenSupport("deck")}>
              {t("settings.studioTipSupport", locale())}
            </button>
          </div>
          <div class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug" data-settings-deck-tip>
            <div class="font-650 opacity-90">{t("settings.deckTipGoal", locale())}</div>
            <div class="opacity-85">{t("settings.deckTipBlurb", locale())}</div>
            <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-settings-deck-tip-support-faq onClick={() => props.onOpenSupport("deck")}>
              {t("settings.deckTipSupport", locale())}
            </button>
          </div>
          <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-cloud-disclaimer>{t("settings.cloud", locale())}</p>

          <div class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug" data-settings-backup-tip>
            <div class="font-650 opacity-90" data-settings-backup-tip-goal>{t("settings.backupTipGoal", locale())}</div>
            <div class="opacity-85" data-settings-backup-tip-blurb>{t("settings.backupTipBlurb", locale())}</div>
            <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-settings-backup-tip-support-faq onClick={() => props.onOpenSupport("crash")}>
              {t("settings.backupTipSupport", locale())}
            </button>
          </div>
          <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-backup-export onClick={downloadBackup}>
            {t("settings.downloadBackup", locale())}
          </button>
          <label class="cs-btn cs-btn--sm mt-2 w-full cursor-pointer text-center" data-backup-import>
            {t("studio.restoreLocalBackup", locale())}
            <input
              type="file"
              accept="application/json,.json"
              class="hidden"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void restoreBackup(file);
              }}
            />
          </label>
          <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-reset-progress onClick={props.onResetCertification}>
            {t("status.resetProgressSoft", locale())}
          </button>

          <div class="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3" data-settings-reset-progress data-settings-softlock>
            <div class="text-[12px] font-700 uppercase tracking-wide text-amber-200/90">{t("settings.softlock", locale())}</div>
            <p class="mt-1 text-[12px] leading-snug text-muted-foreground">{t("settings.softlockBlurb", locale())}</p>
            <div class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[12px] leading-snug" data-settings-softlock-tip>
              <div class="font-650 opacity-90">{t("settings.softlockTipGoal", locale())}</div>
              <div class="opacity-85">{t("settings.softlockTipBlurb", locale())}</div>
              <div class="opacity-80" data-softlock-stranger-tip>{SOFTLOCK_STRANGER_TIP}</div>
              <div class="opacity-75" data-softlock-stranger-law>{SOFTLOCK_STRANGER_LAW}</div>
              <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-settings-softlock-tip-support-faq onClick={() => props.onOpenSupport("softlock")}>
                {t("settings.softlockTipSupport", locale())}
              </button>
            </div>
            <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-settings-reset-btn onClick={props.onResetProgress}>
              {t("settings.softlockBtn", locale())}
            </button>
            <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-settings-reset-prefs-btn onClick={props.onResetProgressAndPrefs}>
              {t("settings.softlockPrefsBtn", locale())}
            </button>
          </div>

          <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-settings-locale>
            <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.language", locale())}</div>
            <select class="mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-[12px]" data-locale-select value={locale()} onChange={(event) => props.onLocaleChange(event.currentTarget.value as LocaleId)}>
              <For each={availableLocales()}>{(item) => <option value={item.id}>{item.label}</option>}</For>
            </select>
          </div>
          <label class="mt-3 block text-[12px]">
            <span class="text-muted-foreground">{t("settings.uiScale", locale())}</span>
            <select class="mt-1 w-full rounded-lg border border-border bg-black/30 px-2 py-1.5 text-[12px]" data-ui-scale-select value={props.uiScale} onChange={(event) => props.onUiScaleChange(event.currentTarget.value as UiScale)}>
              <option value="100">100% — default</option>
              <option value="115">115% — comfortable</option>
              <option value="130">130% — Big Picture</option>
              <option value="150">150% — couch / TV / arm length</option>
            </select>
            <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-ui-scale-tip>{t("settings.uiScaleTip", locale())}</p>
            <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-ui-scale-tip-support-faq onClick={() => props.onOpenSupport("deck")}>
              {t("settings.uiScaleSupport", locale())}
            </button>
          </label>
          <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-privacy-note>
            Crash notes stay on this device. Nothing is uploaded unless you share it.
          </p>
          <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-privacy-tip>{t("settings.privacyTip", locale())}</p>
          <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-privacy-tip-support-faq onClick={() => props.onOpenSupport("softlock")}>
            {t("settings.privacySupport", locale())}
          </button>
          <button type="button" class="cs-btn cs-btn--sm mt-3 w-full text-rose-100" onClick={props.onResetAll}>
            {t("studio.resetProgress", locale())}
          </button>
          <p class="mt-2 text-[12px] text-muted-foreground">{t("share.localOnlySteam", locale())}</p>
        </div>
      </div>
      </Portal>
    </Show>
  );
}
