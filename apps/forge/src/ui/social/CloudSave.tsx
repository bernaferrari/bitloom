/*
 * Cloud save status pill + popover: synced / offline / last sync, sync now, restore, conflict
 * resolution and the "sync code" used to carry a save to another browser.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { T, useTx } from "../../course/kit";
import { getDeviceId, isValidDeviceId } from "../../net/device";
import {
  getSyncStatus,
  hasLocalBackup,
  restoreFromCloud,
  restoreLocalBackup,
  startAutoSync,
  subscribeSync,
  uploadNow,
  type RestoreResult,
  type SyncState,
} from "../../net/sync";
import { useTimeAgo } from "./common";

const C = {
  synced: T("Synced", "Sincronizado", "Synchronisé"),
  syncing: T("Syncing…", "Sincronizando…", "Synchronisation…"),
  offline: T("Offline", "Offline", "Hors ligne"),
  disabled: T("Local only", "Só local", "Local uniquement"),
  idle: T("Cloud save", "Salvar na nuvem", "Sauvegarde cloud"),
  conflict: T("Needs attention", "Requer atenção", "À vérifier"),
  error: T("Sync error", "Erro ao sincronizar", "Erreur de synchro"),
  pending: T("changes pending", "alterações pendentes", "modifications en attente"),
  last: T("Last sync", "Última sincronização", "Dernière synchro"),
  never: T("never", "nunca", "jamais"),
  syncNow: T("Sync now", "Sincronizar agora", "Synchroniser"),
  restore: T("Restore from cloud", "Restaurar da nuvem", "Restaurer depuis le cloud"),
  restoreConfirm: T(
    "Replace the progress on this device with the cloud copy? Local data is backed up so you can undo.",
    "Substituir o progresso deste dispositivo pela cópia da nuvem? Os dados locais ficam salvos para desfazer.",
    "Remplacer la progression de cet appareil par la copie du cloud ? Les données locales sont sauvegardées pour annuler.",
  ),
  undo: T("Undo last restore", "Desfazer restauração", "Annuler la restauration"),
  conflictText: T(
    "Another device using your sync code saved newer progress. Which copy do you want to keep?",
    "Outro dispositivo com o seu código salvou um progresso mais recente. Qual cópia manter?",
    "Un autre appareil avec ton code a enregistré une progression plus récente. Quelle copie garder ?",
  ),
  useCloud: T("Use cloud copy", "Usar a da nuvem", "Garder le cloud"),
  keepLocal: T("Keep this device's", "Manter a deste", "Garder celle-ci"),
  offlineText: T(
    "Can't reach the server. Your progress is saved on this device and will upload when you're back online.",
    "Sem conexão com o servidor. Seu progresso está salvo aqui e será enviado quando voltar a conexão.",
    "Serveur injoignable. Ta progression est enregistrée ici et sera envoyée au retour de la connexion.",
  ),
  disabledText: T(
    "No community server is configured, so progress stays in this browser.",
    "Nenhum servidor configurado: o progresso fica neste navegador.",
    "Aucun serveur configuré : la progression reste dans ce navigateur.",
  ),
  code: T("Sync code", "Código de sincronização", "Code de synchro"),
  codeHelp: T(
    "Keep it secret: anyone with this code can read and overwrite your cloud save. Paste it on another device to continue there.",
    "Mantenha em segredo: quem tiver este código pode ler e sobrescrever seu save. Cole em outro dispositivo para continuar lá.",
    "Garde-le secret : avec ce code, on peut lire et écraser ta sauvegarde. Colle-le sur un autre appareil pour continuer.",
  ),
  show: T("Show", "Mostrar", "Afficher"),
  hide: T("Hide", "Ocultar", "Masquer"),
  copy: T("Copy", "Copiar", "Copier"),
  copied: T("Copied", "Copiado", "Copié"),
  useCode: T(
    "Use a code from another device",
    "Usar código de outro dispositivo",
    "Utiliser le code d'un autre appareil",
  ),
  apply: T("Load", "Carregar", "Charger"),
  badCode: T(
    "That doesn't look like a sync code.",
    "Isso não parece um código válido.",
    "Ce n'est pas un code valide.",
  ),
  noSave: T(
    "There's no cloud save for this code yet.",
    "Ainda não há save na nuvem para este código.",
    "Pas encore de sauvegarde pour ce code.",
  ),
  failed: T(
    "Couldn't restore right now. Try again in a moment.",
    "Não foi possível restaurar agora. Tente de novo.",
    "Restauration impossible pour l'instant. Réessaie.",
  ),
};

const LABEL: Record<SyncState, typeof C.synced> = {
  synced: C.synced,
  syncing: C.syncing,
  offline: C.offline,
  disabled: C.disabled,
  idle: C.idle,
  conflict: C.conflict,
  error: C.error,
};

export interface CloudSaveProps {
  /** Run background sync while mounted (polling for changes + debounced upload). Default true. */
  auto?: boolean;
  /** Called after local data was replaced (restore / undo). Default: reload the page. */
  onRestored?: () => void;
  /** Open the popover upwards (for bottom bars). */
  up?: boolean;
}

