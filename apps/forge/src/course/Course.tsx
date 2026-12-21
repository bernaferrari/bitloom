import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tx, type Text } from "../i18n";
import { editor, loadProject, toast } from "../state/editor";
import { sfx } from "../ui/sound";
import { useStore } from "../state/store";
import { labBalance } from "../game/labGrants";
import { readRoute, rememberRoute } from "../game/buildProjects";
import { openMachine } from "../state/consoleSession";
import { buildCopy } from "../ui/buildCopy";
import { levelById } from "../game/levels";
import { EXAMPLES } from "../game/examples";
import { startLevel } from "../ui/LevelPanel";
import { I } from "../ui/icons";
import { AppHeader } from "../ui/AppNav";
import { LocalePicker } from "../ui/LocalePicker";
import { PARTS, TOPICS, topicById, type Section, type Topic } from "./syllabus";
import { T, useTx } from "./kit";
import "./install";
import "./course.css";
import { WIDGETS } from "./registry";
import { markDone, readDone, sectionDone } from "./progress";
import { markTopicComplete } from "../game/research";
import { goToNode, notifyProgress } from "../ui/Objectives";
import { programText } from "../cpu8/programCopy";
import { practiceFor } from "./practice";

/* ---------- Copy ---------- */

const C = {
  labCredits: T("Lab credits", "Créditos de laboratório", "Crédits de labo", "लैब क्रेडिट", "實驗點數", "实验点数"),
  grant: T("+1 lab credit", "+1 crédito de laboratório", "+1 crédit de labo", "+1 लैब क्रेडिट", "+1 實驗點數", "+1 实验点数"),
  labTools: T(
    "Use lab credits for optional circuit tools",
    "Use os créditos para obter ferramentas opcionais de circuitos",
    "Utilise tes crédits pour obtenir des outils de circuit facultatifs",
    "अतिरिक्त सर्किट उपकरणों के लिए लैब क्रेडिट इस्तेमाल करो",
    "用實驗點數取得額外的電路工具",
    "用实验点数获取额外的电路工具",
  ),
  course: T("Course", "Curso", "Cours", "कोर्स", "課程", "课程"),
  syllabus: T("Syllabus", "Programa", "Programme", "सिलेबस", "課程大綱", "课程大纲"),
  close: T("Close", "Fechar", "Fermer", "बंद करो", "關閉", "关闭"),
  chapter: T("Chapter {n}", "Capítulo {n}", "Chapitre {n}", "अध्याय {n}", "第 {n} 章", "第 {n} 章"),
  stepsDone: T("steps done", "passos feitos", "étapes faites", "स्टेप पूरे", "個步驟已完成", "个步骤已完成"),
  steps: T("steps", "passos", "étapes", "स्टेप", "個步驟", "个步骤"),
  min: T("min", "min", "min", "मिनट", "分鐘", "分钟"),
  stepOf: T("Step {n} of {m}", "Passo {n} de {m}", "Étape {n} sur {m}", "स्टेप {n} / {m}", "第 {n} 步，共 {m} 步", "第 {n} 步，共 {m} 步"),
  previous: T("Previous", "Anterior", "Précédent", "पिछला", "上一步", "上一步"),
  next: T("Next", "Próximo", "Suivant", "आगे", "下一步", "下一步"),
  skip: T("Skip for now", "Pular por enquanto", "Passer pour l’instant", "अभी छोड़ो", "先跳過", "先跳过"),
  nextTopic: T("Next topic", "Próximo tópico", "Sujet suivant", "अगला टॉपिक", "下一個主題", "下一个主题"),
  finish: T("Finish", "Concluir", "Terminer", "पूरा करो", "完成", "完成"),
  showIdea: T("Show the idea", "Mostrar a ideia", "Afficher l’idée", "आइडिया दिखाओ", "顯示核心概念", "显示核心概念"),
  idea: T("Idea", "Ideia", "Idée", "आइडिया", "核心概念", "核心概念"),
  deeper: T("Go deeper", "Ir mais fundo", "Approfondir", "और गहराई में", "深入一點", "再深入一点"),
  deeperSub: T("University level", "Nível universitário", "Niveau universitaire", "यूनिवर्सिटी लेवल", "大學程度", "大学水平"),
  openAgain: T("Open again", "Abrir de novo", "Rouvrir", "फिर से खोलो", "再次開啟", "再次打开"),
  labPuzzle: T("Puzzle", "Desafio", "Défi", "पहेली", "關卡", "关卡"),
  labCircuit: T("Ready-made circuit", "Circuito pronto", "Circuit tout prêt", "तैयार सर्किट", "現成電路", "现成电路"),
  labPuzzleSub: T(
    "Solve it on the board and this step is ticked. The Course button brings you back.",
    "Resolva na placa e este passo fica marcado. O botão Curso traz você de volta.",
    "Résous-le sur la planche et cette étape est cochée. Le bouton Cours te ramène ici.",
    "इसे बोर्ड पर हल करो, यह स्टेप पूरा हो जाएगा। कोर्स बटन तुम्हें वापस ले आएगा।",
    "在電路板上解開它，這一步就會打勾。按「課程」按鈕就能回來。",
    "在电路板上解开它，这一步就会打勾。按“课程”按钮就能回来。",
  ),
  labCircuitSub: T(
    "Opens running in the editor, so you can poke at it. The Course button brings you back.",
    "Abre rodando no editor, para você mexer. O botão Curso traz você de volta.",
    "S’ouvre en marche dans l’éditeur, pour que tu le manipules. Le bouton Cours te ramène ici.",
    "एडिटर में चलता हुआ खुलेगा, ताकि तुम छेड़छाड़ कर सको। कोर्स बटन तुम्हें वापस ले आएगा।",
    "會在編輯器中直接執行，讓你動手玩。按「課程」按鈕就能回來。",
    "会在编辑器中直接运行，让你动手玩。按“课程”按钮就能回来。",
  ),
  openPuzzle: T("Open puzzle", "Abrir desafio", "Ouvrir le défi", "पहेली खोलो", "開啟關卡", "打开关卡"),
  openCircuit: T("Open circuit", "Abrir circuito", "Ouvrir le circuit", "सर्किट खोलो", "開啟電路", "打开电路"),
  playAgain: T("Play again", "Jogar de novo", "Rejouer", "फिर खेलो", "再玩一次", "再玩一次"),
  practise: T("Practise it on the Puzzle map", "Pratique no Mapa de desafios", "Entraîne-toi sur la carte des défis", "पहेली मैप पर अभ्यास करो", "到關卡地圖練習", "到关卡地图练习"),
  practiseSub: T(
    "Puzzles that use this lesson. Each one you solve counts towards this skill on your Progress page.",
    "Desafios que usam esta lição. Cada um resolvido conta para esta habilidade na página Progresso.",
    "Des défis qui utilisent cette leçon. Chacun résolu compte pour cette compétence dans ta Progression.",
    "इस पाठ वाली पहेलियाँ। हर हल की गई पहेली तुम्हारी प्रगति में इस कौशल को बढ़ाती है।",
    "會用到這一課的關卡。每解開一關，都會算進「進度」頁上的這項技能。",
    "会用到这一课的关卡。每解开一关，都会算进“进度”页上的这项技能。",
  ),
  locked: T("Unlocks on the map", "Libera no mapa", "Se débloque sur la carte", "मैप पर खुलेगा", "在地圖上解鎖", "在地图上解锁"),
  solved: T("Solved", "Resolvido", "Résolu", "हल हो गया", "已解開", "已解开"),
  cpuProgram: T("CPU program", "Programa da CPU", "Programme CPU", "CPU प्रोग्राम", "CPU 程式", "CPU 程序"),
  done: T("Done", "Feito", "Fait", "पूरा", "已完成", "已完成"),
  rank: T("Your rank", "Seu nível", "Ton rang", "तुम्हारी रैंक", "你的等級", "你的等级"),
  newRank: T("New rank:", "Novo nível:", "Nouveau rang :", "नई रैंक:", "新等級：", "新等级："),
  topicDone: T(
    "Topic complete.",
    "Tópico concluído.",
    "Sujet terminé.",
    "टॉपिक पूरा हुआ।",
    "主題完成。",
    "主题完成。",
  ),
};

