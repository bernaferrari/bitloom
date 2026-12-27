import { useEffect, useRef } from "react";
import { translate, type Locale } from "../i18n";
import { useModalDialog } from "../ui/useModalDialog";
import { I } from "../ui/icons";
import { forwardingLabel } from "./forwarding";
import { FEEDBACK_LIMIT, hasFeedbackTarget } from "./feedback";
import { stageName, type Feedback, type PathProject } from "./path";
import { downloadEvidence } from "./record";
import { language } from "./words";
import "./feedback.css";

const text = {
  en: {
    title: "Instructor feedback",
    go: "Go to feedback",
    reply: "Your response",
    tip: "Explain what you changed and how you tested it. Export your work to send your response.",
    locked: "Finish the earlier stages and run the computer again to reopen RV32I.",
    keep: "Keep my work and add feedback",
    replace: "Open returned work",
    help: "Keep your current circuits and programs or open the returned copy. A new note replaces your previous note and response.",
    missing:
      "Your computer does not have this stage yet. Export a copy before opening the returned work.",
  },
  pt: {
    title: "Comentário do professor",
    go: "Ver comentário",
    reply: "Sua resposta",
    tip: "Explique o que mudou e como testou. Exporte a atividade para enviar sua resposta.",
    locked: "Conclua as etapas anteriores e execute o computador de novo para reabrir o RV32I.",
    keep: "Manter meu trabalho e adicionar o comentário",
    replace: "Abrir atividade devolvida",
    help: "Mantenha seus circuitos e programas ou abra a cópia devolvida. Um novo comentário substitui o comentário e a resposta anteriores.",
    missing:
      "Seu computador ainda não chegou a essa etapa. Exporte uma cópia antes de abrir a atividade devolvida.",
  },
  fr: {
    title: "Commentaire de l’enseignant",
    go: "Voir le commentaire",
    reply: "Votre réponse",
    tip: "Expliquez vos modifications et vos tests. Exportez votre travail pour envoyer votre réponse.",
    locked: "Terminez les étapes précédentes et relancez l’ordinateur pour rouvrir RV32I.",
    keep: "Garder mon travail et ajouter le commentaire",
    replace: "Ouvrir le travail corrigé",
    help: "Gardez vos circuits et programmes ou ouvrez la copie corrigée. Un nouveau commentaire remplace le précédent et votre réponse.",
    missing:
      "Votre ordinateur n’a pas encore atteint cette étape. Exportez une copie avant d’ouvrir le travail corrigé.",
  },
  hi: {
    title: "शिक्षक की टिप्पणी",
    go: "टिप्पणी देखें",
    reply: "आपका जवाब",
    tip: "बताएँ कि आपने क्या बदला और उसका परीक्षण कैसे किया। जवाब भेजने के लिए अपना काम निर्यात करें।",
    locked: "RV32I दोबारा खोलने के लिए पिछले चरण पूरे करें और कंप्यूटर फिर से चलाएँ।",
    keep: "मेरा काम रखें और टिप्पणी जोड़ें",
    replace: "लौटाया गया काम खोलें",
    help: "अपने सर्किट और प्रोग्राम रख सकते हैं या लौटाई गई कॉपी खोल सकते हैं। नई टिप्पणी पुरानी टिप्पणी और आपके जवाब की जगह लेगी।",
    missing: "आपका कंप्यूटर अभी इस चरण तक नहीं पहुँचा है। लौटाया गया काम खोलने से पहले एक कॉपी निर्यात करें।",
  },
  "zh-CN": {
    title: "教师反馈",
    go: "查看反馈",
    reply: "你的回复",
    tip: "说明你修改了什么、如何测试。导出作业后即可提交回复。",
    locked: "完成之前的关卡并再次运行计算机，即可重新打开 RV32I。",
    keep: "保留我的作业并添加反馈",
    replace: "打开退回的作业",
    help: "你可以保留当前电路和程序，也可以打开退回的副本。新反馈会替换之前的反馈和回复。",
    missing: "你的计算机尚未达到此关卡。请先导出副本，再打开退回的作业。",
  },
  "zh-TW": {
    title: "教師回饋",
    go: "查看回饋",
    reply: "你的回覆",
    tip: "說明你修改了什麼、如何測試。匯出作業後即可提交回覆。",
    locked: "完成之前的關卡並再次執行電腦，即可重新開啟 RV32I。",
    keep: "保留我的作業並新增回饋",
    replace: "開啟退回的作業",
    help: "你可以保留目前的電路與程式，也可以開啟退回的副本。新回饋會取代之前的回饋與回覆。",
    missing: "你的電腦尚未達到此關卡。請先匯出副本，再開啟退回的作業。",
  },
};

