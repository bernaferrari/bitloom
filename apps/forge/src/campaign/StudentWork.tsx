import { lazy, Suspense, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { I } from "../ui/icons";
import { useStore } from "../state/store";
import { desk, startReview, canDiscard } from "./reviewSession";
import { reviewWords } from "./reviewWords";
const ReviewDesk = lazy(() => import("./ReviewDesk"));

const labels = {
  en: [
    "Review computer work",
    "Select up to 200 .bitloom.json files from Learn. Review the class, check a circuit and return feedback. Files stay on this device.",
    "Open student work",
    "Choose a valid computer export under 500 KB.",
    "Close review",
  ],
  pt: [
    "Revisar computador",
    "Selecione até 200 arquivos .bitloom.json de Aprender. Revise a turma, confira circuitos e devolva comentários. Os arquivos ficam neste dispositivo.",
    "Abrir trabalho",
    "Escolha uma exportação válida de até 500 KB.",
    "Fechar revisão",
  ],
  fr: [
    "Évaluer un ordinateur",
    "Choisissez jusqu’à 200 fichiers .bitloom.json du parcours. Examinez les circuits et rendez vos commentaires. Les fichiers restent sur cet appareil.",
    "Ouvrir le travail",
    "Choisissez un fichier valide de moins de 500 Ko.",
    "Fermer",
  ],
  hi: [
    "कंप्यूटर की समीक्षा",
    "सीखें से 200 तक .bitloom.json फ़ाइलें चुनें। परिपथ जाँचें और टिप्पणी लौटाएँ। फ़ाइलें इसी डिवाइस पर रहेंगी।",
    "कार्य खोलें",
    "500 KB से छोटी मान्य फ़ाइल चुनें।",
    "बंद करें",
  ],
  "zh-CN": [
    "检查计算机作业",
    "从学习区选择最多 200 个 .bitloom.json 文件。检查全班电路并返回反馈。文件保留在本机。",
    "打开学生作业",
    "请选择不超过 500 KB 的有效作业文件。",
    "关闭",
  ],
  "zh-TW": [
    "檢查電腦作業",
    "從學習區選擇最多 200 個 .bitloom.json 檔案。檢查全班電路並提供回饋。檔案保留在本機。",
    "開啟學生作業",
    "請選擇不超過 500 KB 的有效作業檔案。",
    "關閉",
  ],
} as const;

export function StudentWork({ locale }: { locale: Locale }) {
  const [title, detail, open, invalid, close] = labels[locale];
  const file = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const files = useStore(desk, (s) => s.files);
  const [paused, setPaused] = useState(files.length > 0);
  const w = reviewWords(locale);
  function reset() {
    startReview([]);
    setPaused(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <section className="cs-doc-section cs-path-review" aria-labelledby="review-title">
      <h2 id="review-title">{title}</h2>
      {files.length === 0 ? (
        <>
          <p className="cs-doc-intro">{detail}</p>
          <input
            ref={file}
            type="file"
            multiple
            hidden
            accept=".json,application/json"
            aria-label={open}
            onChange={(e) => {
              const selected = Array.from(e.currentTarget.files ?? []);
              e.currentTarget.value = "";
              if (selected.length) startReview(selected);
            }}
          />
          <div className="cs-doc-actions">
            <button className="btn" ref={trigger} onClick={() => file.current?.click()}>
              <I.book aria-hidden />
              {open}
            </button>
          </div>
        </>
      ) : paused ? (
        <div className="cs-doc-actions">
          <button className="btn" onClick={() => setPaused(false)}>
            {w("resume")}
          </button>
          <button
            className="btn"
            onClick={() => {
              if (canDiscard(w("discard"))) reset();
            }}
          >
            {close}
          </button>
        </div>
      ) : (
        <Suspense fallback={<p role="status">{title}…</p>}>
          <ReviewDesk {...{ files, locale, invalid, close, reset }} />
        </Suspense>
      )}
    </section>
  );
}
