import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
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
    <label class="flex min-h-11 cursor-pointer items-center gap-3 py-1">
      <input
        type="checkbox"
        class="size-4 shrink-0"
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
    <fieldset class="cs-settings-primary">
      <legend>{locale() === "pt-BR" ? "Preferências do estúdio" : "Studio preferences"}</legend>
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
    </fieldset>
  );
}