const fill = (s: string, n: number, m: number) => s.replace("{n}", String(n)).replace("{m}", String(m));

/* ---------- Progress ---------- */

export { sectionDone };

export const RANKS = [
  { at: 0, title: T("Bit Apprentice", "Aprendiz de Bits", "Apprenti des bits", "बिट अप्रेंटिस", "位元學徒", "比特学徒") },
  { at: 0.1, title: T("Gate Builder", "Construtor de Portas", "Bâtisseur de portes", "गेट बिल्डर", "邏輯閘建造者", "逻辑门建造者") },
  { at: 0.25, title: T("Chip Designer", "Projetista de Chips", "Concepteur de puces", "चिप डिज़ाइनर", "晶片設計師", "芯片设计师") },
  { at: 0.45, title: T("Machine Programmer", "Programador de Máquinas", "Programmeur machine", "मशीन प्रोग्रामर", "機器程式設計師", "机器程序员") },
  { at: 0.65, title: T("CPU Architect", "Arquiteto de CPU", "Architecte de CPU", "CPU आर्किटेक्ट", "CPU 架構師", "CPU 架构师") },
  { at: 0.85, title: T("GPU Engineer", "Engenheiro de GPU", "Ingénieur GPU", "GPU इंजीनियर", "GPU 工程師", "GPU 工程师") },
];

