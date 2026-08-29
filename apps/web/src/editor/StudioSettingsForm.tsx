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

export function StudioSettingsForm(props: StudioSettingsFormProps) {
  return (
    <div
      class="max-h-[85vh] w-full max-w-md overflow-auto rounded-2xl border border-border/80 bg-card p-4 shadow-2xl"
      role="document"
    >
      <StudioSettingsFormHeader {...props} />
      <StudioSettingsFormKeymap {...props} />
      <StudioSettingsFormPlaytime {...props} />
      <StudioSettingsFormSupport {...props} />
      <StudioSettingsFormAchievements {...props} />
      <StudioSettingsFormPreferences {...props} />
      <StudioSettingsFormTips {...props} />
      <StudioSettingsFormBackup {...props} />
      <StudioSettingsFormSoftlock {...props} />
      <StudioSettingsFormLocaleScale {...props} />
    </div>
  );
}
