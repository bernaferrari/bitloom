import { Show, type JSX } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

export type StudioRightRailProps = Readonly<{
  open: boolean;
  locale: LocaleId;
  children: JSX.Element;
}>;

/** The right workspace rail owns panel composition, not document or campaign state. */
export function StudioRightRail(props: StudioRightRailProps) {
  return (
    <Show when={props.open}>
      <aside
        class="cs-panel cs-studio-right"
        aria-label={t("aria.designPanel", props.locale)}
        data-studio-right-panel
      >
        {props.children}
      </aside>
    </Show>
  );
}
