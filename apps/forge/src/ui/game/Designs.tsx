import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Level } from "../../game/levels";
import type { Project } from "../../model/types";
import { tx, type Locale } from "../../i18n";
import { commit, editor, requestFit } from "../../state/editor";
import { flushPendingSave } from "../../state/storage";
import {
  designLimit,
  installedDesign,
  measureDesign,
  readDesigns,
  takeDesign,
  versionProject,
  writeDesigns,
  type Design,
} from "../../state/versions";
import { formatPs } from "../../sim/timing";
import { CircuitThumb } from "../Home";
import { I } from "../icons";
import { useT } from "../useT";
import { machineText } from "../machineText";
import "./designs.css";

const copy = {
  en: [
    "Designs",
    "Save your current circuit to try another idea. Switching designs is one undo step.",
    "On the board",
    "Design name",
    "Save design",
    "Use this design",
    "Remove",
    "Cancel",
    "Saved designs",
    "Gates",
    "Delay",
    "Pass",
    "Remove this design?",
    "Make room by removing a saved design.",
    "Save your first design to compare it here.",
    "Your working chip",
    "Current design",
    "Test cases",
  ],
  pt: [
    "Versões",
    "Salve o circuito para testar outra ideia. Uma ação de desfazer recupera a versão anterior.",
    "Na bancada",
    "Nome da versão",
    "Salvar versão",
    "Usar esta versão",
    "Remover",
    "Cancelar",
    "Versões salvas",
    "Portas",
    "Atraso",
    "Passou",
    "Remover esta versão?",
    "Remova uma versão para liberar espaço.",
    "Salve uma versão para compará-la aqui.",
    "Seu chip funcional",
    "Versão atual",
    "Testes",
  ],
  fr: [
    "Versions",
    "Enregistre ton circuit avant d’essayer une autre idée. Annuler suffit pour revenir en arrière.",
    "Sur la carte",
    "Nom de la version",
    "Enregistrer",
    "Utiliser cette version",
    "Supprimer",
    "Annuler",
    "Versions enregistrées",
    "Portes",
    "Délai",
    "Réussi",
    "Supprimer cette version ?",
    "Supprime une version pour libérer de la place.",
    "Enregistre une première version pour la comparer ici.",
    "Ta puce fonctionnelle",
    "Version actuelle",
    "Tests",
  ],
  hi: [
    "डिज़ाइन",
    "दूसरा तरीका आज़माने से पहले सर्किट सहेजो। एक बार पूर्ववत करने पर पिछला डिज़ाइन लौट आएगा।",
    "बोर्ड पर",
    "डिज़ाइन का नाम",
    "डिज़ाइन सहेजो",
    "यह डिज़ाइन लगाओ",
    "हटाओ",
    "रद्द करो",
    "सहेजे डिज़ाइन",
    "गेट",
    "देरी",
    "सफल",
    "डिज़ाइन हटाएँ?",
    "जगह बनाने के लिए पुराना डिज़ाइन हटाओ।",
    "तुलना के लिए डिज़ाइन सहेजो।",
    "तुम्हारी चालू चिप",
    "मौजूदा डिज़ाइन",
    "परीक्षण",
  ],
  "zh-CN": [
    "设计",
    "先保存当前电路再尝试新方案。切换后撤销一次即可恢复。",
    "当前电路",
    "设计名称",
    "保存设计",
    "使用此设计",
    "删除",
    "取消",
    "已保存的设计",
    "门数",
    "延迟",
    "通过",
    "删除此设计？",
    "删除一份设计以腾出空间。",
    "先保存一个设计再比较。",
    "已通过的芯片",
    "当前设计",
    "测试",
  ],
  "zh-TW": [
    "設計",
    "先儲存目前電路再嘗試新方案。切換後復原一次即可恢復。",
    "目前電路",
    "設計名稱",
    "儲存設計",
    "使用此設計",
    "刪除",
    "取消",
    "已儲存的設計",
    "閘數",
    "延遲",
    "通過",
    "刪除此設計？",
    "刪除一份設計以騰出空間。",
    "先儲存一個設計再比較。",
    "已通過的晶片",
    "目前設計",
    "測試",
  ],
} as const;
export function Designs({
  level,
  locale,
  project,
}: {
  level: Level;
  locale: Locale;
  project: Project;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-designs-trigger=""
        aria-haspopup="dialog"
        aria-label={copy[locale][0]}
        title={copy[locale][0]}
        onClick={() => setOpen(true)}
      >
        <I.layers size={17} />
        <span>{copy[locale][0]}</span>
      </button>
      {open &&
        createPortal(
          <Bench
            key={project.id}
            project={project}
            locale={locale}
            level={level}
            close={() => setOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}
function Bench({
  level,
  project,
  locale,
  close,
}: {
  level: Level;
  locale: Locale;
  project: Project;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();
  const words = copy[locale];
  const [designs, setDesigns] = useState(() => readDesigns(project));
  const [installed] = useState(() => installedDesign(project, words[15]));
  const [index, setIndex] = useState(0);
  const [removing, setRemoving] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  const list = installed ? [...designs, installed] : designs;
  const selected = list[index];
  const old = useMemo(
    () => (selected ? versionProject(project, selected) : undefined),
    [project, selected],
  );
  const current = useMemo(() => measureDesign(level, project), [level, project]);
  const saved = useMemo(() => old && measureDesign(level, old), [level, old]);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function store(rows: Design[]) {
    if (!flushPendingSave() || !writeDesigns(level.id, rows)) {
      setError(true);
      return;
    }
    setDesigns(rows);
    setIndex(0);
    setName("");
    setRemoving(false);
    setError(false);
  }
  function restore() {
    if (!old || editor.get().project !== project) return;
    editor.set({ placing: null, tool: "select", quickAdd: null });
    commit(() => old, { selection: [] });
    requestFit();
    close();
  }
  function pane(board: Project, label: string, stats: typeof current) {
    return (
      <section>
        <h3>{label}</h3>
        <div data-diagram="">
          <CircuitThumb project={board} />
        </div>
        {stats && (
          <dl>
            <div>
              <dt>{words[9]}</dt>
              <dd>{stats.gates}</dd>
            </div>
            <div>
              <dt>{words[10]}</dt>
              <dd>{formatPs(stats.ps)}</dd>
            </div>
            {current?.memory || saved?.memory ? (
              <div>
                <dt>ROM + RAM</dt>
                <dd>{stats.memory.toLocaleString(locale)} bit</dd>
              </div>
            ) : null}
            <div>
              <dt>{words[17]}</dt>
              <dd data-tested={stats.pass}>
                {stats.pass
                  ? "✓ " + words[11]
                  : stats.total
                    ? stats.right + "/" + stats.total
                    : "—"}
              </dd>
            </div>
          </dl>
        )}
      </section>
    );
  }
  const base = tx(level.title, locale);
  const fallback = base + " " + (designs.length + 1);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="design-title"
      data-designs=""
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <h2 id="design-title">
          {words[0]} · {base}
        </h2>
        <button type="button" aria-label={machineText(locale).close} onClick={close}>
          <I.x />
        </button>
      </header>
      <p>{words[1]}</p>
      {designs.length < designLimit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            store([takeDesign(project, name.trim() || fallback), ...designs]);
          }}
        >
          <input
            aria-label={words[3]}
            placeholder={fallback}
            maxLength={48}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" data-strong="">
            <I.plus />
            {words[4]}
          </button>
        </form>
      ) : (
        <p>{words[13]}</p>
      )}
      {error && <p role="alert">{t("saves.full")}</p>}
      {!!list.length && (
        <nav aria-label={words[8]}>
          {list.map((d, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              onClick={() => {
                setIndex(i);
                setRemoving(false);
              }}
            >
              {d === installed && <I.chip />}
              {d.name}
            </button>
          ))}
        </nav>
      )}
      <div data-design-compare="">
        {pane(project, words[2], current)}
        {old && selected ? pane(old, selected.name, saved) : <p>{words[14]}</p>}
      </div>
      {selected && (
        <footer>
          {removing ? (
            <>
              <strong>{words[12]}</strong>
              <button type="button" onClick={() => setRemoving(false)}>
                {words[7]}
              </button>
              <button type="button" onClick={() => store(designs.filter((d) => d !== selected))}>
                {words[6]}
              </button>
            </>
          ) : (
            <>
              {selected !== installed && (
                <button type="button" onClick={() => setRemoving(true)}>
                  {words[6]}
                </button>
              )}
              <button type="button" data-strong="" onClick={restore}>
                {words[5]}
                <I.arrowRight />
              </button>
            </>
          )}
        </footer>
      )}
    </dialog>
  );
}