export function useSyncStatus() {
  return useSyncExternalStore(subscribeSync, getSyncStatus, getSyncStatus);
}

export function CloudSave({ auto = true, onRestored, up }: CloudSaveProps) {
  const t = useTx();
  const ago = useTimeAgo();
  const st = useSyncStatus();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const [, setNow] = useState(0);

  useEffect(() => (auto ? startAutoSync() : undefined), [auto]);
  // Refresh "x min ago" once a minute.
  useEffect(() => {
    const id = setInterval(() => setNow((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) =>
      !rootRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const done = onRestored ?? (() => window.location.reload());
  const explain = (r: RestoreResult) => {
    if (r.ok) return done();
    setNote(
      t(
        r.reason === "no_save"
          ? C.noSave
          : r.reason === "disabled"
            ? C.disabledText
            : r.reason === "offline"
              ? C.offlineText
              : C.failed,
      ),
    );
  };
  const restore = async (confirmFirst = true) => {
    if (confirmFirst && !window.confirm(t(C.restoreConfirm))) return;
    setNote(null);
    explain(await restoreFromCloud());
  };
  const applyCode = async () => {
    if (!isValidDeviceId(code.trim())) return setNote(t(C.badCode));
    if (!window.confirm(t(C.restoreConfirm))) return;
    setNote(null);
    // Only switches this browser to the new code once that code's save was fetched.
    const r = await restoreFromCloud(code);
    if (r.ok) setCode("");
    explain(r);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getDeviceId());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setReveal(true); // clipboard blocked: show it so it can be copied by hand
    }
  };

  const dot = st.state === "synced" ? (st.dirty ? "pending" : "ok") : st.state;
  const pillText =
    st.state === "synced" && st.lastSync
      ? `${t(C.synced)} · ${ago(st.lastSync)}`
      : t(LABEL[st.state]);
  const id = getDeviceId();

  return (
    <div className={`soc-cloud${up ? " up" : ""}`} ref={rootRef}>
      <button
        className={`soc-pill ${dot}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title={t(C.idle)}
      >
        <i aria-hidden />
        <span>{pillText}</span>
      </button>

      {open && (
        <div
          className="soc-pop"
          role="dialog"
          aria-label={t(C.idle)}
          onKeyDown={(e) => e.key !== "Escape" && e.stopPropagation()}
        >
          <div className="soc-pop-row">
            <span className="w-note">{t(C.last)}</span>
            <b>{st.lastSync ? ago(st.lastSync) : t(C.never)}</b>
          </div>
          {st.dirty && st.state !== "disabled" && <p className="w-note">• {t(C.pending)}</p>}
          {st.state === "offline" && <p className="w-note">{t(C.offlineText)}</p>}
          {st.state === "disabled" && <p className="w-note">{t(C.disabledText)}</p>}
          {st.state === "error" && st.error && <p className="w-note bad-text">{st.error}</p>}

          {st.state === "conflict" ? (
            <div className="soc-conflict">
              <p className="w-note">{t(C.conflictText)}</p>
              <div className="w-row">
                <button className="btn sm primary" onClick={() => void restore(false)}>
                  {t(C.useCloud)}
                </button>
                <button className="btn sm" onClick={() => void uploadNow({ force: true })}>
                  {t(C.keepLocal)}
                </button>
              </div>
            </div>
          ) : (
            st.state !== "disabled" && (
              <div className="w-row">
                <button
                  className="btn sm primary"
                  disabled={st.state === "syncing"}
                  onClick={() => void uploadNow()}
                >
                  {t(C.syncNow)}
                </button>
                <button
                  className="btn sm"
                  disabled={st.state === "syncing"}
                  onClick={() => void restore()}
                >
                  {t(C.restore)}
                </button>
              </div>
            )
          )}
          {hasLocalBackup() && (
            <button
              className="btn sm ghost"
              onClick={() => {
                if (restoreLocalBackup()) done();
              }}
            >
              {t(C.undo)}
            </button>
          )}

          {st.state !== "disabled" && (
            <>
              <hr className="soc-sep" />
              <div className="soc-pop-row">
                <span className="w-note">{t(C.code)}</span>
                <span className="w-row soc-tight">
                  <button className="btn sm ghost" onClick={() => setReveal((r) => !r)}>
                    {t(reveal ? C.hide : C.show)}
                  </button>
                  <button className="btn sm" onClick={() => void copy()}>
                    {t(copied ? C.copied : C.copy)}
                  </button>
                </span>
              </div>
              <code className="soc-code">
                {reveal
                  ? id
                  : `${id.slice(0, 4)}${"•".repeat(Math.max(0, id.length - 8))}${id.slice(-4)}`}
              </code>
              <p className="w-note soc-small">{t(C.codeHelp)}</p>
              <details className="soc-details">
                <summary className="w-note">{t(C.useCode)}</summary>
                <div className="w-row soc-tight">
                  <input
                    className="field"
                    value={code}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-…"
                  />
                  <button
                    className="btn sm"
                    disabled={!code.trim()}
                    onClick={() => void applyCode()}
                  >
                    {t(C.apply)}
                  </button>
                </div>
              </details>
            </>
          )}
          {note && (
            <p className="w-note bad-text" role="alert">
              {note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
