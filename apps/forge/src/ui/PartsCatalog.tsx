import { useId, useMemo, useRef, useState } from "react";
import { LIBRARY } from "../model/library";
import { editor, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { placeAtCenter } from "../canvas/place";
import { DND_TYPE } from "./LeftPanel";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { cancelPlacing, startPlacing } from "./game/placing";
import { I } from "./icons";
import { useModalDialog } from "./useModalDialog";
import { usePartText, useT } from "./useT";
import { searchPartCatalog, type CatalogItem } from "./partCatalog";
import { partCatalogCopy, partCatalogCount } from "./partCatalogCopy";
import { partSearchCopy } from "./partSearchCopy";
import { FREE_BUILD_PARTS } from "./PartsBar";
import "./partCatalog.css";

export type CatalogGroup = "inputs" | "outputs" | "gates" | "arith" | "memory" | "wiring" | "chips";
export const CATALOG_GROUPS: CatalogGroup[] = ["inputs", "outputs", "gates", "arith", "memory", "wiring", "chips"];

/** Seven plain shelves: sources, displays, gates, maths, memory, wiring and the chips you made. */
export function catalogGroup(a: Available): CatalogGroup {
  if (a.chip) return "chips";
  const def = LIBRARY[a.kind];
  if (!def) return "wiring";
  if (def.category === "io") return def.geom(def.defaults).pins.some((pin) => pin.dir === "in") ? "outputs" : "inputs";
  if (def.category === "plexers") return "wiring";
  return def.category === "chips" ? "chips" : def.category;
}

/** Width a part starts with; only multi-bit parts mention it, so 1-bit building stays quiet. */
function defaultWidth(kind: string): number {
  const def = LIBRARY[kind];
  if (!def) return 1;
  return Math.max(1, ...def.geom(def.defaults).pins.map((pin) => pin.width));
}

/** The searchable "All parts" sheet: grouped shelves, real previews and one plain sentence each. */
export function PartsCatalog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const modal = useModalDialog(open, onClose);
  const title = useCatalogTitle();
  if (!open) return null;
  return (
    <dialog ref={modal} className="scrim cs-native-modal cs-catalog-scrim" aria-modal="true" tabIndex={-1} aria-label={title} onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <CatalogSheet onClose={onClose} />
    </dialog>
  );
}

function useCatalogTitle() {
  const locale = useStore(editor, (s) => s.locale);
  return partCatalogCopy(locale, "title");
}

function CatalogSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const available = useAvailable();
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<CatalogGroup | "all">("all");
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const text = (key: Parameters<typeof partCatalogCopy>[1]) => partCatalogCopy(locale, key);
  const shelfName = (group: CatalogGroup) =>
    group === "inputs" || group === "outputs" ? text(group) : t(`cat.${group}`);

  const items = useMemo(
    () => searchPartCatalog(available, query, { ...pt, category: (cat) => t(`cat.${cat}`), chipDescription: partCatalogCopy(locale, "chip") }),
    [available, query, pt, t, locale],
  );
  const searching = !!query.trim();
  const counts = new Map<CatalogGroup, number>();
  for (const item of items) counts.set(catalogGroup(item.a), (counts.get(catalogGroup(item.a)) ?? 0) + 1);
  const visible = shelf === "all" ? items : items.filter((item) => catalogGroup(item.a) === shelf);
  const order = Object.keys(LIBRARY);
  const sections = searching
    ? [{ key: "results", label: text("results"), items: visible }].filter((section) => section.items.length)
    : CATALOG_GROUPS.filter((group) => shelf === "all" || group === shelf)
        .map((group) => ({
          key: group,
          label: shelfName(group),
          items: visible
            .filter((item) => catalogGroup(item.a) === group)
            .sort((a, b) => order.indexOf(a.a.kind) - order.indexOf(b.a.kind)),
        }))
        .filter((section) => section.items.length || (section.key === "chips" && shelf === "chips"));

  const pick = (item: CatalogItem) => {
    startPlacing(item.a);
    onClose();
  };
  const cards = () => [...(listRef.current?.querySelectorAll<HTMLButtonElement>(".cs-catalog-card-place") ?? [])];

  return (
    <div className="cs-catalog" onPointerDown={(event) => event.stopPropagation()}>
      <header className="cs-catalog-head">
        <h2 id={titleId}>{text("title")}</h2>
        <div className="cs-catalog-search">
          <I.search size={17} aria-hidden />
          <input
            ref={searchRef}
            data-modal-autofocus
            type="search"
            role="searchbox"
            aria-label={t("left.search")}
            placeholder={t("left.search")}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") {
                event.preventDefault();
                if (query) setQuery("");
                else onClose();
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                cards()[0]?.focus();
              } else if (event.key === "Enter") {
                const first = sections[0]?.items[0];
                if (first) {
                  event.preventDefault();
                  pick(first);
                }
              }
            }}
          />
          {query && (
            <button type="button" className="icon-btn" aria-label={partSearchCopy(locale, "clear")} onClick={() => { setQuery(""); searchRef.current?.focus(); }}>
              <I.x size={15} />
            </button>
          )}
        </div>
        <button type="button" className="icon-btn cs-catalog-close" aria-label={t("gm.close")} onClick={onClose}>
          <I.x size={18} />
        </button>
      </header>
      <div className="cs-catalog-body">
        <nav className="cs-catalog-shelves" aria-label={text("category")}>
          {(["all", ...CATALOG_GROUPS] as const).map((group) => {
            const count = group === "all" ? items.length : counts.get(group) ?? 0;
            if (group !== "all" && group !== "chips" && !count) return null;
            return (
              <button key={group} type="button" className="cs-catalog-shelf" aria-pressed={shelf === group} onClick={() => { setShelf(group); if (listRef.current) listRef.current.scrollTop = 0; }}>
                <span>{group === "all" ? text("everything") : shelfName(group)}</span>
                <small>{count}</small>
              </button>
            );
          })}
        </nav>
        <div
          ref={listRef}
          className="cs-catalog-list scroll"
          onKeyDown={(event) => {
            const list = cards();
            const index = list.indexOf(event.target as HTMLButtonElement);
            if (index < 0) return;
            const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
            if (!step) return;
            event.preventDefault();
            event.stopPropagation();
            const next = index + step;
            if (next < 0) searchRef.current?.focus();
            else list[Math.min(next, list.length - 1)]?.focus();
          }}
        >
          <p className="cs-catalog-count" aria-live="polite" aria-atomic="true">{partCatalogCount(locale, visible.length)}</p>
          {searching && !visible.length && (
            <div className="cs-catalog-empty" role="status">
              <strong>{t("quick.none")}</strong>
              <p>{partSearchCopy(locale, "searchHint")}</p>
              <button type="button" className="btn" onClick={() => { setQuery(""); setShelf("all"); searchRef.current?.focus(); }}>{text("browse")}</button>
            </div>
          )}
          {sections.map((section) => (
            <section key={section.key} className="cs-catalog-section" aria-label={section.label}>
              <h3>{section.label}</h3>
              {section.key === "chips" && !section.items.length ? (
                <p className="cs-catalog-hint">{text("noChips")}</p>
              ) : (
                <ul className="cs-catalog-grid">
                  {section.items.map((item) => (
                    <CatalogCard key={item.a.chip?.id ?? item.a.kind} item={item} onPick={pick} />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
      <footer className="cs-catalog-foot">
        <I.sparkle size={14} aria-hidden />
        <span>{text("howTo")}</span>
      </footer>
    </div>
  );
}

function CatalogCard({ item, onPick }: { item: CatalogItem; onPick: (item: CatalogItem) => void }) {
  const locale = useStore(editor, (s) => s.locale);
  const descriptionId = useId();
  const { a, name, description } = item;
  const key = a.chip ? -1 : (FREE_BUILD_PARTS as readonly string[]).indexOf(a.kind);
  const width = a.chip ? 1 : defaultWidth(a.kind);
  const held = useStore(editor, (s) => !!s.placing && s.placing.kind === a.kind && s.placing.chip === a.chip?.id);
  return (
    <li className="cs-catalog-card">
      <button
        type="button"
        className="cs-catalog-card-place"
        aria-label={name}
        aria-describedby={descriptionId}
        aria-pressed={held}
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
          event.dataTransfer.effectAllowed = "copy";
        }}
        onClick={() => onPick(item)}
        onDoubleClick={() => {
          cancelPlacing();
          placeAtCenter(a.kind, a.chip?.id);
        }}
      >
        <span className="cs-catalog-card-art" aria-hidden="true">
          <PartPreview kind={a.kind} chip={a.chip} />
          {key >= 0 && <kbd>{key + 1}</kbd>}
        </span>
        <span className="cs-catalog-card-copy">
          <strong>{name}</strong>
          <small id={descriptionId}>{description}</small>
          {width > 1 && <span className="cs-catalog-bits">{partCatalogCopy(locale, "bits").replace("{n}", String(width))}</span>}
        </span>
      </button>
      {a.chip && (
        <button
          type="button"
          className="icon-btn cs-catalog-card-edit"
          aria-label={`${partCatalogCopy(locale, "editChip")}: ${name}`}
          title={partCatalogCopy(locale, "editChip")}
          onClick={() => {
            openCircuit(a.chip!.id);
          }}
        >
          <I.edit size={14} />
        </button>
      )}
    </li>
  );
}
