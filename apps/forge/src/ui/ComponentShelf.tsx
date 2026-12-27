import { useLabText } from "./labText";
import {machineKind} from "../game/machineWorkbench";
import {MachineExplorer} from "./MachineExplorer";
import { useDatapathChoice } from "../canvas/pathFocus";
import { DatapathExplorer } from "./DatapathExplorer";
import { isMipsDatapath } from "../game/mipsDatapath";
import {isDuo} from "../game/duoPrograms";
import { isPixelComputer } from "../game/pixelComputer";
import { isCoreArray } from "../game/coreArray";
import {isPipelineCpu} from "../game/pipelineCpu";
import { memo, useEffect, useState, useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { editor, emptyProject, engine, loadProject } from "../state/editor";
import { selectLayer } from "../canvas/reveal";
import { isMips } from "../game/mips";
import { findChips } from "../model/findChips";
import { CircuitTree, visitChipPath } from "./CircuitTree";
import { partName } from "../model/library";
import type { Part } from "../model/types";
import { openForgeFile } from "./share/ShareNotice";
import { useStore } from "../state/store";
import { ChipLibrary, ChipMark } from "./ChipLibrary";
import { I } from "./icons";
import { DND_TYPE } from "./LeftPanel";
import { usePartPreview } from "../canvas/partPreview";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { FREE_BUILD_PARTS } from "./PartsBar";
import { catalogGroup, CATALOG_GROUPS } from "./PartsCatalog";
import { searchPartCatalog, type CatalogItem } from "./partCatalog";
import { partCatalogCopy } from "./partCatalogCopy";
import { editorChromeCopy } from "./editorChromeCopy";
import { usePartText, useT } from "./useT";
import { startPlacing } from "./game/placing";

const essentials = ["switch", "led", "clock", "probe"];
const gates = ["and", "or", "not", "xor", "nand", "nor", "xnor", "buf"];

export const ComponentShelf = memo(function ComponentShelf({ onBrowse }: { onBrowse: () => void }) {
  const t = useT();
  const { data } = useLabText();
  const locale = useStore(editor, (s) => s.locale);
  const placing = useStore(editor, (s) => s.placing);
  const available = useAvailable();
  const [query, setQuery] = useState("");
  const projectId = useStore(editor, (s) => s.project.id);
  const processor = useStore(editor, (s) => (isMips(s.project) || isPipelineCpu(s.project) || isDuo(s.project) || isCoreArray(s.project) || isPixelComputer(s.project)));
  const kind = useStore(editor,s=>s.active===s.project.main?machineKind(s.project):undefined);
  const datapath = useStore(editor, s => s.active === s.project.main && isMipsDatapath(s.project)) || !!kind;
  const [cpuTab, setCpuTab] = useState(true);
  const focus = useDatapathChoice();
  useEffect(() => setCpuTab(true), [projectId]);
  useEffect(() => {
    if (datapath && focus.startsWith("input/")) setCpuTab(true);
  }, [datapath, focus]);
  const exploring = datapath && cpuTab;
  const [tab, setTab] = useState<{ projectId: string; layers: boolean }>();
  const layers = tab?.projectId === projectId ? tab.layers : processor;
  const setLayers = (next: boolean) => {
    setCpuTab(false);
    setTab({ projectId, layers: next });
  };
  const layerTitle = tx(
    { en: "Layers", pt: "Camadas", fr: "Calques", hi: "परतें", "zh-CN": "图层", "zh-TW": "圖層" },
    locale,
  );
  const items = searchPartCatalog(available, query, {
    ...usePartText(),
    category: (cat) => t("cat." + cat),
    chipDescription: partCatalogCopy(locale, "chip"),
  });
  const title = tx(
    {
      en: "Components",
      pt: "Componentes",
      hi: "घटक",
      fr: "Composants",
      "zh-CN": "元件",
      "zh-TW": "元件",
    },
    locale,
  );
  const tile = ({ a, ...item }: CatalogItem) => {
    const [name, description] = a.chip ? [item.name, item.description] : [data(item.name), data(item.description)];
    const key = FREE_BUILD_PARTS.findIndex((k) => k === a.kind) + 1;
    return (
      <button
        type="button"
        key={a.chip?.id ?? a.kind}
        data-kind={a.kind}
        title={name + " · " + description}
        aria-label={name}
        aria-keyshortcuts={key ? String(key) : undefined}
        aria-pressed={placing?.kind === a.kind && placing?.chip === a.chip?.id}
        draggable
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "copy";
          event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
        }}
        onClick={() => startPlacing(a)}
      >
        {key > 0 && <kbd aria-hidden>{key}</kbd>}
        <ShelfSymbol kind={a.kind} chip={a.chip} />
        <span>{name}</span>
      </button>
    );
  };
  const ordered = (keys: string[]) =>
    keys.flatMap((kind) => items.filter((item) => item.a.kind === kind));
  const groups = [
    { key: "extra-chips", name: t("cat.chips"), items: items.filter((item) => item.a.chip) },
    { key: "basic", name: editorChromeCopy(locale, "basicParts"), items: ordered(essentials) },
    { key: "gates", name: t("cat.gates"), items: ordered(gates) },
    ...CATALOG_GROUPS.filter((key) => key !== "chips").map((key) => ({
      key: "extra-" + key,
      name: t("cat." + key),
      items: items.filter(
        ({ a }) =>
          catalogGroup(a) === key && !essentials.includes(a.kind) && !gates.includes(a.kind),
      ),
    })),
  ];
  return (
    <aside className="cs-shelf" data-cpu-shelf={datapath || undefined} aria-label={kind ? "Lab and components" : datapath ? "CPU and components" : title}>
      <header>
        {datapath && <button type="button" aria-pressed={exploring} onClick={() => setCpuTab(true)}>{kind ? "Lab" : "CPU"}</button>}
        <button type="button" aria-pressed={!exploring && !layers} onClick={() => setLayers(false)}>
          {title}
        </button>
        <button type="button" aria-pressed={!exploring && layers} onClick={() => setLayers(true)}>
          {!datapath && <I.layers size={15} />}
          {layerTitle}
        </button>
      </header>
      {exploring ? kind ? <MachineExplorer kind={kind}/> : <DatapathExplorer /> : layers ? (
        <CircuitLayers key="layers" title={layerTitle} />
      ) : (
        <>
          <label>
            <I.search size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("left.search")}
              aria-label={t("left.search")}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "Escape") {
                  setQuery("");
                  event.currentTarget.blur();
                }
                if (event.key === "Enter" && items[0]) {
                  startPlacing(items[0].a);
                  event.currentTarget.blur();
                }
              }}
            />
          </label>
          <div className="scroll" key={query.trim() ? "results" : "groups"}>
            {query.trim() ? (
              <section>
                {items.length ? items.map(tile) : <p role="status">{t("quick.none")}</p>}
              </section>
            ) : (
              groups.map(
                (group) =>
                  group.items.length > 0 && (
                    <details
                      key={group.key}
                      open={
                        group.key === "basic" ||
                        group.key === "gates" ||
                        (group.key === "extra-chips" && group.items.length <= 8)
                      }
                    >
                      <summary>
                        {group.name}
                        <I.chevronDown size={15} />
                      </summary>
                      <section>{group.items.map(tile)}</section>
                    </details>
                  ),
              )
            )}
          </div>
          <ChipLibrary />
          <button type="button" onClick={onBrowse} aria-haspopup="dialog">
            <I.grid size={16} />
            {editorChromeCopy(locale, "allParts")}
            <I.chevron size={15} />
          </button>
        </>
      )}
      <footer>
        <button type="button" onClick={() => loadProject(emptyProject())}>
          <I.plus size={16} />
          {editorChromeCopy(locale, "newCircuit")}
        </button>
        <button
          type="button"
          className="tip"
          onClick={openForgeFile}
          aria-label={editorChromeCopy(locale, "openFile")}
          data-tip={editorChromeCopy(locale, "openFile")}
        >
          <I.folder size={17} />
        </button>
      </footer>
    </aside>
  );
});

