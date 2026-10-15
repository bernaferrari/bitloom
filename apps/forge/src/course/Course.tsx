import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tx, type Text } from "../i18n";
import { editor, loadProject, toast } from "../state/editor";
import { sfx } from "../ui/sound";
import { useStore } from "../state/store";
import { getProgress } from "../state/storage";
import { levelById } from "../game/levels";
import { EXAMPLES } from "../game/examples";
import { startLevel } from "../ui/LevelPanel";
import { I, Logo } from "../ui/icons";
import { LocalePicker } from "../ui/LocalePicker";
import { celebrate } from "../ui/Overlays";
import { PARTS, TOPICS, topicById, type Section, type Topic } from "./syllabus";
import { T, useTx } from "./kit";
import "./install";
import { WIDGETS } from "./registry";
import { markDone, readDone } from "./progress";
import { markTopicComplete } from "../game/research";
import { NextObjective, notifyProgress } from "../ui/Objectives";

/* ---------- Progress ---------- */

export function sectionDone(topic: Topic, s: Section, done: Record<string, boolean>) {
  if (done[`${topic.id}/${s.id}`]) return true;
  if (s.lab?.level && getProgress()[s.lab.level]) return true;
  return false;
}

export const RANKS = [
  {
    at: 0,
    title: T(
      "Bit Apprentice",
      "Aprendiz de Bits",
      "Apprenti des bits",
      "बिट अप्रेंटिस",
      "位元學徒",
      "比特学徒",
    ),
    icon: "🔹",
  },
  {
    at: 0.1,
    title: T(
      "Gate Builder",
      "Construtor de Portas",
      "Bâtisseur de portes",
      "गेट बिल्डर",
      "邏輯閘建造者",
      "逻辑门建造者",
    ),
    icon: "🔧",
  },
  {
    at: 0.25,
    title: T(
      "Chip Designer",
      "Projetista de Chips",
      "Concepteur de puces",
      "चिप डिज़ाइनर",
      "晶片設計師",
      "芯片设计师",
    ),
    icon: "🧩",
  },
  {
    at: 0.45,
    title: T(
      "Machine Programmer",
      "Programador de Máquinas",
      "Programmeur machine",
      "मशीन प्रोग्रामर",
      "機器程式設計師",
      "机器程序员",
    ),
    icon: "⌨️",
  },
  {
    at: 0.65,
    title: T(
      "CPU Architect",
      "Arquiteto de CPU",
      "Architecte de CPU",
      "CPU आर्किटेक्ट",
      "CPU 架構師",
      "CPU 架构师",
    ),
    icon: "🏛️",
  },
  {
    at: 0.85,
    title: T(
      "GPU Engineer",
      "Engenheiro de GPU",
      "Ingénieur GPU",
      "GPU इंजीनियर",
      "GPU 工程師",
      "GPU 工程师",
    ),
    icon: "🚀",
  },
];

export function rankFor(frac: number) {
  return [...RANKS].reverse().find((r) => frac >= r.at)!;
}

export function betaStars() {
  let n = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith("forge:beta:") && k.endsWith(":stars"))
        n += Number(localStorage.getItem(k) ?? 0);
    }
  } catch {
    /* ignore */
  }
  return n;
}

export function courseProgress() {
  const done = readDone();
  const ready = TOPICS.filter((t) => t.status === "ready");
  const total = ready.reduce((n, t) => n + t.sections.length, 0);
  const got = ready.reduce(
    (n, t) => n + t.sections.filter((s) => sectionDone(t, s, done)).length,
    0,
  );
  return { total, got };
}

/* ---------- Screen ---------- */

