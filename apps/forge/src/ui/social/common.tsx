/* Shared pieces for the community UI: offline notes, the name field, relative time, a load hook. */
import { useCallback, useEffect, useRef, useState } from "react";
import { T, useTx } from "../../course/kit";
import type { Text } from "../../i18n";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import type { ApiError, ApiOffline, ApiResult } from "../../net/api";
import { getDisplayName, NAME_MAX, setDisplayName } from "../../net/device";
import "./social.css";

export const S = {
  offlineTitle: T("Community is offline", "Comunidade offline", "Communauté hors ligne", "कम्युनिटी ऑफ़लाइन है", "社群目前離線", "社区目前离线"),
  noServer: T(
    "No community server is set up, so everything stays on this device. Your progress is safe.",
    "Nenhum servidor da comunidade configurado: tudo fica neste dispositivo. Seu progresso está seguro.",
    "Aucun serveur communautaire n'est configuré : tout reste sur cet appareil. Ta progression est en sécurité.",
    "कोई कम्युनिटी सर्वर सेट नहीं है, इसलिए सब कुछ इसी डिवाइस पर रहता है। तुम्हारी प्रोग्रेस सुरक्षित है।",
    "尚未設定社群伺服器，所以一切都會留在這台裝置上。你的進度很安全。",
    "尚未设置社区服务器，所以一切都保存在这台设备上。你的进度很安全。",
  ),
  unreachable: T(
    "Can't reach the community server right now. Your progress is saved locally; try again in a moment.",
    "Não foi possível acessar o servidor agora. Seu progresso está salvo localmente; tente de novo em instantes.",
    "Impossible de joindre le serveur pour l'instant. Ta progression est enregistrée localement ; réessaie dans un instant.",
    "अभी कम्युनिटी सर्वर तक नहीं पहुँच पा रहे। तुम्हारी प्रोग्रेस इसी डिवाइस पर सेव है; थोड़ी देर में फिर कोशिश करो।",
    "目前連不上社群伺服器。你的進度已存在本機，稍後再試一次吧。",
    "暂时连不上社区服务器。你的进度已保存在本地，稍后再试一次吧。",
  ),
  retry: T("Retry", "Tentar de novo", "Réessayer", "फिर कोशिश करो", "重試", "重试"),
  loading: T("Loading…", "Carregando…", "Chargement…", "लोड हो रहा है…", "載入中…", "加载中…"),
  rateLimited: T(
    "Whoa, slow down a little and try again in a few seconds.",
    "Calma! Tente de novo em alguns segundos.",
    "Doucement ! Réessaie dans quelques secondes.",
    "अरे, थोड़ा धीरे! कुछ सेकंड बाद फिर कोशिश करो।",
    "哇，慢一點！過幾秒再試一次。",
    "哇，慢一点！过几秒再试一次。",
  ),
  failed: T("Something went wrong", "Algo deu errado", "Une erreur est survenue", "कुछ गड़बड़ हो गई", "發生錯誤", "出错了"),
  yourName: T("Your name", "Seu nome", "Ton nom", "तुम्हारा नाम", "你的名字", "你的名字"),
  anonymous: T("Anonymous", "Anônimo", "Anonyme", "गुमनाम", "匿名", "匿名"),
  namePlaceholder: T(
    "Shown on leaderboards",
    "Aparece nos rankings",
    "Affiché dans les classements",
    "लीडरबोर्ड पर दिखेगा",
    "會顯示在排行榜上",
    "会显示在排行榜上",
  ),
  close: T("Close", "Fechar", "Fermer", "बंद करो", "關閉", "关闭"),
};

export function useLocale() {
  return useStore(editor, (s) => s.locale);
}

/** "3 min ago" in the current locale. */
export function useTimeAgo() {
  const locale = useLocale();
  return useCallback(
    (at: number, now = Date.now()) => {
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
      const s = Math.round((at - now) / 1000);
      const a = Math.abs(s);
      if (a < 45) return rtf.format(0, "second");
      if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
      if (a < 86_400) return rtf.format(Math.round(s / 3600), "hour");
      if (a < 30 * 86_400) return rtf.format(Math.round(s / 86_400), "day");
      return new Date(at).toLocaleDateString(locale);
    },
    [locale],
  );
}

export function failureText(r: ApiOffline | ApiError): Text {
  if (r.offline) return r.reason === "no-server" ? S.noServer : S.unreachable;
  if (r.status === 429) return S.rateLimited;
  return { en: r.message ?? r.error };
}

/** Friendly message for offline / failed loads, with a retry button. */
export function OfflineNote({
  failure,
  onRetry,
}: {
  failure: ApiOffline | ApiError;
  onRetry?: () => void;
}) {
  const t = useTx();
  const offline = failure.offline;
  return (
    <div className={`soc-offline${offline ? "" : " err"}`} role="status">
      <span className="soc-offline-icon" aria-hidden>
        {offline ? "☁" : "!"}
      </span>
      <div>
        <b>{t(offline ? S.offlineTitle : S.failed)}</b>
        <p className="w-note">{t(failureText(failure))}</p>
      </div>
      {onRetry && !(offline && failure.reason === "no-server") && (
        <button className="btn sm" onClick={onRetry}>
          {t(S.retry)}
        </button>
      )}
    </div>
  );
}

export type Load<T> =
  | { status: "loading" }
  | { status: "done"; data: T }
  | { status: "failed"; failure: ApiOffline | ApiError };

/** Run an API call when `deps` change (aborting the previous one); `reload()` re-runs it. */
export function useApi<T>(
  fn: (signal: AbortSignal) => Promise<ApiResult<T>>,
  deps: unknown[],
): [Load<T>, () => void, (f: (d: T) => T) => void] {
  const [state, setState] = useState<Load<T>>({ status: "loading" });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => (s.status === "done" ? s : { status: "loading" }));
    void fnRef.current(ctrl.signal).then((r) => {
      if (ctrl.signal.aborted) return;
      setState(r.ok ? { status: "done", data: r.data } : { status: "failed", failure: r });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  const mutate = useCallback(
    (f: (d: T) => T) =>
      setState((s) => (s.status === "done" ? { status: "done", data: f(s.data) } : s)),
    [],
  );
  return [state, reload, mutate];
}

/** Inline editor for the public display name (saved on blur / Enter). */
export function NameField({ onChange }: { onChange?: (name: string) => void }) {
  const t = useTx();
  const [value, setValue] = useState(getDisplayName);
  const commit = () => {
    const clean = setDisplayName(value);
    setValue(clean);
    onChange?.(clean);
  };
  return (
    <label className="soc-name">
      <span className="w-note">{t(S.yourName)}</span>
      <input
        className="field"
        value={value}
        maxLength={NAME_MAX * 2}
        placeholder={t(S.namePlaceholder)}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          e.stopPropagation(); // keep editor shortcuts from firing while typing
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
      />
    </label>
  );
}
