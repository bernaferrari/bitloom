import { useState } from "react";
import { tx, type Locale } from "../i18n";
import type { Project } from "../model/types";
import { liveSessionWritable } from "../multiplayer/active";
import { commit, editor } from "../state/editor";
import { shareView } from "../state/share";
import { useStore } from "../state/store";
import { findGateChange, hasEditableGate, replaceGate, type Suggestion } from "./findGateChange";

const copy = {
  compare: {
    en: "Compare gates",
    pt: "Comparar portas",
    fr: "Comparer les portes",
    hi: "गेट की तुलना करें",
    "zh-CN": "比较逻辑门",
    "zh-TW": "比較邏輯閘",
  },
  try: { en: "Try", pt: "Testar", fr: "Essayer", hi: "आज़माएँ", "zh-CN": "尝试", "zh-TW": "試試" },
  same: {
    en: "All other results stay the same.",
    pt: "Os outros resultados não mudam.",
    fr: "Les autres résultats restent identiques.",
    hi: "बाकी सभी परिणाम वही रहेंगे।",
    "zh-CN": "其他结果保持不变。",
    "zh-TW": "其他結果維持不變。",
  },
  none: {
    en: "No single gate swap here changes just this result.",
    pt: "Nenhuma troca de uma porta aqui altera só este resultado.",
    fr: "Changer une seule porte ici ne permet pas de modifier uniquement ce résultat.",
    hi: "यहाँ एक गेट बदलकर केवल यह परिणाम नहीं बदल सकते।",
    "zh-CN": "在此仅替换一个门无法单独改变这个结果。",
    "zh-TW": "在此僅替換一個閘無法單獨改變此結果。",
  },
  apply: {
    en: "Apply",
    pt: "Aplicar",
    fr: "Appliquer",
    hi: "लागू करें",
    "zh-CN": "应用",
    "zh-TW": "套用",
  },
  cancel: {
    en: "Cancel",
    pt: "Cancelar",
    fr: "Annuler",
    hi: "रद्द करें",
    "zh-CN": "取消",
    "zh-TW": "取消",
  },
};

interface Props {
  project: Project;
  locale: Locale;
  row: number;
  readRow: () => number | undefined;
  labels: string[];
  outputs: number[];
}

export function GateSuggestion({ project, locale, row, readRow, labels, outputs }: Props) {
  const shared = useStore(shareView, (s) => s.view);
  const [preview, setPreview] = useState<{
    project: Project;
    output: number;
    change: Suggestion | null;
  }>();
  if (shared || !liveSessionWritable() || !hasEditableGate(project)) return null;
  const selected = preview?.project === project ? preview : undefined;
  const change = selected?.change;
  const gate = change?.before;
  const duplicate =
    gate &&
    project.circuits[project.main]!.parts.some(
      (part) => part !== gate && part.kind === gate.kind && part.label === gate.label,
    );
  function apply() {
    const current = editor.get();
    if (
      !change ||
      current.project !== project ||
      current.active !== project.main ||
      shareView.get().view ||
      !liveSessionWritable()
    )
      return;
    if (readRow() !== row) return;
    commit((circuit) => replaceGate(circuit, change));
    setPreview(undefined);
  }

  return (
    <details
      data-gate-suggestion=""
      onToggle={(e) => {
        if (!e.currentTarget.open) setPreview(undefined);
      }}
    >
      <summary>{tx(copy.compare, locale)}</summary>
      <div data-gate-actions="">
        {outputs.map((value, i) => (
          <button
            key={i}
            type="button"
            className="btn"
            aria-pressed={selected?.output === i}
            onClick={() =>
              setPreview(
                selected?.output === i
                  ? undefined
                  : { project, output: i, change: findGateChange(project, row, i) },
              )
            }
          >
            {tx(copy.try, locale)} {labels[i]} = {1 - value}
          </button>
        ))}
      </div>
      <div role="status">{selected && <p>{tx(change ? copy.same : copy.none, locale)}</p>}</div>
      {selected && (
        <div data-gate-actions="">
          <button type="button" className="btn ghost" onClick={() => setPreview(undefined)}>
            {tx(copy.cancel, locale)}
          </button>
          {change && (
            <button type="button" className="btn primary" onClick={apply}>
              {tx(copy.apply, locale)} {change.before.label ? change.before.label + " · " : ""}
              {change.before.kind.toUpperCase()}
              {duplicate && ` (${change.before.x}, ${change.before.y})`} →{" "}
              {change.after.kind.toUpperCase()}
            </button>
          )}
        </div>
      )}
    </details>
  );
}
