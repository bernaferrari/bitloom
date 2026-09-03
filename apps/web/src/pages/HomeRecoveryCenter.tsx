import type { LocaleId } from "../lib/i18n";
import { playerBrand } from "../lib/brand";

export type HomeRecoveryCenterProps = Readonly<{
  locale: LocaleId;
  hidden: boolean;
  onExport: () => void;
  onImportText: (text: string) => Promise<void> | void;
  onResetProgress: () => void;
  onResetAll: () => void;
}>;

export function HomeRecoveryCenter(props: HomeRecoveryCenterProps) {
  let fileInput: HTMLInputElement | undefined;
  const copy = () =>
    props.locale === "pt-BR"
      ? {
          label: "Dados locais",
          title: "Proteja seu trabalho primeiro",
          description:
            "Seus projetos e progresso ficam neste dispositivo. Baixe um backup antes de trocar de navegador ou computador.",
          backup: "Baixar backup",
          backupHint: "Guarda projetos, progresso, preferências e conquistas juntos.",
          restore: "Restaurar backup",
          restoreHint: `Escolha um backup do ${playerBrand("pt-BR").name} para recuperar seu trabalho.`,
          technical: "Recuperar uma placa ou tudo",
          technicalBody:
            "Se apenas a placa atual precisa de um novo começo, restaure o circuito inicial da missão. Use um backup para recuperar todos os projetos e o progresso.",
          danger: "Opções de reinício",
          dangerHint: "Estas ações apagam o progresso salvo e pedem confirmação.",
          resetProgress: "Zerar somente o progresso…",
          resetAll: "Zerar progresso e preferências…",
        }
      : {
          label: "Local data",
          title: "Protect your work first",
          description:
            "Your projects and progress stay on this device. Download a backup before switching browsers or computers.",
          backup: "Download backup",
          backupHint: "Keeps projects, progress, preferences, and achievements together.",
          restore: "Restore backup",
          restoreHint: `Choose a ${playerBrand("en").name} backup to bring your saved work back.`,
          technical: "Recover one board or everything",
          technicalBody:
            "If only the current board needs a fresh start, restore its mission starter. Use a backup to recover every project and your progress.",
          danger: "Reset options",
          dangerHint: "These actions erase saved progress and ask for confirmation.",
          resetProgress: "Reset progress only…",
          resetAll: "Reset progress and preferences…",
        };

  return (
    <section
      class="cs-recovery-center"
      data-home-destination-panel="recovery"
      data-reset-progress
      data-home-operations
      hidden={props.hidden}
      aria-labelledby="home-recovery-title"
    >
      <div class="cs-secondary-hero">
        <p class="cs-learn-kicker">{copy().label}</p>
        <h2 id="home-recovery-title">{copy().title}</h2>
        <p>{copy().description}</p>
      </div>

      <div class="cs-recovery-actions" data-home-backup>
        <article>
          <span aria-hidden="true">↓</span>
          <div>
            <h3>{copy().backup}</h3>
            <p>{copy().backupHint}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--primary"
            data-backup-export
            data-home-backup-export
            onClick={props.onExport}
          >
            {copy().backup}
          </button>
        </article>
        <article>
          <span aria-hidden="true">↑</span>
          <div>
            <h3>{copy().restore}</h3>
            <p>{copy().restoreHint}</p>
          </div>
          <input
            ref={fileInput}
            class="sr-only"
            type="file"
            accept="application/json,.json"
            tabindex="-1"
            onChange={async (event) => {
              const file = event.currentTarget.files?.[0];
              if (!file) return;
              await props.onImportText(await file.text());
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-backup-import
            data-home-backup-import
            onClick={() => fileInput?.click()}
          >
            {copy().restore}
          </button>
        </article>
      </div>

      <details class="cs-secondary-details">
        <summary>{copy().technical}</summary>
        <p data-cloud-disclaimer data-home-cloud-disclaimer>
          {copy().technicalBody}
        </p>
        <span hidden data-home-softlock-stranger-tip data-softlock-stranger-tip />
        <span hidden data-home-softlock-stranger-law data-softlock-stranger-law />
      </details>

      <details class="cs-recovery-danger">
        <summary>
          <span>{copy().danger}</span>
          <small>{copy().dangerHint}</small>
        </summary>
        <div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-reset-progress-btn
            onClick={props.onResetProgress}
          >
            {copy().resetProgress}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--danger"
            data-reset-prefs-btn
            onClick={props.onResetAll}
          >
            {copy().resetAll}
          </button>
        </div>
      </details>
    </section>
  );
}
