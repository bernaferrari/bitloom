import { A } from "@solidjs/router";
import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { steamHomeCta } from "../lib/steamStore";

export function HomeStatusCenter(props: Readonly<{ locale: LocaleId; hidden: boolean }>) {
  const steam = () => steamHomeCta(undefined, props.locale);
  const copy = () =>
    props.locale === "pt-BR"
      ? {
          label: "Status do produto",
          title: "Seu estúdio está pronto",
          description:
            "O editor e o aprendizado funcionam localmente. Confira abaixo o que está disponível neste dispositivo.",
          available: "Disponível",
          localTitle: "Projetos locais",
          localBody: "Projetos e progresso são salvos neste perfil do navegador.",
          releaseTitle: "Versão Steam",
          releaseReady: "Página da loja disponível.",
          releasePending: "Ainda não há uma página pública configurada.",
          comingLater: "Em breve",
          notPublished: "Página da Steam não publicada",
          analyticsTitle: "Dados de uso",
          analyticsBody: "As análises ficam neste dispositivo e podem ser apagadas por você.",
          recovery: "Abrir recuperação",
          analytics: "Ver análises locais",
          newTab: "abre em uma nova aba",
        }
      : {
          label: "Product status",
          title: "Your studio is ready",
          description:
            "The editor and learning path work locally. Here is what is available on this device.",
          available: "Available",
          localTitle: "Local projects",
          localBody: "Projects and progress are saved in this browser profile.",
          releaseTitle: "Steam release",
          releaseReady: "The store page is available.",
          releasePending: "No public store page is configured yet.",
          comingLater: "Coming later",
          notPublished: "Steam page not published",
          analyticsTitle: "Usage data",
          analyticsBody: "Analytics stay on this device and can be cleared by you.",
          recovery: "Open recovery",
          analytics: "View local analytics",
          newTab: "opens in a new tab",
        };

  return (
    <section
      class="cs-status-center"
      data-wishlist
      data-home-destination-panel="store"
      data-store-features
      hidden={props.hidden}
      aria-labelledby="home-status-title"
    >
      <div class="cs-secondary-hero">
        <p class="cs-learn-kicker">{copy().label}</p>
        <h2 id="home-status-title">{copy().title}</h2>
        <p>{copy().description}</p>
      </div>

      <div class="cs-status-grid">
        <article>
          <span class="cs-status-dot" aria-hidden="true" />
          <div>
            <p>{copy().available}</p>
            <h3>{copy().localTitle}</h3>
            <span>{copy().localBody}</span>
          </div>
          <A class="cs-btn cs-btn--secondary" href="/#recovery">
            {copy().recovery}
          </A>
        </article>
        <article data-product-status={steam().ready ? "available" : "pending"}>
          <span
            class="cs-status-dot"
            classList={{ "is-pending": !steam().ready }}
            aria-hidden="true"
          />
          <div>
            <p>{steam().ready ? copy().available : copy().comingLater}</p>
            <h3 data-steam-brand>{copy().releaseTitle}</h3>
            <span data-steam-blurb>
              {steam().ready ? copy().releaseReady : copy().releasePending}
            </span>
          </div>
          <Show
            when={steam().ready && steam().href}
            fallback={
              <span class="cs-status-unavailable" data-steam-cta="pending">
                {copy().notPublished}
              </span>
            }
          >
            <a
              class="cs-btn cs-btn--secondary"
              href={steam().href!}
              target="_blank"
              rel="noreferrer"
              data-steam-cta="live"
              aria-label={`${steam().label} · ${copy().newTab}`}
            >
              {steam().label} <span aria-hidden="true">↗</span>
            </a>
          </Show>
        </article>
        <article>
          <span class="cs-status-dot" aria-hidden="true" />
          <div>
            <p>{copy().available}</p>
            <h3>{copy().analyticsTitle}</h3>
            <span>{copy().analyticsBody}</span>
          </div>
          <A class="cs-btn cs-btn--secondary" href="/analytics">
            {copy().analytics}
          </A>
        </article>
      </div>
    </section>
  );
}