function CircuitLayers({ title }: { title: string }) {
  const { say, data } = useLabText();
  const preview = usePartPreview();
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(80);
  const locale = useStore(editor, (s) => s.locale);
  const more = tx(
    {
      en: "Show more",
      pt: "Mostrar mais",
      fr: "Afficher plus",
      hi: "और दिखाएँ",
      "zh-CN": "显示更多",
      "zh-TW": "顯示更多",
    },
    locale,
  );
  const project = useStore(editor, (s) => s.project);
  const parts = useStore(editor, (s) => s.project.circuits[s.active]!.parts);
  const selection = useStore(editor, (s) => s.selection);
  const hierarchy = project.circuits[project.main]!.parts.some((part) => part.kind === "chip");
  const [listOpen, setListOpen] = useState(false);
  const t = useT();
  const pt = usePartText();
  const needle = filter.trim().toLowerCase();
  const matches = hierarchy ? findChips(project, needle, limit + 1) : [];
  const visit = (path: Part[]) => {
    setFilter("");
    visitChipPath(path);
  };
  const rows = parts.flatMap((part, index) => {
    if (hierarchy && part.kind === "chip" && project.circuits[String(part.props.circuit)])
      return [];
    const name =
      part.kind === "chip" ? partName(part, project) : data(pt.name(part.kind, partName(part, project)));
    const label =
      part.label || (part.kind === "const" ? name + " " + String(part.props.value ?? 1) : name);
    return (label + " " + name).toLowerCase().includes(needle)
      ? [{ part, name, label, index }]
      : [];
  });
  return (
    <>
      <label>
        <I.search size={16} />
        <input
          type="search"
          aria-label={data(title)}
          placeholder={t("left.search")}
          value={filter}
          onChange={(event) => {
            setLimit(80);
            setFilter(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") setFilter("");
            if (event.key === "Enter" && matches[0]) {
              visit(matches[0].path);
              event.currentTarget.blur();
            } else if (event.key === "Enter" && rows[0]) {
              selectLayer(rows[0].part, false);
              event.currentTarget.blur();
            }
          }}
        />
      </label>
      <div className="scroll" data-layers="">
        {hierarchy && !needle && <CircuitTree />}
        {matches.length > 0 && (
          <nav data-circuit-tree="" aria-label={say("Matching chips")}>
            {matches.slice(0, limit).map(({ name, chip, path, context }) => (
              <button
                type="button"
                key={JSON.stringify(path.map((p) => p.id))}
                title={context + " / " + name}
                onClick={() => visit(path)}
              >
                <ChipMark chip={chip} />
                <span>
                  {name}
                  {context && <small>{context}</small>}
                </span>
              </button>
            ))}
            {matches.length > limit && (
              <button type="button" onClick={() => setLimit((n) => n + 80)}>
                {more} · {limit}+
              </button>
            )}
          </nav>
        )}
        {hierarchy && !needle && rows.length > 0 && (
          <button
            type="button"
            data-sheet-toggle=""
            aria-expanded={listOpen}
            onClick={() => setListOpen(!listOpen)}
          >
            <I.chevronDown size={14} />{say("On this sheet")}{" "}<small>{rows.length}</small>
          </button>
        )}
        <section aria-label={data(title)} hidden={hierarchy && !needle && !listOpen}>
          {rows.length ? (
            rows.slice(0, limit).map(({ part, name, label, index }) => (
              <button
                key={part.id}
                type="button"
                {...preview(part)}
                aria-pressed={selection.includes(part.id)}
                onClick={(event) =>
                  selectLayer(part, event.shiftKey || event.metaKey || event.ctrlKey)
                }
                title={label === name ? name : label + " · " + name}
              >
                {part.kind === "switch" || part.kind === "led" ? (
                  <LiveLayerSymbol part={part} />
                ) : (
                  <ShelfSymbol
                    kind={part.kind}
                    chip={
                      part.kind === "chip"
                        ? project.circuits[String(part.props.circuit)]
                        : undefined
                    }
                  />
                )}
                <span>{label}</span>
                <small>{part.label ? name : index + 1}</small>
              </button>
            ))
          ) : hierarchy && (!needle || matches.length > 0) ? null : (
            <p role="status">{t("quick.none")}</p>
          )}
        </section>
        {(!hierarchy || needle || listOpen) && limit < rows.length && (
          <button className="btn sm" type="button" onClick={() => setLimit((n) => n + 80)}>
            {more} · {limit} / {rows.length}
          </button>
        )}
      </div>
    </>
  );
}

// Only input and lamp rows subscribe. A changing signal never rerenders the list.
function LiveLayerSymbol({ part }: { part: Part }) {
  const bit = useSyncExternalStore(engine.subscribe, () => {
    const input = part.kind === "switch";
    const signal = engine.value(engine.netAt(part.id, input ? "o" : "i", input ? "out" : "in"), 1);
    return signal.u ? "X" : signal.v ? 1 : 0;
  });
  return <ShelfSymbol kind={part.kind} bit={bit} />;
}

// At menu scale, draw the controls without tiny values or unreadable pin labels.
function ShelfSymbol({ kind, chip, bit }: Available & { bit?: 0 | 1 | "X" }) {
  if (chip) return <ChipMark chip={chip} />;
  if (!essentials.includes(kind)) return <PartPreview kind={kind} chip={chip} />;
  const color = bit === "X" ? "var(--sig-x)" : bit === 0 ? "var(--sig-low)" : "var(--sig-high)";
  return (
    <svg
      data-layer-bit={bit}
      viewBox="0 0 32 22"
      aria-hidden="true"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "switch" && (
        <>
          <rect x="4" y="4" width="24" height="14" rx="7" fill={color} />
          <circle cx={bit === 0 ? 11 : 21} cy="11" r="5" fill="var(--forge-paint-white)" />
        </>
      )}
      {kind === "led" && (
        <>
          <circle
            cx="16"
            cy="11"
            r="8"
            fill={bit === 0 || bit === "X" ? "var(--panel-2)" : "var(--sig-high-bg)"}
            stroke={color}
          />
          {bit !== 0 && <circle cx="16" cy="11" r="4.5" fill={color} />}
        </>
      )}
      {kind === "clock" && (
        <path d="M4 15h4V7h8v8h8V7h4" stroke="var(--accent-2)" strokeWidth="1.8" />
      )}
      {kind === "probe" && (
        <>
          <rect
            x="4"
            y="3"
            width="24"
            height="16"
            rx="3"
            fill="var(--panel-2)"
            stroke="var(--text-2)"
          />
          <path d="M10 7v5h5m0-5v8m4-8h4v4h-4v4h4" stroke="var(--text-2)" strokeWidth="1.3" />
        </>
      )}
    </svg>
  );
}
