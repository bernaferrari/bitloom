import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "../i18n";
import { dailyBackup, parseSave, restore, saveFile, type SaveFile } from "../state/saves";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { flushPendingSave } from "../state/storage";
import { I } from "./icons";
import { useModalDialog } from "./useModalDialog";
import { useT } from "./useT";
import "./saves.css";

const copy: Record<Locale, [string, string, string]> = {
  en: [
    "This will replace your projects and progress on this device. Export a copy first if you want to keep them.",
    "Replace progress",
    "Couldn’t save on this device. Check the available storage and try again.",
  ],
  pt: [
    "Isso vai substituir seus projetos e seu progresso neste dispositivo. Para mantê-los, exporte uma cópia antes.",
    "Substituir progresso",
    "Não foi possível salvar. Confira o espaço disponível no dispositivo e tente novamente.",
  ],
  fr: [
    "Ceci remplacera tes projets et ta progression sur cet appareil. Exporte une copie avant de continuer pour les conserver.",
    "Remplacer la progression",
    "Échec de l’enregistrement. Vérifie l’espace disponible et réessaie.",
  ],
  hi: [
    "इस डिवाइस पर आपके प्रोजेक्ट और प्रगति बदल दिए जाएँगे। इन्हें रखना हो तो पहले एक कॉपी निर्यात करें।",
    "प्रगति बदलें",
    "सहेजा नहीं जा सका। डिवाइस पर खाली जगह जाँचें और फिर से कोशिश करें।",
  ],
  "zh-CN": [
    "这会替换本机上的项目和游戏进度。如需保留，请先导出备份。",
    "替换进度",
    "无法保存。请检查设备的可用空间后重试。",
  ],
  "zh-TW": [
    "這會取代本機上的專案和遊戲進度。如需保留，請先匯出備份。",
    "取代進度",
    "無法儲存。請檢查裝置的可用空間後再試一次。",
  ],
};

export function SavesMenu({ consoleMode = false }: { consoleMode?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="title-link"
        data-console-saves={consoleMode || undefined}
        aria-haspopup="dialog"
        aria-label={t("saves.title")}
        title={t("saves.title")}
        onClick={() => setOpen(true)}
      >
        <I.download size={consoleMode ? 17 : 13} aria-hidden />
        <span>{t("saves.title")}</span>
      </button>
      {open && createPortal(<SaveDialog close={() => setOpen(false)} />, document.body)}
    </>
  );
}

function SaveDialog({ close }: { close: () => void }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const [warning, replace, storageError] = copy[locale];
  const title = useId();
  const dialog = useModalDialog(true, close);
  const input = useRef<HTMLInputElement>(null);
  const [daily] = useState(() => dailyBackup());
  const [pending, setPending] = useState<SaveFile | null>(null);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Keep focus on a safe action when the file picker or confirmation disappears.
    if (pending) cancel.current?.focus();
    else if (document.activeElement === document.body || error) choose.current?.focus();
  }, [pending, error]);
  const exportAll = () => {
    setError("");
    try {
      if (!flushPendingSave()) throw new Error();
      const file = saveFile();
      if (!Object.keys(file.data).length) throw new Error();
      const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `forge-save-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      setError(storageError);
    }
  };
  const read = async (file: File) => {
    setReading(true);
    setError("");
    try {
      setPending(parseSave(await file.text()));
    } catch {
      setError(t("saves.bad"));
    } finally {
      setReading(false);
    }
  };
  const accept = () => {
    if (!pending) return;
    try {
      if (!flushPendingSave()) throw new Error();
      restore(pending);
      location.reload();
    } catch {
      setError(storageError);
    }
  };

  return (
    <dialog
      ref={dialog}
      data-save-dialog=""
      role="dialog"
      onKeyDown={(event) => event.stopPropagation()}
      aria-labelledby={title}
      tabIndex={-1}
    >
      <header>
        <h2 id={title}>{t("saves.title")}</h2>
        <button type="button" onClick={close} aria-label={t("gm.close")}>
          <I.x size={17} />
        </button>
      </header>
      <p>{t("saves.note")}</p>
      <button type="button" data-modal-autofocus onClick={exportAll}>
        <I.download size={17} />
        {t("saves.export")}
      </button>
      <input
        hidden
        ref={input}
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void read(file);
        }}
      />
      {pending ? (
        <section>
          <b>{new Date(pending.createdAt).toLocaleString()}</b>
          <p role="alert">{warning}</p>
          <footer>
            <button
              ref={cancel}
              type="button"
              onClick={() => {
                setPending(null);
                setError("");
              }}
            >
              {t("chip.cancel")}
            </button>
            <button type="button" data-replace="" onClick={accept}>
              {replace}
            </button>
          </footer>
        </section>
      ) : (
        <>
          <button
            ref={choose}
            type="button"
            disabled={reading}
            onClick={() => input.current?.click()}
          >
            <I.upload size={17} />
            {t("saves.import")}
          </button>
          {daily && (
            <button
              type="button"
              disabled={reading}
              onClick={() => {
                setPending(daily);
                setError("");
              }}
            >
              <I.rotate size={17} />
              {t("saves.restore", { date: new Date(daily.createdAt).toLocaleDateString() })}
            </button>
          )}
        </>
      )}
      {error && (
        <p role="alert" data-error="">
          {error}
        </p>
      )}
    </dialog>
  );
}
