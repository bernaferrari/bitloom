import { For } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";

export type HomeRecentProject = Readonly<{
  id: string;
  name: string;
  updatedAt: number | string;
}>;

type HomeRecentProjectsProps = Readonly<{
  locale: LocaleId;
  projects: readonly HomeRecentProject[];
  hidden: boolean;
  onRefresh: () => void;
  onOpen: (projectId: string) => void;
}>;

/** Compact continuity surface; project persistence remains owned by HomePage. */
export function HomeRecentProjects(props: HomeRecentProjectsProps) {
  return (
    <section
      class="cs-home-recent-block"
      aria-label={t("home.recent", props.locale)}
      data-home-destination-panel="projects"
      hidden={props.hidden}
    >
      <div class="cs-home-recent-head">
        <h2>{t("home.recent", props.locale)}</h2>
        <button type="button" class="cs-home-text-btn" onClick={props.onRefresh}>
          {t("home.refresh", props.locale)}
        </button>
      </div>
      <ul class="cs-home-recent-list">
        <For each={props.projects}>
          {(project) => {
            const updatedAt = new Date(project.updatedAt);
            return (
              <li>
                <button
                  type="button"
                  class="cs-home-recent-item"
                  aria-label={`${t("home.openProject", props.locale)} ${project.name}`}
                  onClick={() => props.onOpen(project.id)}
                >
                  <span class="cs-home-recent-name" title={project.name}>
                    {project.name}
                  </span>
                  <time class="cs-home-recent-meta" dateTime={updatedAt.toISOString()}>
                    {updatedAt.toLocaleDateString(props.locale, {
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                  <span class="cs-home-recent-open">{t("home.openProject", props.locale)}</span>
                </button>
              </li>
            );
          }}
        </For>
      </ul>
    </section>
  );
}
