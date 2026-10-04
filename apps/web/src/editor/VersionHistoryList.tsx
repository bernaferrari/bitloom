import type { NamedVersion } from "@signal-foundry/collab";
import { Badge, Button } from "@signal-foundry/ui";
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
          <div
            class="rounded-lg border border-dashed border-border/80 px-3 py-6 text-center"
            data-history-empty
          >
            <p class="text-sm font-medium text-foreground">{t("history.empty", props.locale)}</p>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
              {t("history.emptyHint", props.locale)}
            </p>
          </div>
        }
      >
        <ul class="flex flex-col gap-1">
          <For each={props.versions}>
            {(version) => (
              <li
                class="rounded-lg border border-border/80 bg-background/35 px-2.5 py-2 data-[active=true]:border-accent/40"
                data-active={props.comparedVersionId === version.id ? "true" : undefined}
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <div
                        class="truncate text-xs font-medium tracking-normal"
                        title={version.name}
                      >
                        {version.name}
                      </div>
                      <span class="shrink-0">
                        <Badge>
                          {t(
                            version.kind === "auto" ? "versions.kindAuto" : "versions.kindNamed",
                            props.locale,
                          )}
                        </Badge>
                      </span>
                    </div>
                    <div class="text-xs tabular-nums text-muted-foreground">
                      <time dateTime={version.createdAt}>
                        {new Date(version.createdAt).toLocaleString(props.locale)}
                      </time>{" "}
                      ·{" "}
                      {t("versions.partsWires", props.locale)
                        .replace("{parts}", String(version.summary.components))
                        .replace("{wires}", String(version.summary.wires))}
                    </div>
                  </div>
                  <div class="flex shrink-0 flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="md"
                      aria-label={`${t("rail.compare", props.locale)} · ${version.name}`}
                      aria-pressed={props.comparedVersionId === version.id}
                      data-version-compare={version.id}
                      onClick={() => props.onCompare(version)}
                    >
                      {t("rail.compare", props.locale)}
                    </Button>
                    <Button
                      variant="soft"
                      size="md"
                      aria-label={`${t("rail.restore", props.locale)} · ${version.name}`}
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