export function Course() {
  const t = useTx();
  const topicId = useStore(editor, (s) => s.courseTopic);
  const [done, setDone] = useState(readDone);
  const topic = topicById(topicId) ?? TOPICS[0]!;
  const firstOpen = Math.max(
    0,
    topic.sections.findIndex((s) => !sectionDone(topic, s, done)),
  );
  const [step, setStep] = useState(firstOpen);
  useEffect(
    () =>
      setStep(
        Math.max(
          0,
          topic.sections.findIndex((s) => !sectionDone(topic, s, readDone())),
        ),
      ),
    [topic.id],
  );
  const section = topic.sections[step];
  const go = (id: string) => editor.set({ courseTopic: id });
  const idx = TOPICS.indexOf(topic);
  const nextTopic = TOPICS.slice(idx + 1).find((x) => x.status === "ready") ?? TOPICS[idx + 1];

  const solve = useCallback(
    (sid: string) => {
      markDone(`${topic.id}/${sid}`);
      setDone(readDone());
      celebrate();
    },
    [topic.id],
  );
  // A topic counts as researched once every card in it is done.
  useEffect(() => {
    for (const tp of TOPICS)
      if (tp.sections.length && tp.sections.every((x) => sectionDone(tp, x, done)))
        markTopicComplete(tp.id);
    notifyProgress();
  }, [done]);

  const prog = useMemo(() => courseProgress(), [done]);
  const rank = rankFor(prog.got / Math.max(1, prog.total));
  const stars = useMemo(() => betaStars(), [done]);
  const lastRank = useRef(rank.title.en);
  useEffect(() => {
    if (lastRank.current !== rank.title.en) {
      lastRank.current = rank.title.en;
      toast(
        `${rank.icon} ${t(T("New rank:", "Novo nível:", "Nouveau rang :", "नई रैंक:", "新等級：", "新等级："))} ${t(rank.title)}!`,
        "ok",
      );
      sfx("unlock");
    }
  }, [rank, t]);

  return (
    <div className="course">
      <header className="course-top">
        <button className="brand" onClick={() => editor.set({ screen: "home" })}>
          <Logo />
          <span className="wordmark">Forge</span>
        </button>
        <span className="course-title">
          {t(
            T(
              "Computation Structures, by doing",
              "Estruturas Computacionais, na prática",
              "Structures de calcul, par la pratique",
              "कंप्यूटेशन स्ट्रक्चर्स, करके सीखो",
              "計算結構，動手學",
              "计算结构，动手学",
            ),
          )}
        </span>
        <div className="forge-right">
          <NextObjective className="btn sm go next-pill" />
          <div
            className="rank-pill"
            title={t(T("Your rank", "Seu nível", "Ton rang", "तुम्हारी रैंक", "你的等級", "你的等级"))}
          >
            <span>{rank.icon}</span>
            {t(rank.title)}
            {stars > 0 && <b>★ {stars}</b>}
          </div>
          <div className="prog-pill">
            <div className="bar">
              <i
                className={`${true && `${(prog.got / Math.max(1, prog.total)) * 100}%` != null ? " forge-layout-width" : ""}`}
                style={
                  {
                    "--forge-layout-width": layoutLength(
                      `${(prog.got / Math.max(1, prog.total)) * 100}%`,
                    ),
                  } as CSSProperties
                }
              />
            </div>
            {prog.got}/{prog.total}
          </div>
          <LocalePicker />
        </div>
      </header>
      <div className="course-body">
        <nav className="course-nav scroll">
          {PARTS.map((p, pi) => (
            <div key={pi} className="nav-part">
              <div className="label">
                {pi + 1}. {t(p)}
              </div>
              {TOPICS.filter((x) => x.part === pi).map((x) => {
                const n = x.sections.length;
                const got = x.sections.filter((s) => sectionDone(x, s, done)).length;
                return (
                  <button
                    key={x.id}
                    className={`nav-topic${x.id === topic.id ? " on" : ""}${x.status === "soon" ? " soon" : ""}`}
                    onClick={() => go(x.id)}
                  >
                    <Ring value={n ? got / n : 0} soon={x.status === "soon"} />
                    <span className="code">{x.code}</span>
                    <span className="name">{t(x.title)}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <main className="course-main scroll">
          <select className="mobile-topics" value={topic.id} onChange={(e) => go(e.target.value)}>
            {TOPICS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.code} · {t(x.title)}
                {x.status === "soon" ? " (soon)" : ""}
              </option>
            ))}
          </select>
          <div className="topic-head">
            <span className="code-chip">{topic.code}</span>
            <h1>{t(topic.title)}</h1>
            <p>{t(topic.tagline)}</p>
          </div>
          {topic.status === "soon" ? (
            <SoonCard topic={topic} />
          ) : (
            <>
              <div className="steps">
                {topic.sections.map((s, i) => (
                  <button
                    key={s.id}
                    className={`step${i === step ? " on" : ""}${sectionDone(topic, s, done) ? " done" : ""}`}
                    onClick={() => setStep(i)}
                  >
                    <span>{sectionDone(topic, s, done) ? "✓" : i + 1}</span>
                    <small>{t(s.title)}</small>
                  </button>
                ))}
              </div>
              {section && (
                <SectionCard
                  key={`${topic.id}/${section.id}`}
                  topic={topic}
                  section={section}
                  done={sectionDone(topic, section, done)}
                  onSolve={() => solve(section.id)}
                  onNext={() => {
                    if (step < topic.sections.length - 1) setStep(step + 1);
                    else if (nextTopic) go(nextTopic.id);
                  }}
                  isLast={step === topic.sections.length - 1}
                  nextTopic={nextTopic}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function Ring({ value, soon }: { value: number; soon: boolean }) {
  const r = 8;
  const c = 2 * Math.PI * r;
  return (
    <svg width={20} height={20} className="ring">
      <circle cx={10} cy={10} r={r} className="ring-bg" />
      {!soon && (
        <circle
          cx={10}
          cy={10}
          r={r}
          className="ring-fg"
          strokeDasharray={`${c * value} ${c}`}
          transform="rotate(-90 10 10)"
        />
      )}
      {value >= 1 && <path d="M6.5 10.3l2.2 2.2 4.6-4.8" className="ring-check" />}
    </svg>
  );
}

function SectionCard({
  topic,
  section,
  done,
  onSolve,
  onNext,
  isLast,
  nextTopic,
}: {
  topic: Topic;
  section: Section;
  done: boolean;
  onSolve: () => void;
  onNext: () => void;
  isLast: boolean;
  nextTopic?: Topic;
}) {
  const t = useTx();
  const [why, setWhy] = useState(done);
  const [deeper, setDeeper] = useState(false);
  useEffect(() => {
    if (done) setWhy(true);
  }, [done]);
  const W = section.widget ? WIDGETS[section.widget] : null;
  const openLab = () => {
    const lab = section.lab!;
    editor.set({ fromCourse: true });
    if (lab.level) {
      const lv = levelById(lab.level);
      if (lv) startLevel(lv);
    } else if (lab.example) {
      const ex = EXAMPLES.find((e) => e.id === lab.example);
      if (ex) {
        loadProject(ex.build());
        editor.set({ running: true, ...(ex.speed ? { speed: ex.speed } : {}) });
        markDone(`${topic.id}/${section.id}`);
      }
    }
    editor.set({ screen: "editor" });
  };
  return (
    <section className="card-x">
      <h2>{t(section.title)}</h2>
      {W ? <W onSolve={onSolve} solved={done} /> : null}
      {section.lab && (
        <div className={`lab-cta${W ? " small" : ""}`}>
          {!W && <div className="lab-art">🧪</div>}
          <div>
            <b>{t(section.lab.label)}</b>
            {!W && (
              <p>
                {t(
                  T(
                    "Learn it with your hands in the circuit lab. You'll come back here when you're done.",
                    "Aprenda com as mãos no laboratório de circuitos. Você volta aqui quando terminar.",
                    "Apprends-le avec tes mains au labo. Tu reviendras ici après.",
                    "इसे सर्किट लैब में खुद बनाकर सीखो। पूरा होने पर तुम यहीं वापस आओगे।",
                    "到電路實驗室親手學會它。完成後會回到這裡。",
                    "到电路实验室亲手学会它。完成后会回到这里。",
                  ),
                )}
              </p>
            )}
          </div>
          <button className={`btn ${done ? "" : "go"}`} onClick={openLab}>
            {done ? "✓ " : ""}
            {t(
              T(
                "Open the lab",
                "Abrir o laboratório",
                "Ouvrir le labo",
                "लैब खोलो",
                "開啟實驗室",
                "打开实验室",
              ),
            )}{" "}
            <I.arrowRight size={13} />
          </button>
        </div>
      )}
      <div className={`why${why ? " open" : ""}`}>
        {why ? (
          <>
            <div className="why-head">
              💡{" "}
              {t(
                T(
                  "Why it works",
                  "Por que funciona",
                  "Pourquoi ça marche",
                  "यह काम क्यों करता है",
                  "為什麼行得通",
                  "为什么行得通",
                ),
              )}
            </div>
            <p>{t(section.simple)}</p>
            <button className="deeper-btn" onClick={() => setDeeper(!deeper)}>
              🎓{" "}
              {t(
                T(
                  "Go deeper (university level)",
                  "Ir mais fundo (nível universitário)",
                  "Approfondir (niveau universitaire)",
                  "और गहराई में (यूनिवर्सिटी लेवल)",
                  "深入一點（大學程度）",
                  "再深入一点（大学水平）",
                ),
              )}{" "}
              {deeper ? "▴" : "▾"}
            </button>
            {deeper && <p className="deep">{t(section.deeper)}</p>}
          </>
        ) : (
          <button className="peek" onClick={() => setWhy(true)}>
            {t(
              T(
                "Stuck? Show me the idea",
                "Travou? Mostre a ideia",
                "Bloqué ? Montre-moi l’idée",
                "अटक गए? आइडिया दिखाओ",
                "卡住了？給我看看思路",
                "卡住了？给我看看思路",
              ),
            )}
          </button>
        )}
      </div>
      <div className="card-foot">
        <button className={`btn ${done ? "primary" : "ghost"}`} onClick={onNext}>
          {isLast
            ? nextTopic
              ? `${t(T("Next topic", "Próximo tópico", "Sujet suivant", "अगला टॉपिक", "下一個主題", "下一个主题"))}: ${t(nextTopic.title)}`
              : t(T("Finish", "Concluir", "Terminer", "पूरा करो", "完成", "完成"))
            : t(T("Next", "Próximo", "Suivant", "आगे", "下一步", "下一步"))}{" "}
          <I.arrowRight size={13} />
        </button>
      </div>
    </section>
  );
}

function SoonCard({ topic }: { topic: Topic }) {
  const t = useTx();
  return (
    <section className="card-x soon-card">
      <div className="soon-badge">
        {t(T("Being built", "Em construção", "En construction", "बन रहा है", "建置中", "建设中"))}
      </div>
      <h2>
        {t(
          T(
            "What you'll build here",
            "O que você vai construir aqui",
            "Ce que tu construiras ici",
            "तुम यहाँ क्या बनाओगे",
            "你會在這裡做出什麼",
            "你会在这里做出什么",
          ),
        )}
      </h2>
      <p className="big">{t(topic.build ?? ({ en: "" } as Text))}</p>
      <p className="w-note">
        {t(
          T(
            "Meanwhile, the circuit lab already has everything you need to start: try the GPU example or the campaign.",
            "Enquanto isso, o laboratório já tem tudo para começar: experimente o exemplo de GPU ou a campanha.",
            "En attendant, le labo a déjà tout pour commencer : essaie l’exemple GPU ou la campagne.",
            "तब तक, सर्किट लैब में शुरू करने के लिए सब कुछ है: GPU वाला उदाहरण या कैंपेन आज़माओ।",
            "在那之前，電路實驗室已經有你開始所需的一切：試試 GPU 範例或闖關模式吧。",
            "在那之前，电路实验室已经有你开始所需的一切：试试 GPU 示例或闯关模式吧。",
          ),
        )}
      </p>
      <button className="btn go" onClick={() => editor.set({ screen: "home" })}>
        {t(
          T(
            "Go to the lab",
            "Ir ao laboratório",
            "Aller au labo",
            "लैब में चलो",
            "前往實驗室",
            "前往实验室",
          ),
        )}{" "}
        <I.arrowRight size={13} />
      </button>
    </section>
  );
}

export const courseTitle = (id: string, locale: Parameters<typeof tx>[1]) => {
  const tp = topicById(id);
  return tp ? tx(tp.title, locale) : "";
};