const targetName = (note: Feedback, locale: Locale) =>
  note.target === "forwarding"
    ? forwardingLabel(locale)
    : note.target === "processor"
      ? "RV32I"
      : stageName(note.target, locale);

export function FeedbackPanel({
  locale,
  note,
  here,
  locked,
  jump,
  respond,
}: {
  locale: Locale;
  note: Feedback;
  here: boolean;
  locked: boolean;
  jump(): void;
  respond(value: string): void;
}) {
  const w = text[locale];
  const title = useRef<HTMLHeadingElement>(null);
  // The board normally takes focus on navigation. Announce the returned note
  // first, keeping the reply within one Tab of the instructor's question.
  useEffect(() => {
    if (!here && !locked) return;
    const frame = requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [here, locked, note.target, note.comment]);
  return (
    <section data-feedback="" aria-label={w.title}>
      <header>
        <I.note aria-hidden />
        <h2
          ref={title}
          tabIndex={-1}
          aria-describedby={here || locked ? "feedback-question" : undefined}
        >
          {w.title} · {targetName(note, locale)}
        </h2>
        {!here && !locked && (
          <button className="btn" onClick={jump}>
            {w.go}
          </button>
        )}
      </header>
      {(here || locked) && (
        <>
          <p id="feedback-question" dir="auto">
            {note.comment}
          </p>
          {locked && <p role="status">{w.locked}</p>}
          <label htmlFor="feedback-response">{w.reply}</label>
          <textarea
            id="feedback-response"
            rows={2}
            dir="auto"
            aria-describedby="feedback-tip"
            maxLength={FEEDBACK_LIMIT}
            value={note.response}
            onChange={(event) => respond(event.currentTarget.value)}
          />
          <small id="feedback-tip">{w.tip}</small>
        </>
      )}
    </section>
  );
}

export function FeedbackDialog({
  locale,
  current,
  note,
  keep,
  replace,
  close,
}: {
  locale: Locale;
  current: PathProject;
  note: Feedback;
  keep(): void;
  replace(): void;
  close(): void;
}) {
  const w = text[locale];
  const modal = useModalDialog(true, close);
  const available = hasFeedbackTarget(current, note.target);
  return (
    <dialog
      ref={modal}
      className="scrim cs-native-modal"
      aria-labelledby="feedback-title"
      aria-describedby="feedback-help"
      tabIndex={-1}
    >
      <div className="dialog" data-feedback-import="">
        <h2 id="feedback-title">
          {w.title} · {targetName(note, locale)}
        </h2>
        <p dir="auto">{note.comment}</p>
        <p id="feedback-help">{available ? w.help : w.missing}</p>
        {available && (
          <button className="btn primary" onClick={keep}>
            {w.keep}
          </button>
        )}
        <button className="btn" onClick={() => downloadEvidence(current)}>
          <I.download aria-hidden />
          {language(locale)("evidence")}
        </button>
        <button className="btn" onClick={replace}>
          {w.replace}
        </button>
        <button className="btn" onClick={close}>
          {translate(locale, "chip.cancel")}
        </button>
      </div>
    </dialog>
  );
}
