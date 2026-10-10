import { useMemo, useState } from "react";
import { CATEGORY_ORDER, LIBRARY, partName } from "../model/library";
import { editor, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { placeAtCenter } from "../canvas/place";
import { I } from "./icons";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { cancelPlacing, startPlacing } from "./game/placing";
import { usePartText, useT } from "./useT";

export const DND_TYPE = "application/x-forge-part";

export function LeftPanel() {
  const t = useT();
  const tab = useStore(editor, (s) => s.leftTab);
  return (
    <aside className="left">
      <div className="panel-tabs">
        <button className={tab === "parts" ? "on" : ""} onClick={() => editor.set({ leftTab: "parts" })}>
          {t("left.parts")}
        </button>
        <button className={tab === "layers" ? "on" : ""} onClick={() => editor.set({ leftTab: "layers" })}>
          {t("left.layers")}
        </button>
      </div>
      {tab === "parts" ? <PartsTab /> : <LayersTab />}
    </aside>
  );
}

function PartsTab() {
  const t = useT();
  const pt = usePartText();
  const [q, setQ] = useState("");
  const available = useAvailable();
  const inLevel = useStore(editor, (s) => !!s.project.levelId);
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const match = (a: Available) => {
      if (!needle) return true;
      if (a.chip) return a.chip.name.toLowerCase().includes(needle);
      const d = LIBRARY[a.kind]!;
      return (d.name + " " + d.keywords + " " + pt.name(a.kind, d.name)).toLowerCase().includes(needle);
    };
    const by = new Map<string, Available[]>();
    for (const a of available.filter(match)) {
      const cat = a.chip ? "chips" : LIBRARY[a.kind]!.category;
      by.set(cat, [...(by.get(cat) ?? []), a]);
    }
    return CATEGORY_ORDER.filter((c) => by.has(c) || (c === "chips" && !needle && !inLevel)).map((c) => [c, by.get(c) ?? []] as const);
  }, [available, q, pt, inLevel]);

  return (
    <div className="panel-body scroll">
      <div className="search">
        <I.search size={14} />
        <input className="field" placeholder={t("left.search")} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
      </div>
      {inLevel && !available.length && <div className="empty-chips">{t("left.wiresOnly")}</div>}
      {groups.map(([cat, items]) => (
        <div className="cat" key={cat}>
          <div className="cat-head">
            <span className="label">{t(`cat.${cat}`)}</span>
          </div>
          {cat === "chips" && !items.length ? (
            <div className="empty-chips">{t("left.noChips")}</div>
          ) : (
            <div className="part-grid">
              {items.map((a) => (
                <PartCard key={a.chip?.id ?? a.kind} a={a} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function PartCard({ a }: { a: Available }) {
  const pt = usePartText();
  const def = LIBRARY[a.kind];
  const name = a.chip ? a.chip.name : pt.name(a.kind, def!.name);
  const blurb = a.chip ? "" : pt.blurb(a.kind, def!.blurb);
  const held = useStore(editor, (s) => !!s.placing && s.placing.kind === a.kind && s.placing.chip === a.chip?.id);
  return (
    <div
      className={`part-card${held ? " ix-held" : ""}`}
      draggable
      title={blurb ? `${name} — ${blurb}` : name}
      onDragStart={(e) => {
        e.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
        e.dataTransfer.effectAllowed = "copy";
      }}
      onClick={() => {
        // Click a part, then click the canvas to drop it (Logisim / Figma). Drag-and-drop still works too.
        startPlacing(a);
        if (editor.get().project.workshop) editor.set({ partsDrawer: false });
      }}
      onDoubleClick={() => {
        // double-click: drop it in the middle of the view right away
        cancelPlacing();
        placeAtCenter(a.kind, a.chip?.id);
      }}
    >
      <PartPreview kind={a.kind} chip={a.chip} />
      <span>{name}</span>
      {a.chip && (
        <button
          className="edit"
          title="Edit chip"
          onClick={(e) => {
            e.stopPropagation();
            openCircuit(a.chip!.id);
          }}
        >
          <I.edit size={11} />
        </button>
      )}
    </div>
  );
}

function LayersTab() {
  const t = useT();
  const pt = usePartText();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const selection = useStore(editor, (s) => s.selection);
  const circuit = project.circuits[active]!;
  const circuits = Object.values(project.circuits).sort((a, b) => (a.id === project.main ? -1 : b.id === project.main ? 1 : a.name.localeCompare(b.name)));
  return (
    <div className="panel-body scroll">
      <div className="cat">
        <div className="cat-head">
          <span className="label">{t("left.circuits")}</span>
        </div>
        {circuits.map((c) => (
          <div key={c.id} className={`layer${c.id === active ? " on" : ""}`} onClick={() => openCircuit(c.id)}>
            {c.isChip ? <span className="chip-dot" style={{ background: c.color }} /> : <I.layers size={13} />}
            <span>{c.id === project.main ? project.name : c.name}</span>
            <span className="k">{c.parts.length}</span>
          </div>
        ))}
      </div>
      <div className="cat">
        <div className="cat-head">
          <span className="label">{t("left.layers")}</span>
        </div>
        {[...circuit.parts].reverse().map((p) => {
          const def = LIBRARY[p.kind];
          const name = p.kind === "chip" ? partName(p, project) : pt.name(p.kind, def?.name ?? p.kind);
          return (
            <div
              key={p.id}
              className={`layer${selection.includes(p.id) ? " on" : ""}`}
              onClick={(e) => editor.set({ selection: e.shiftKey ? [...selection, p.id] : [p.id] })}
            >
              {p.kind === "chip" ? <span className="chip-dot" style={{ background: project.circuits[String(p.props.circuit)]?.color }} /> : <I.chip size={13} />}
              <span>{p.label ? `${p.label}` : name}</span>
              <span className="k">{p.label ? name : ""}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
