import { createMemo, createSignal, For, Show } from "solid-js";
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
  const [showAll, setShowAll] = createSignal(false);
  const [query, setQuery] = createSignal("");
  let searchInput: HTMLInputElement | undefined;
  const filteredProjects = createMemo(() => {
    const search = query().trim().toLocaleLowerCase(props.locale);
    return search
      ? props.projects.filter((project) =>
          project.name.toLocaleLowerCase(props.locale).includes(search),
        )
      : props.projects;
  });
  const visibleProjects = () => (showAll() ? filteredProjects() : props.projects.slice(0, 4));
  function toggleAll() {
    const next = !showAll();
    setShowAll(next);
    setQuery("");
    if (next) queueMicrotask(() => searchInput?.focus());
  }
  return (
    <section
      class="cs-home-recent-block"
      aria-label={t("home.recent", props.locale)}
      data-home-destination-panel="projects"
      hidden={props.hidden}
    >
      <div class="cs-home-recent-head">
        <h2>{t(showAll() ? "home.allProjects" : "home.recent", props.locale)}</h2>
        <div class="cs-home-recent-controls">
          <Show when={props.projects.length > 4}>
            <button
              type="button"
              class="cs-home-text-btn"
              data-home-all-projects
              aria-expanded={showAll()}
              aria-controls="home-project-list"
              onClick={toggleAll}
            >
              {showAll()
                ? t("home.showRecentProjects", props.locale)
                : t("home.showAllProjects", props.locale).replace(
                    "{count}",
                    String(props.projects.length),
                  )}
            </button>
          </Show>
          <button type="button" class="cs-home-text-btn" onClick={props.onRefresh}>
            {t("home.refresh", props.locale)}
          </button>
        </div>
      </div>
      <Show when={showAll()}>
        <label class="cs-home-project-search">
          <span>{t("home.searchProjects", props.locale)}</span>
          <input
            ref={(element) => {
              searchInput = element;
            }}
            type="search"
            value={query()}
            onInput={(event) => setQuery(event.currentTarget.value)}
            aria-controls="home-project-list"
            onKeyDown={(event) => {
              if (event.key === "Escape" && query()) {
                event.preventDefault();
                setQuery("");
              }
            }}
          />
          <Show when={query()}>
            <button
              type="button"
              class="cs-home-text-btn"
              onClick={() => {
                setQuery("");
                searchInput?.focus();
              }}
              data-home-project-clear
            >
              {t("palette.clearSearch", props.locale)}
            </button>
          </Show>
        </label>
      </Show>
      <ul class="cs-home-recent-list" id="home-project-list">
        <For each={visibleProjects()}>
          {(project) => {
            const updatedAt = () => new Date(project.updatedAt);
            const validDate = () => Number.isFinite(updatedAt().getTime());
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
                  <Show when={validDate()}>
                    <time class="cs-home-recent-meta" dateTime={updatedAt().toISOString()}>
                      {updatedAt().toLocaleDateString(props.locale, {
                        month: "short",
                        day: "numeric",
                      })}
                    </time>
                  </Show>
                  <span class="cs-home-recent-open">{t("home.openProject", props.locale)}</span>
                </button>
              </li>
            );
          }}
        </For>
      </ul>
      <Show when={showAll() && visibleProjects().length === 0}>
        <p class="cs-home-project-search-empty" role="status">
          {t("home.noMatchingProjects", props.locale).replace("{query}", query().trim())}
        </p>
      </Show>
    </section>
  );
}
