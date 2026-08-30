import type { JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { StudioSettingsFormAchievements } from "./StudioSettingsFormAchievements";
import { StudioSettingsFormBackup } from "./StudioSettingsFormBackup";
import { StudioSettingsFormHeader } from "./StudioSettingsFormHeader";
import { StudioSettingsFormKeymap } from "./StudioSettingsFormKeymap";
import { StudioSettingsFormLocaleScale } from "./StudioSettingsFormLocaleScale";
import { StudioSettingsFormPlaytime } from "./StudioSettingsFormPlaytime";
import { StudioSettingsFormPreferences } from "./StudioSettingsFormPreferences";
import { StudioSettingsFormSoftlock } from "./StudioSettingsFormSoftlock";
import { StudioSettingsFormSupport } from "./StudioSettingsFormSupport";
import { StudioSettingsFormTips } from "./StudioSettingsFormTips";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

function SettingsGroup(props: { label: string; children: JSX.Element }) {
  return (
    <details class="cs-settings-group">
      <summary>{props.label}</summary>
      <div class="cs-settings-group__body">{props.children}</div>
    </details>
  );
}

export function StudioSettingsForm(props: StudioSettingsFormProps) {
  return (
    <div
      class="cs-settings-card max-h-[85vh] w-full max-w-md overflow-auto rounded-2xl border border-border/80 bg-card p-4 shadow-2xl"
      role="document"
    >
      <StudioSettingsFormHeader {...props} />
      <StudioSettingsFormPreferences {...props} />
      <StudioSettingsFormSupport {...props} />
      <SettingsGroup label={t("settings.language", props.locale)}>
        <StudioSettingsFormLocaleScale {...props} />
      </SettingsGroup>
      <SettingsGroup label={t("settings.keyboard", props.locale)}>
        <StudioSettingsFormKeymap {...props} />
      </SettingsGroup>
      <SettingsGroup label={t("settings.playtime", props.locale)}>
        <StudioSettingsFormPlaytime {...props} />
      </SettingsGroup>
      <SettingsGroup label={t("settings.achievements", props.locale)}>
        <StudioSettingsFormAchievements {...props} />
      </SettingsGroup>
      <SettingsGroup label={props.locale === "pt-BR" ? "Sobre e privacidade" : "About and privacy"}>
        <StudioSettingsFormTips {...props} />
      </SettingsGroup>
      <SettingsGroup label={t("settings.downloadBackup", props.locale)}>
        <StudioSettingsFormBackup {...props} />
      </SettingsGroup>
      <SettingsGroup label={t("settings.softlock", props.locale)}>
        <StudioSettingsFormSoftlock {...props} />
      </SettingsGroup>
    </div>
  );
}
