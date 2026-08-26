import { For } from "solid-js";
import { t } from "../lib/i18n";
import { STUDIO_PREFERENCE_PORTS } from "./studioSettingsModel";
import {
  preferenceChange,
  preferenceChecked,
  type StudioSettingsFormProps,
} from "./studioSettingsFormModel";

function Preference(props: {
  label: string;
  checked: boolean;
  dataAttribute: string;
  onChange: (checked: boolean) => void;
}) {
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

export function StudioSettingsFormPreferences(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <For each={STUDIO_PREFERENCE_PORTS}>
      {(port) => (
        <Preference
          label={t(port.labelKey, locale())}
          checked={preferenceChecked(props, port.id)}
          dataAttribute={port.dataAttribute}
          onChange={preferenceChange(props, port.id)}
        />
      )}
    </For>
  );
}
