import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { ThemeToggle } from "../components/ThemeToggle";

export type HomeDestination = "projects" | "learn" | "support" | "recovery" | "store";

const DESTINATIONS: ReadonlyArray<{
  id: HomeDestination;
  label:
    | "home.projectsDestination"
    | "home.learnDestination"
    | "home.supportDestination"
    | "home.recoveryDestination"
    | "home.storeDestination";
}> = [
  { id: "projects", label: "home.projectsDestination" },
  { id: "learn", label: "home.learnDestination" },
  { id: "support", label: "home.supportDestination" },
  { id: "recovery", label: "home.recoveryDestination" },
  { id: "store", label: "home.storeDestination" },
];

type HomeHeaderProps = Readonly<{
  locale: LocaleId;
  destination: HomeDestination;
  onDestinationChange: (destination: HomeDestination, focusHeading: boolean) => void;
}>;

/** Route-local product identity and destination switcher. */
export function HomeHeader(props: HomeHeaderProps) {
  return (
    <header class="cs-home-header">
      <a class="cs-home-brand" href="/" aria-label="Signal Foundry">
        <span class="cs-home-brand-mark" aria-hidden="true">
          SF
        </span>
        <span>
          <strong>Signal Foundry</strong>
          <small>{t("home.productSubtitle", props.locale)}</small>
        </span>
      </a>
      <nav
        class="cs-home-destination-nav"
        aria-label={t("home.destinationNav", props.locale)}
        data-home-destination-nav
      >
        {DESTINATIONS.map((destination) => (
          <button
            type="button"
            aria-current={props.destination === destination.id ? "page" : undefined}
            data-home-destination={destination.id}
            onClick={(event) => props.onDestinationChange(destination.id, event.detail === 0)}
          >
            {t(destination.label, props.locale)}
          </button>
        ))}
      </nav>
      <ThemeToggle compact />
    </header>
  );
}
