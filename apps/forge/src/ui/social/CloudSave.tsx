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
  synced: T("Synced", "Sincronizado", "Synchronisé", "सिंक हो गया", "已同步", "已同步"),
  syncing: T("Syncing…", "Sincronizando…", "Synchronisation…", "सिंक हो रहा है…", "同步中…", "同步中…"),
  offline: T("Offline", "Offline", "Hors ligne", "ऑफ़लाइन", "離線", "离线"),
  disabled: T("Local only", "Só local", "Local uniquement", "सिर्फ़ लोकल", "僅限本機", "仅限本地"),
  idle: T("Cloud save", "Salvar na nuvem", "Sauvegarde cloud", "क्लाउड सेव", "雲端存檔", "云存档"),
  conflict: T("Needs attention", "Requer atenção", "À vérifier", "ध्यान दो", "需要處理", "需要处理"),
  error: T("Sync error", "Erro ao sincronizar", "Erreur de synchro", "सिंक में गड़बड़", "同步錯誤", "同步出错"),
  pending: T("changes pending", "alterações pendentes", "modifications en attente", "बदलाव सिंक होने बाकी", "有變更尚未同步", "有更改尚未同步"),
  last: T("Last sync", "Última sincronização", "Dernière synchro", "आख़िरी सिंक", "上次同步", "上次同步"),
  never: T("never", "nunca", "jamais", "कभी नहीं", "從未", "从未"),
  syncNow: T("Sync now", "Sincronizar agora", "Synchroniser", "अभी सिंक करो", "立即同步", "立即同步"),
  restore: T("Restore from cloud", "Restaurar da nuvem", "Restaurer depuis le cloud", "क्लाउड से वापस लाओ", "從雲端還原", "从云端恢复"),
  restoreConfirm: T(
    "Replace the progress on this device with the cloud copy? Local data is backed up so you can undo.",
    "Substituir o progresso deste dispositivo pela cópia da nuvem? Os dados locais ficam salvos para desfazer.",
    "Remplacer la progression de cet appareil par la copie du cloud ? Les données locales sont sauvegardées pour annuler.",
    "इस डिवाइस की प्रोग्रेस को क्लाउड वाली कॉपी से बदल दें? लोकल डेटा का बैकअप रहेगा, तो तुम अनडू कर सकते हो।",
    "要用雲端的副本取代這台裝置上的進度嗎？本機資料會先備份，你可以復原。",
    "要用云端的副本替换这台设备上的进度吗？本地数据会先备份，你可以撤销。",
  ),
  undo: T("Undo last restore", "Desfazer restauração", "Annuler la restauration", "पिछला रिस्टोर अनडू करो", "復原上次還原", "撤销上次恢复"),
  conflictText: T(
    "Another device using your sync code saved newer progress. Which copy do you want to keep?",
    "Outro dispositivo com o seu código salvou um progresso mais recente. Qual cópia manter?",
    "Un autre appareil avec ton code a enregistré une progression plus récente. Quelle copie garder ?",
    "तुम्हारे सिंक कोड वाले किसी दूसरे डिवाइस ने नई प्रोग्रेस सेव की है। कौन-सी कॉपी रखनी है?",
    "另一台使用你同步碼的裝置存了較新的進度。你要保留哪一份？",
    "另一台使用你同步码的设备保存了更新的进度。你要保留哪一份？",
  ),
  useCloud: T("Use cloud copy", "Usar a da nuvem", "Garder le cloud", "क्लाउड वाली लो", "使用雲端副本", "使用云端副本"),
  keepLocal: T("Keep this device's", "Manter a deste", "Garder celle-ci", "इस डिवाइस वाली रखो", "保留這台裝置的", "保留这台设备的"),
  offlineText: T(
    "Can't reach the server. Your progress is saved on this device and will upload when you're back online.",
    "Sem conexão com o servidor. Seu progresso está salvo aqui e será enviado quando voltar a conexão.",
    "Serveur injoignable. Ta progression est enregistrée ici et sera envoyée au retour de la connexion.",
    "सर्वर तक नहीं पहुँच पा रहे। तुम्हारी प्रोग्रेस इस डिवाइस पर सेव है और ऑनलाइन होते ही अपलोड हो जाएगी।",
    "連不上伺服器。你的進度已存在這台裝置上，恢復連線後就會上傳。",
    "连不上服务器。你的进度已保存在这台设备上，恢复联网后就会上传。",
  ),
  disabledText: T(
    "No community server is configured, so progress stays in this browser.",
    "Nenhum servidor configurado: o progresso fica neste navegador.",
    "Aucun serveur configuré : la progression reste dans ce navigateur.",
    "कोई कम्युनिटी सर्वर सेट नहीं है, इसलिए प्रोग्रेस इसी ब्राउज़र में रहती है।",
    "尚未設定社群伺服器，所以進度只會留在這個瀏覽器裡。",
    "尚未设置社区服务器，所以进度只会保存在这个浏览器里。",
  ),
  code: T("Sync code", "Código de sincronização", "Code de synchro", "सिंक कोड", "同步碼", "同步码"),
  codeHelp: T(
    "Keep it secret: anyone with this code can read and overwrite your cloud save. Paste it on another device to continue there.",
    "Mantenha em segredo: quem tiver este código pode ler e sobrescrever seu save. Cole em outro dispositivo para continuar lá.",
    "Garde-le secret : avec ce code, on peut lire et écraser ta sauvegarde. Colle-le sur un autre appareil pour continuer.",
    "इसे सीक्रेट रखो: जिसके पास यह कोड है, वह तुम्हारा क्लाउड सेव पढ़ और बदल सकता है। दूसरे डिवाइस पर पेस्ट करके वहीं से आगे खेलो।",
    "請保密：拿到這組代碼的人都能讀取並覆寫你的雲端存檔。把它貼到另一台裝置上，就能在那裡接著玩。",
    "请保密：拿到这个同步码的人都能读取并覆盖你的云存档。把它粘贴到另一台设备上，就能在那里接着玩。",
  ),
  show: T("Show", "Mostrar", "Afficher", "दिखाओ", "顯示", "显示"),
  hide: T("Hide", "Ocultar", "Masquer", "छिपाओ", "隱藏", "隐藏"),
  copy: T("Copy", "Copiar", "Copier", "कॉपी", "複製", "复制"),
  copied: T("Copied", "Copiado", "Copié", "कॉपी हो गया", "已複製", "已复制"),
  useCode: T(
    "Use a code from another device",
    "Usar código de outro dispositivo",
    "Utiliser le code d'un autre appareil",
    "दूसरे डिवाइस का कोड इस्तेमाल करो",
    "使用另一台裝置的代碼",
    "使用另一台设备的同步码",
  ),
  apply: T("Load", "Carregar", "Charger", "लोड करो", "載入", "加载"),
  badCode: T(
    "That doesn't look like a sync code.",
    "Isso não parece um código válido.",
    "Ce n'est pas un code valide.",
    "यह सिंक कोड जैसा नहीं लग रहा।",
    "這看起來不像同步碼。",
    "这看起来不像同步码。",
  ),
  noSave: T(
    "There's no cloud save for this code yet.",
    "Ainda não há save na nuvem para este código.",
    "Pas encore de sauvegarde pour ce code.",
    "इस कोड के लिए अभी कोई क्लाउड सेव नहीं है।",
    "這組代碼目前還沒有雲端存檔。",
    "这个同步码还没有云存档。",
  ),
  failed: T(
    "Couldn't restore right now. Try again in a moment.",
    "Não foi possível restaurar agora. Tente de novo.",
    "Restauration impossible pour l'instant. Réessaie.",
    "अभी रिस्टोर नहीं हो पाया। थोड़ी देर में फिर कोशिश करो।",
    "目前無法還原，請稍後再試。",
    "暂时无法恢复，请稍后再试。",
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
              onClick={async () => {
                if (await restoreLocalBackup()) done();
                else setNote(t(C.failed));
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