export function rankFor(frac: number) {
  return [...RANKS].reverse().find((r) => frac >= r.at)!;
}

export function betaStars() {
  let n = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith("forge:beta:") && k.endsWith(":stars")) n += Number(localStorage.getItem(k) ?? 0);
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
  const got = ready.reduce((n, t) => n + t.sections.filter((s) => sectionDone(t, s, done)).length, 0);
  return { total, got };
}

/** A rough reading-and-doing estimate: a widget is a few minutes, a trip to the editor a few more. */
export function topicMinutes(topic: Topic) {
  const raw = topic.sections.reduce((n, s) => n + (s.widget ? 4 : 0) + (s.lab ? 5 : 0), 0);
  return Math.max(5, Math.round(raw / 5) * 5);
}

const pct = (frac: number) => `${Math.round(Math.min(1, Math.max(0, frac)) * 100)}%`;

/* ---------- Screen ---------- */

export function Course() {
  const t = useTx();
  const locale = useStore(editor, (s) => s.locale);
  const topicId = useStore(editor, (s) => s.courseTopic);
  const [done, setDone] = useState(readDone);
  const [navOpen, setNavOpen] = useState(false);
  const topic = topicById(topicId) ?? TOPICS[0]!;
  const firstOpen = (tp: Topic, d: Record<string, boolean>) =>
    Math.max(
      0,
      tp.sections.findIndex((s) => !sectionDone(tp, s, d)),
    );
  const [step, setStep] = useState(() => firstOpen(topic, done));
  const pendingStep = useRef<number | null>(null);
  useEffect(() => {
    const wanted = pendingStep.current;
    pendingStep.current = null;
    setStep(wanted ?? firstOpen(topic, readDone()));
  }, [topic.id]);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    mainRef.current?.scrollTo?.({ top: 0 });
  }, [topic.id, step]);

  useEffect(() => {
    document.querySelector(".cs-here")?.scrollIntoView?.({ block: navOpen ? "center" : "nearest" });
  }, [navOpen, topic.id]);

  const section = topic.sections[step];
  const go = (id: string, at?: number) => {
    setNavOpen(false);
    if (id === topic.id) {
      if (at !== undefined) setStep(at);
      return;
    }
    pendingStep.current = at ?? null;
    editor.set({ courseTopic: id });
  };
  const idx = TOPICS.indexOf(topic);
  const nextTopic = TOPICS.slice(idx + 1).find((x) => x.status === "ready") ?? TOPICS[idx + 1];
  const prevTopic = TOPICS.slice(0, idx).reverse().find((x) => x.status === "ready");

  const solve = useCallback(
    (sid: string) => {
      const before = labBalance();
      markDone(`${topic.id}/${sid}`);
      setDone(readDone());
      if (labBalance() > before) toast(tx(C.grant, locale), "ok");
    },
    [topic.id, locale],
  );
  // A topic counts as researched once every card in it is done.
  useEffect(() => {
    for (const tp of TOPICS)
      if (tp.sections.length && tp.sections.every((x) => sectionDone(tp, x, done))) markTopicComplete(tp.id);
    notifyProgress();
  }, [done]);

  const prog = useMemo(() => courseProgress(), [done]);
  const balance = useMemo(() => labBalance(), [done]);
  const rank = rankFor(prog.got / Math.max(1, prog.total));
  const lastRank = useRef(rank.title.en);
  useEffect(() => {
    if (lastRank.current !== rank.title.en) {
      lastRank.current = rank.title.en;
      toast(`${t(C.newRank)} ${t(rank.title)}`, "ok");
      sfx("unlock");
    }
  }, [rank, t]);

  const isDone = (s: Section) => sectionDone(topic, s, done);
  const topicGot = topic.sections.filter(isDone).length;
  const allDone = topic.sections.length > 0 && topicGot === topic.sections.length;

  const goPrev = () => {
    if (step > 0) setStep(step - 1);
    else if (prevTopic) go(prevTopic.id, prevTopic.sections.length - 1);
  };
  const goNext = () => {
    if (step < topic.sections.length - 1) setStep(step + 1);
    else if (nextTopic) go(nextTopic.id);
  };
  const isLast = step === topic.sections.length - 1;
  const sectionIsDone = section ? isDone(section) : false;

  return (
    <div className="course">
      <AppHeader current="course">
        <LocalePicker compact />
      </AppHeader>
      <div className={`cs-course-body${navOpen ? " cs-nav-open" : ""}`}>
        <button
          className="cs-scrim"
          aria-label={t(C.close)}
          tabIndex={navOpen ? 0 : -1}
          onClick={() => setNavOpen(false)}
        />
        <aside className="cs-side" aria-label={t(C.syllabus)}>
          <div className="cs-side-head">
            <div className="cs-side-title">
              <span className="cs-side-name">{t(C.course)}</span>
              <button className="cs-icon-btn cs-side-close" aria-label={t(C.close)} onClick={() => setNavOpen(false)}>
                <I.x size={16} />
              </button>
            </div>
            <div className="cs-meter" aria-hidden>
              <i className="forge-layout-width" style={{ "--forge-layout-width": layoutLength(pct(prog.got / Math.max(1, prog.total))) } as CSSProperties} />
            </div>
            <div className="cs-side-stats">
              <span>
                <b className="mono">
                  {prog.got}/{prog.total}
                </b>{" "}
                {t(C.stepsDone)}
              </span>
              <span className="cs-rank" title={t(C.rank)}>
                {t(rank.title)}
              </span>
            </div>
          </div>
          <nav className="cs-side-scroll">
            {PARTS.map((p, pi) => {
              const list = TOPICS.filter((x) => x.part === pi);
              const all = list.reduce((n, x) => n + x.sections.length, 0);
              const got = list.reduce((n, x) => n + x.sections.filter((s) => sectionDone(x, s, done)).length, 0);
              return (
                <section key={pi} className="cs-chapter">
                  <h3>
                    <span className="cs-chapter-n" data-done={(all > 0 && got === all) || undefined} aria-hidden>
                      {String(pi + 1).padStart(2, "0")}
                    </span>
                    <span className="cs-chapter-names">
                      <small>{t(C.chapter).replace("{n}", String(pi + 1))}</small>
                      {t(p)}
                    </span>
                  </h3>
                  {list.map((x) => {
                    const n = x.sections.length;
                    const got = x.sections.filter((s) => sectionDone(x, s, done)).length;
                    const here = x.id === topic.id;
                    return (
                      <div key={x.id} className={`cs-topic${here ? " cs-here" : ""}`}>
                        <button
                          className="cs-topic-btn"
                          aria-current={here ? "page" : undefined}
                          onClick={() => go(x.id)}
                        >
                          <Ring value={n ? got / n : 0} />
                          <span className="cs-topic-name">{t(x.title)}</span>
                          <span className="cs-topic-code">{x.code}</span>
                        </button>
                        {here && n > 0 && (
                          <ol className="cs-sec-list">
                            {x.sections.map((s, i) => (
                              <li key={s.id}>
                                <button
                                  className={`cs-sec${i === step ? " cs-on" : ""}${sectionDone(x, s, done) ? " cs-ok" : ""}`}
                                  aria-current={i === step ? "step" : undefined}
                                  onClick={() => go(x.id, i)}
                                >
                                  <span className="cs-sec-dot" aria-hidden>
                                    {sectionDone(x, s, done) && <I.check size={10} />}
                                  </span>
                                  <span>{t(s.title)}</span>
                                </button>
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    );
                  })}
                </section>
              );
            })}
          </nav>
        </aside>
        <main className="cs-main cs-kit-paper" ref={mainRef}>
          <div className="cs-column">
            <button className="btn cs-syllabus-btn" onClick={() => setNavOpen(true)}>
              <I.book size={15} />
              {t(C.syllabus)}
            </button>
            <header className="cs-topic-head">
              <div className="cs-kicker">
                {t(C.chapter).replace("{n}", String(topic.part + 1))} · {t(PARTS[topic.part]!)} · <span className="cs-code">{topic.code}</span>
              </div>
              <h1>{t(topic.title)}</h1>
              <p className="cs-why">{t(topic.tagline)}</p>
              {topic.sections.length > 0 && (
                <div className="cs-meta">
                  <span>
                    ≈ {topicMinutes(topic)} {t(C.min)}
                  </span>
                  <span aria-hidden>·</span>
                  <span>
                    {topicGot}/{topic.sections.length} {t(C.steps)}
                  </span>
                  {allDone && (
                    <span className="cs-meta-done">
                      <I.check size={13} /> {t(C.done)}
                    </span>
                  )}
                  <button
                    type="button"
                    data-course-tools=""
                    title={t(C.labTools)}
                    onClick={() => {
                      rememberRoute(readRoute() ?? "sum");
                      openMachine();
                    }}
                  >
                    <I.flask size={14} aria-hidden />
                    <span>{t(C.labCredits)} <b>{balance}</b></span>
                    <span aria-hidden>·</span>
                    <span>{buildCopy(locale)[0]}</span>
                    <I.arrowRight size={14} aria-hidden />
                  </button>
                </div>
              )}
            </header>
            {topic.status === "soon" || !section ? (
              <SoonCard topic={topic} />
            ) : (
              <>
                <div className="cs-steps" role="tablist" aria-label={t(C.steps)}>
                  {topic.sections.map((s, i) => (
                    <button
                      key={s.id}
                      role="tab"
                      aria-selected={i === step}
                      aria-label={`${fill(t(C.stepOf), i + 1, topic.sections.length)}: ${t(s.title)}`}
                      title={t(s.title)}
                      className={`cs-seg${i === step ? " cs-on" : ""}${isDone(s) ? " cs-ok" : ""}`}
                      onClick={() => setStep(i)}
                    >
                      <i />
                    </button>
                  ))}
                </div>
                <SectionCard
                  key={`${topic.id}/${section.id}`}
                  topic={topic}
                  section={section}
                  stepLabel={fill(t(C.stepOf), step + 1, topic.sections.length)}
                  done={sectionIsDone}
                  onSolve={() => solve(section.id)}
                />
                {isLast && allDone && <p className="cs-topic-done">{t(C.topicDone)}</p>}
                <nav className="cs-pager">
                  <button className="btn cs-btn" onClick={goPrev} disabled={step === 0 && !prevTopic}>
                    <I.arrowLeft size={14} />
                    {t(C.previous)}
                  </button>
                  <button className={`btn cs-btn${sectionIsDone ? " cs-primary" : ""}`} onClick={goNext} disabled={isLast && !nextTopic}>
                    <span className="cs-pager-label">
                      {isLast
                        ? nextTopic
                          ? `${t(C.nextTopic)}: ${t(nextTopic.title)}`
                          : t(C.finish)
                        : sectionIsDone
                          ? t(C.next)
                          : t(C.skip)}
                    </span>
                    <I.arrowRight size={14} />
                  </button>
                </nav>
                <Practice topic={topic} />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

/** A topic's progress: a small square that fills from the bottom, a green check once complete. */
function Ring({ value }: { value: number }) {
  if (value >= 1)
    return (
      <span className="cs-ring cs-ring-full" aria-hidden>
        <I.check size={10} />
      </span>
    );
  return (
    <span className="cs-ring" aria-hidden>
      {value > 0 && <i className="forge-layout-height" style={{ "--forge-layout-height": layoutLength(pct(value)) } as CSSProperties} />}
    </span>
  );
}

function SectionCard({
  topic,
  section,
  stepLabel,
  done,
  onSolve,
}: {
  topic: Topic;
  section: Section;
  stepLabel: string;
  done: boolean;
  onSolve: () => void;
}) {
  const t = useTx();
  const [why, setWhy] = useState(done || !section.widget);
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
        loadProject(ex.build(editor.get().locale));
        editor.set({ running: true, ...(ex.speed ? { speed: ex.speed } : {}) });
        markDone(`${topic.id}/${section.id}`);
      }
    }
    editor.set({ screen: "editor" });
  };
  return (
    <article className="cs-card">
      <header className="cs-card-head">
        <span className="cs-eyebrow">{stepLabel}</span>
        <h2>{t(section.title)}</h2>
      </header>
      {W ? (
        <div className="cs-widget">
          <W onSolve={onSolve} solved={done} />
        </div>
      ) : null}
      {section.lab && (
        <div className={`cs-lab${W ? "" : " cs-lab-main"}`}>
          <span className="cs-lab-icon" aria-hidden>
            <I.flask size={16} />
          </span>
          <div className="cs-lab-text">
            <small>{t(section.lab.level ? C.labPuzzle : C.labCircuit)}</small>
            <b>{t(section.lab.label)}</b>
            <span>{t(section.lab.level ? C.labPuzzleSub : C.labCircuitSub)}</span>
          </div>
          <button className={`btn cs-btn${!W && !done ? " cs-primary" : ""}`} onClick={openLab}>
            {done && <I.check size={14} />}
            {done ? t(section.lab.level ? C.playAgain : C.openAgain) : t(section.lab.level ? C.openPuzzle : C.openCircuit)}
            <I.arrowRight size={14} />
          </button>
        </div>
      )}
      <div className={`cs-idea${why ? " cs-open" : ""}`}>
        {why ? (
          <>
            <div className="cs-idea-head">{t(C.idea)}</div>
            <p>{t(section.simple)}</p>
            <button className="cs-deeper" aria-expanded={deeper} onClick={() => setDeeper(!deeper)}>
              <I.chevronDown size={14} />
              {t(C.deeper)}
              <small>{t(C.deeperSub)}</small>
            </button>
            {deeper && <p className="cs-deep">{t(section.deeper)}</p>}
          </>
        ) : (
          <button className="cs-reveal" onClick={() => setWhy(true)}>
            <I.chevronDown size={14} />
            {t(C.showIdea)}
          </button>
        )}
      </div>
    </article>
  );
}

/** The map puzzles that practise this lesson, with their honest state: solved, open or still locked. */
function Practice({ topic }: { topic: Topic }) {
  const t = useTx();
  const locale = useStore(editor, (s) => s.locale);
  const items = useMemo(() => practiceFor(topic), [topic]);
  if (!items.length) return null;
  return (
    <section className="cs-practice" aria-labelledby="cs-practice-title">
      <h3 id="cs-practice-title">{t(C.practise)}</h3>
      <p>{t(C.practiseSub)}</p>
      <ul>
        {items.map(({ node, state }) => {
          const title = node.kind === "program" ? programText(locale, node.ref, "title") || t(node.title) : t(node.title);
          return (
            <li key={node.id}>
              <button
                className="cs-practice-item"
                data-state={state}
                disabled={state === "locked"}
                onClick={() => {
                  goToNode(node);
                  if (node.kind === "level") editor.set({ fromCourse: true, screen: "editor" });
                }}
              >
                <span className="cs-practice-icon" aria-hidden>
                  {state === "done" ? <I.check size={13} /> : state === "locked" ? <I.lock size={13} /> : <I.play size={12} />}
                </span>
                <span className="cs-practice-text">
                  <b>{title}</b>
                  <small>
                    {state === "done" ? t(C.solved) : state === "locked" ? t(C.locked) : node.kind === "program" ? t(C.cpuProgram) : t(C.labPuzzle)}
                  </small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SoonCard({ topic }: { topic: Topic }) {
  const t = useTx();
  return (
    <section className="cs-card">
      <span className="cs-soon-badge">
        {t(T("Being built", "Em construção", "En construction", "बन रहा है", "建置中", "建设中"))}
      </span>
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
      <p className="cs-soon-big">{t(topic.build ?? ({ en: "" } as Text))}</p>
      <div>
        <button className="btn cs-btn cs-primary" onClick={() => editor.set({ screen: "home" })}>
          {t(T("Go to the lab", "Ir ao laboratório", "Aller au labo", "लैब में चलो", "前往實驗室", "前往实验室"))}
          <I.arrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

export const courseTitle = (id: string, locale: Parameters<typeof tx>[1]) => {
  const tp = topicById(id);
  return tp ? tx(tp.title, locale) : "";
};
