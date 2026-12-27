import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { editor } from "../state/editor";
import { saveStatus, subscribeSaves } from "../state/projectStore";
import { downloadBackup, reloadSavedVersion, saveAcknowledged } from "../state/storage";
import { useStore } from "../state/store";
import { I } from "./icons";
import "./saves.css";

const words: Record<Locale, [string, string, string, string, string, string]> = {
  en: [
    "Saving…",
    "Saved on this device",
    "Unsaved",
    "Changed in another tab",
    "Download a copy",
    "Retry",
  ],
  pt: [
    "Salvando…",
    "Salvo neste dispositivo",
    "Não salvo",
    "Alterado em outra aba",
    "Baixar uma cópia",
    "Tentar de novo",
  ],
  fr: [
    "Enregistrement…",
    "Enregistré sur cet appareil",
    "Non enregistré",
    "Modifié dans un autre onglet",
    "Télécharger une copie",
    "Réessayer",
  ],
  hi: [
    "सहेज रहे हैं…",
    "इस डिवाइस पर सहेजा गया",
    "सहेजा नहीं गया",
    "दूसरे टैब में बदला गया",
    "एक कॉपी डाउनलोड करें",
    "फिर कोशिश करें",
  ],
  "zh-CN": ["正在保存…", "已保存在此设备", "未保存", "已在其他标签页中更改", "下载副本", "重试"],
  "zh-TW": ["正在儲存…", "已儲存在此裝置", "未儲存", "已在其他分頁中更改", "下載副本", "重試"],
};

const conflicts: Record<Locale, [string, string]> = {
  en: [
    "Use saved version",
    "Discard edits in this tab and reload the saved version? Download a copy first to keep your edits.",
  ],
  pt: [
    "Usar versão salva",
    "Descartar mudanças nesta aba e abrir a versão salva? Antes, baixe uma cópia para preservar suas alterações.",
  ],
  fr: [
    "Utiliser la version enregistrée",
    "Abandonner les modifications de cet onglet et recharger la version enregistrée ? Télécharge une copie pour conserver tes modifications.",
  ],
  hi: [
    "सहेजा गया संस्करण खोलें",
    "इस टैब के बदलाव हटाकर सहेजा गया संस्करण खोलें? बदलाव रखने के लिए पहले एक कॉपी डाउनलोड करें।",
  ],
  "zh-CN": [
    "使用已保存的版本",
    "放弃本标签页的修改并重新加载已保存的版本？如需保留修改，请先下载副本。",
  ],
  "zh-TW": [
    "使用已儲存的版本",
    "捨棄此分頁的變更並重新載入已儲存的版本？若要保留變更，請先下載副本。",
  ],
};

export function SaveStatus({ project }: { project: Project }) {
  const state = useSyncExternalStore(subscribeSaves, () => saveStatus(project.id));
  const locale = useStore(editor, (s) => s.locale);
  if (!state) return null;
  const [saving, saved, failed, conflict, download, retry] = words[locale];
  const time =
    state.time &&
    new Date(state.time).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const label =
    state.phase === "saved"
      ? saved
      : state.phase === "saving"
        ? saving
        : state.phase === "conflict"
          ? conflict
          : failed;
  const detail = time ? `${saved} · ${time}` : label;
  if (state.phase === "failed" || state.phase === "conflict") {
    const [useSaved, warning] = conflicts[locale];
    return createPortal(
      <div data-save-state={state.phase} role="alert" title={detail}>
        <span>{label}</span>
        {time && <time aria-label={detail}>{time}</time>}
        <button type="button" onClick={() => downloadBackup(project)}>
          <I.download aria-hidden size={14} /> {download}
        </button>
        {state.phase === "failed" && (
          <button type="button" onClick={() => void saveAcknowledged(project)}>
            {retry}
          </button>
        )}
        {state.phase === "conflict" && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(warning)) reloadSavedVersion(project.id);
            }}
          >
            {useSaved}
          </button>
        )}
      </div>,
      document.body,
    );
  }
  return (
    <span data-save-state={state.phase} aria-live="polite" aria-label={label} title={detail}>
      {state.phase === "saved" ? (
        <I.check aria-hidden size={15} />
      ) : (
        <I.rotate aria-hidden size={15} />
      )}
      <span>{label}</span>
      {state.phase === "saved" && time && <time>{time}</time>}
    </span>
  );
}
