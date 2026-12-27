import { levelById } from "../game/levels";
import { chipIdFor } from "../game/runner";
import { tx } from "../i18n";
import { returnPath } from "../state/machineLesson";
import { saveProject } from "../state/storage";
import { buildCopy } from "./buildCopy";
import { startLevel } from "../state/startLevel";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { CATEGORY_ORDER, LIBRARY, partName, type Category } from "../model/library";
import { editor, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { placeAtCenter } from "../canvas/place";
import { I } from "./icons";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { cancelPlacing, startPlacing } from "./game/placing";
import { usePartText, useT } from "./useT";
import { partSearchCopy } from "./partSearchCopy";
import { searchPartCatalog } from "./partCatalog";
import { partCatalogCopy, partCatalogCount, partCatalogMore } from "./partCatalogCopy";
import "./partCatalog.css";

export const DND_TYPE = "application/x-forge-part";

export function LeftPanel() {
  const t = useT();
  const tab = useStore(editor, (s) => s.leftTab);
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = ["parts", "layers"] as const;
  return (
    <aside className="forge-left" aria-label={t("left.parts")}>
      <div className="panel-tabs" role="tablist" aria-label={t("left.parts")}>
        {tabs.map((name, index) => (
          <button
            key={name}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            id={`${id}-${name}-tab`}
            role="tab"
            aria-selected={tab === name}
            aria-controls={`${id}-${name}-panel`}
            tabIndex={tab === name ? 0 : -1}
            className={tab === name ? "on" : ""}
            onClick={() => editor.set({ leftTab: name })}
            onKeyDown={(e) => {
              const next =
                e.key === "ArrowRight"
                  ? (index + 1) % tabs.length
                  : e.key === "ArrowLeft"
                    ? (index + tabs.length - 1) % tabs.length
                    : e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? tabs.length - 1
                        : null;
              if (next === null) return;
              e.preventDefault();
              e.stopPropagation();
              editor.set({ leftTab: tabs[next]! });
              tabRefs.current[next]?.focus();
            }}
          >
            {t(`left.${name}`)}
          </button>
        ))}
      </div>
      {tabs.map((name) => (
        <div
          key={name}
          className="left-tabpanel"
          role="tabpanel"
          hidden={tab !== name}
          id={`${id}-${name}-panel`}
          aria-labelledby={`${id}-${name}-tab`}
        >
          {name === "parts" ? <PartsTab /> : tab === "layers" ? <LayersTab /> : null}
        </div>
      ))}
    </aside>
  );
}

function PartsTab() {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const searchRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const available = useAvailable();
  const inLevel = useStore(editor, (s) => !!s.project.levelId);
  const categories = CATEGORY_ORDER.filter((cat) => available.some((a) => (a.chip ? "chips" : LIBRARY[a.kind]!.category) === cat) || (cat === "chips" && !inLevel));
  const activeCategory = category === "all" || categories.includes(category) ? category : "all";
  const matches = useMemo(() => searchPartCatalog(available, q, {
    ...pt,
    category: (cat) => t(`cat.${cat}`),
    chipDescription: partCatalogCopy(locale, "chip"),
  }), [available, q, pt, t, locale]);
  const filtered = activeCategory === "all" ? matches : matches.filter((item) => item.category === activeCategory);
  const mission = useStore(editor, s => s.machineMode === "level" ? s.project.levelId : undefined);
  const level = levelById(mission);
  const search = q.trim().toLowerCase().replaceAll(" ", "");
  const missing = level && search && (activeCategory === "all" || activeCategory === "chips")
    ? level.chips.flatMap(id => {
        const chip = levelById(id);
        if (!chip?.unlock || editor.get().project.circuits[chipIdFor(id)]) return [];
        const names = [id, chip.unlock.name, chip.unlock.glyph, tx(chip.title, locale)];
        return names.some(name => name.toLowerCase().replaceAll(" ", "").startsWith(search)) ? [chip] : [];
      }) : [];
  const hiddenMatches = q.trim() && activeCategory !== "all" ? matches.length - filtered.length : 0;
  const groupOrder = available.some((a) => a.chip) ? ["chips" as const, ...CATEGORY_ORDER.filter((cat) => cat !== "chips")] : CATEGORY_ORDER;
  const groups = groupOrder.map((cat) => [cat, filtered.filter((item) => item.category === cat)] as const).filter(([cat, items]) => items.length || (cat === "chips" && !q.trim() && !inLevel && (activeCategory === "all" || activeCategory === "chips")));
  const sections = q.trim()
    ? [{ key: "results", label: partCatalogCopy(locale, "results"), items: filtered }].filter((section) => section.items.length)
    : groups.map(([cat, items]) => ({ key: cat, label: t(`cat.${cat}`), items }));

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0; }, [q, activeCategory]);
  const searchAll = () => { setCategory("all"); searchRef.current?.focus(); };
  const browseAll = () => { setQ(""); setCategory("all"); searchRef.current?.focus(); };

  return (
    <div className="panel-body scroll cs-part-catalog" ref={bodyRef} onFocus={(e) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>(".part-card-place");
      if (!button) return;
      // Native Tab and arrow navigation share the actual sticky-header clearance.
      bodyRef.current?.style.setProperty("--catalog-tools-height", `${(toolsRef.current?.offsetHeight ?? 0) + 8}px`);
      button.scrollIntoView({ block: "nearest" });
    }} onKeyDown={(e) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".part-card-place")) return;
      const buttons = [...bodyRef.current!.querySelectorAll<HTMLButtonElement>(".part-card-place")];
      const index = buttons.indexOf(target.closest<HTMLButtonElement>(".part-card-place")!);
      const next = e.key === "ArrowDown" ? Math.min(index + 1, buttons.length - 1) : e.key === "ArrowUp" ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : null;
      if (next === null) return;
      e.preventDefault();
      e.stopPropagation();
      if (next < 0) searchRef.current?.focus();
      else buttons[next]?.focus({ preventScroll: true });
    }}>
      <div className="cs-part-catalog-tools" ref={toolsRef}>
      <div className="search">
        <I.search size={14} />
        <input
          ref={searchRef}
          className="field"
          type="search"
          role="searchbox"
          aria-label={t("left.search")}
          placeholder={t("left.search")}
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape" && q) {
              e.preventDefault();
              setQ("");
            } else if (missing.length && (e.key === "ArrowDown" || e.key === "Enter")) {
              e.preventDefault();
              toolsRef.current?.querySelector<HTMLButtonElement>("[data-build-missing]")?.focus();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              bodyRef.current?.querySelector<HTMLButtonElement>(".part-card-place")?.focus({ preventScroll: true });
            } else if (e.key === "Enter") {
              const first = sections[0]?.items[0];
              if (first) {
                e.preventDefault();
                startPlacing(first.a);
                bodyRef.current?.querySelector<HTMLButtonElement>(".part-card-place")?.focus({ preventScroll: true });
              }
            }
          }}
        />
        {q && (
          <button
            className="parts-search-clear icon-btn"
            type="button"
            aria-label={partSearchCopy(locale, "clear")}
            onClick={() => {
              setQ("");
              searchRef.current?.focus();
            }}
          >
            <I.x size={13} />
          </button>
        )}
      </div>
      {categories.length > 1 && <select className="cs-part-category" aria-label={partCatalogCopy(locale, "category")} value={activeCategory} onChange={(e) => setCategory(e.target.value as Category | "all")}>
        <option value="all">{partCatalogCopy(locale, "all")}</option>
        {categories.map((cat) => <option key={cat} value={cat}>{t(`cat.${cat}`)}</option>)}
      </select>}
      {level && missing.map(chip =>
        <button type="button" className="btn" data-build-missing={chip.id} key={chip.id}
          onClick={() => {
            saveProject(editor.get().project);
            setQ("");
            startLevel(chip, true, [...returnPath.get().ids, level.id]);
          }}>
          <I.chip size={16}/>{buildCopy(locale)[12]} · {chip.unlock!.name}<I.arrowRight size={14}/>
        </button>)}
      <p className="cs-part-catalog-count" aria-live="polite" aria-atomic="true">{partCatalogCount(locale, filtered.length)}</p>
      </div>
      {hiddenMatches > 0 && filtered.length > 0 && <button type="button" className="cs-part-catalog-more" onClick={searchAll}>{partCatalogMore(locale, hiddenMatches)}<I.arrowRight size={14} aria-hidden="true" /></button>}
      {q.trim() && filtered.length === 0 && !missing.length && (
        <div className="empty-chips parts-search-status" role="status">
          <b>{t("quick.none")}</b>
          <p>{partSearchCopy(locale, "searchHint")}</p>
          {hiddenMatches > 0
            ? <button type="button" className="cs-part-catalog-reset" onClick={searchAll}>{partCatalogCopy(locale, "reset")}</button>
            : <button type="button" className="cs-part-catalog-reset" onClick={browseAll}>{partCatalogCopy(locale, "browse")}</button>}
        </div>
      )}
      {inLevel && !available.length && <div className="empty-chips">{t("left.wiresOnly")}</div>}
      {sections.map(({ key, label, items }) => (
        <div className="cat" key={key}>
          <div className="cat-head">
            <span className="label">{label}</span>{!q.trim() && <span className="k">{items.length || ""}</span>}
          </div>
          {key === "chips" && !items.length ? (
            <div className="empty-chips">{t("left.noChips")}</div>
          ) : (
            <div className="part-grid">
              {items.map((item) => (
                <PartCard key={item.a.chip?.id ?? item.a.kind} a={item.a} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function PartCard({ a }: { a: Available }) {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const def = LIBRARY[a.kind];
  const name = a.chip ? a.chip.name : pt.name(a.kind, def!.name);
  const blurb = a.chip ? partCatalogCopy(locale, "chip") : pt.blurb(a.kind, def!.blurb);
  const held = useStore(
    editor,
    (s) => !!s.placing && s.placing.kind === a.kind && s.placing.chip === a.chip?.id,
  );
  return (
    <div className={`part-card${held ? " ix-held" : ""}`}>
      <button
        className="part-card-place"
        type="button"
        aria-label={name}
        aria-describedby={descriptionId}
        aria-pressed={held}
        draggable
        title={blurb ? `${name} — ${blurb}` : name}
        onDragStart={(e) => {
          e.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
          e.dataTransfer.effectAllowed = "copy";
        }}
        onClick={() => {
          startPlacing(a);
          if (editor.get().project.workshop) editor.set({ partsDrawer: false });
        }}
        onDoubleClick={() => {
          cancelPlacing();
          placeAtCenter(a.kind, a.chip?.id);
        }}
      >
        <PartPreview kind={a.kind} chip={a.chip} />
        <span className="cs-part-card-copy"><b className="cs-part-card-name">{name}</b><small id={descriptionId} className="cs-part-card-description">{blurb}</small></span>
      </button>
      {a.chip && (
        <button
          className="edit"
          type="button"
          aria-label={`${t("inspector.openChip")}: ${name}`}
          title={`${t("inspector.openChip")}: ${name}`}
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
  const circuits = Object.values(project.circuits).sort((a, b) =>
    a.id === project.main ? -1 : b.id === project.main ? 1 : a.name.localeCompare(b.name),
  );
  return (
    <div className="panel-body scroll">
      <div className="cat">
        <div className="cat-head">
          <span className="label">{t("left.circuits")}</span>
        </div>
        {circuits.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`layer${c.id === active ? " on" : ""}`}
            aria-current={c.id === active ? "true" : undefined}
            onClick={() => openCircuit(c.id)}
          >
            {c.isChip ? (
              <span className="chip-dot" style={{ "--chip-color": c.color } as CSSProperties} />
            ) : (
              <I.layers size={13} />
            )}
            <span>{c.id === project.main ? project.name : c.name}</span>
            <span className="k">{c.parts.length}</span>
          </button>
        ))}
      </div>
      <div className="cat">
        <div className="cat-head">
          <span className="label">{t("left.layers")}</span>
        </div>
        {[...circuit.parts].reverse().map((p) => {
          const def = LIBRARY[p.kind];
          const name =
            p.kind === "chip" ? partName(p, project) : pt.name(p.kind, def?.name ?? p.kind);
          return (
            <button
              type="button"
              key={p.id}
              className={`layer${selection.includes(p.id) ? " on" : ""}`}
              aria-pressed={selection.includes(p.id)}
              onClick={(e) =>
                editor.set({ selection: e.shiftKey ? [...new Set([...selection, p.id])] : [p.id] })
              }
            >
              {p.kind === "chip" ? (
                <span
                  className="chip-dot"
                  style={
                    {
                      "--chip-color": project.circuits[String(p.props.circuit)]?.color,
                    } as CSSProperties
                  }
                />
              ) : (
                <I.chip size={13} />
              )}
              <span>{p.label ? `${p.label}` : name}</span>
              <span className="k">{p.label ? name : ""}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
