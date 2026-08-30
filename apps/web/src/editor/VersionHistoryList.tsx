import type { NamedVersion } from "@signal-foundry/collab";
import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function VersionHistoryList(props: {
  locale: LocaleId;
  versions: readonly NamedVersion[];
  comparedVersionId: string | null;
  onCompare: (version: NamedVersion) => void;
  onRestore: (version: NamedVersion) => void;
}) {
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2">
      <Show
        when={props.versions.length > 0}
        fallback={
          <p class="px-1 py-8 text-center text-[12px] text-muted-foreground">
            {t("history.empty", props.locale)}
          </p>
        }
      >
        <ul class="flex flex-col gap-1">
          <For each={props.versions}>
            {(version) => (
              <li
                class="rounded-lg border border-border/80 bg-black/15 px-2.5 py-2 data-[active=true]:border-violet-400/40"
                data-active={props.comparedVersionId === version.id ? "true" : undefined}
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <div class="truncate text-[12px] font-medium tracking-normal">
                        {version.name}
                      </div>
                      <span class="shrink-0 rounded bg-white/[0.06] px-1 py-px text-[12px] uppercase tracking-wide text-muted-foreground">
                        {t("versions.kindNamed", props.locale)}
                      </span>
                    </div>
                    <div class="text-[12px] text-muted-foreground">
                      {new Date(version.createdAt).toLocaleString()} ·{" "}
                      {t("versions.partsWires", props.locale)
                        .replace("{parts}", String(version.summary.components))
                        .replace("{wires}", String(version.summary.wires))}
                    </div>
                  </div>
                  <div class="flex shrink-0 flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      data-version-compare={version.id}
                      onClick={() => props.onCompare(version)}
                    >
                      {t("rail.compare", props.locale)}
                    </Button>
                    <Button
                      variant="soft"
                      size="xs"
                      data-version-restore={version.id}
                      onClick={() => props.onRestore(version)}
                    >
                      {t("rail.restore", props.locale)}
                    </Button>
                  </div>
                </div>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
