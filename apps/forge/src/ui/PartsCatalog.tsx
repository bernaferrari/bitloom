import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { LIBRARY } from "../model/library";
import { editor, openCircuit } from "../state/editor";
import { useStore } from "../state/store";
import { placeAtCenter } from "../canvas/place";
import { DND_TYPE } from "./LeftPanel";
import { PartPreview, useAvailable, type Available } from "./PartPreview";
import { cancelPlacing, startPlacing } from "./game/placing";
import { ChipLibrary } from "./ChipLibrary";
import { I } from "./icons";
import { useModalDialog } from "./useModalDialog";
import { usePartText, useT } from "./useT";
import { searchPartCatalog, type CatalogItem } from "./partCatalog";
import { partCatalogCopy, partCatalogCount } from "./partCatalogCopy";
import { partSearchCopy } from "./partSearchCopy";
import { partCost, partCostText } from "./partCost";
import { FREE_BUILD_PARTS } from "./PartsBar";
import "./partCatalog.css";

/** Shelves in the order a Logisim-evolution user expects them. */
export type CatalogGroup = "wiring" | "gates" | "plexers" | "arith" | "memory" | "io" | "chips";
export const CATALOG_GROUPS: CatalogGroup[] = ["wiring", "gates", "plexers", "arith", "memory", "io", "chips"];

/** Logisim's Wiring library: splitters, tunnels, clock and constants, in its order. */
const WIRING_ORDER = ["split", "merge", "tag-send", "tag-recv", "clock", "const"];

export function catalogGroup(a: Available): CatalogGroup {
  if (a.chip) return "chips";
  const def = LIBRARY[a.kind];
  if (!def) return "wiring";
  if (WIRING_ORDER.includes(a.kind)) return "wiring";
  return def.category;
}

/** Width a part starts with; only multi-bit parts mention it, so 1-bit building stays quiet. */
function defaultWidth(kind: string): number {
  const def = LIBRARY[kind];
  if (!def) return 1;
  return Math.max(1, ...def.geom(def.defaults).pins.map((pin) => pin.width));
}

/** The searchable "All parts" sheet: Logisim's shelves, real previews, one line and a cost each. */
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

/** The card one row up or down whose centre is closest horizontally (crosses section headings). */
function verticalNeighbour(cards: HTMLElement[], from: HTMLElement, dir: 1 | -1) {
  const box = from.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const rows = cards
    .map((card) => ({ card, box: card.getBoundingClientRect() }))
    .filter(({ box: b }) => (dir > 0 ? b.top > box.top + 4 : b.top < box.top - 4));
  if (!rows.length) return null;
  const rowTop = dir > 0 ? Math.min(...rows.map((r) => r.box.top)) : Math.max(...rows.map((r) => r.box.top));
  const row = rows.filter((r) => Math.abs(r.box.top - rowTop) < 4);
  row.sort((a, b) => Math.abs(a.box.left + a.box.width / 2 - cx) - Math.abs(b.box.left + b.box.width / 2 - cx));
  return row[0]?.card ?? null;
}

function CatalogSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const available = useAvailable();
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<CatalogGroup | "all" | "common">("common");
  const [estimates, setEstimates] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const text = (key: Parameters<typeof partCatalogCopy>[1]) => partCatalogCopy(locale, key);
  const shelfName = (group: CatalogGroup) => t(`cat.${group}`);

  const items = useMemo(
    () => searchPartCatalog(available, query, { ...pt, category: (cat) => t(`cat.${cat}`), chipDescription: partCatalogCopy(locale, "chip") }),
    [available, query, pt, t, locale],
  );
  const searching = !!query.trim();
  const counts = new Map<CatalogGroup, number>();
  for (const item of items) counts.set(catalogGroup(item.a), (counts.get(catalogGroup(item.a)) ?? 0) + 1);
  const common = items.filter(item => !item.a.chip && (FREE_BUILD_PARTS as readonly string[]).includes(item.a.kind));
  const visible = searching || shelf === "all" ? items : shelf === "common" ? common : items.filter((item) => catalogGroup(item.a) === shelf);
  const order = Object.keys(LIBRARY);
  const rank = (kind: string) => (WIRING_ORDER.includes(kind) ? WIRING_ORDER.indexOf(kind) : order.indexOf(kind));
  const sections = searching
    ? [{ key: "results", label: text("results"), items: visible }].filter((section) => section.items.length)
    : shelf === "common" ? [{ key: "common", label: text("common"), items: common }]
    : CATALOG_GROUPS.filter((group) => shelf === "all" || group === shelf)
        .map((group) => ({
          key: group,
          label: shelfName(group),
          items: visible.filter((item) => catalogGroup(item.a) === group).sort((a, b) => rank(a.a.kind) - rank(b.a.kind)),
        }))
        .filter((section) => section.items.length || (section.key === "chips" && shelf === "chips"));
  const shelves = (["common", "all", ...CATALOG_GROUPS] as const).filter((group) => group === "common" || group === "all" || group === "chips" || (counts.get(group) ?? 0) > 0);

  const pick = (item: CatalogItem) => {
    startPlacing(item.a);
    onClose();
  };
  const cards = () => [...(listRef.current?.querySelectorAll<HTMLButtonElement>(".cs-catalog-card-place") ?? [])];
  const chooseShelf = (group: CatalogGroup | "all" | "common") => {
    setQuery("");
    setShelf(group);
    if (listRef.current) listRef.current.scrollTop = 0;
  };
  const stepShelf = (dir: 1 | -1) => {
    const index = shelves.indexOf(shelf as (typeof shelves)[number]);
    chooseShelf(shelves[(index + dir + shelves.length) % shelves.length]!);
  };

  const onListKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = cards();
    const current = event.target as HTMLButtonElement;
    const index = list.indexOf(current);
    if (index < 0) return;
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      event.stopPropagation();
      stepShelf(event.key === "ArrowDown" ? 1 : -1);
      return;
    }
    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowRight") next = list[index + 1];
    else if (event.key === "ArrowLeft") next = index === 0 ? searchRef.current : list[index - 1];
    else if (event.key === "ArrowDown") next = verticalNeighbour(list, current, 1);
    else if (event.key === "ArrowUp") next = verticalNeighbour(list, current, -1) ?? searchRef.current;
    else if (event.key === "Home") next = list[0];
    else if (event.key === "End") next = list.at(-1);
    else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey && event.key !== " ") {
      // Typing anywhere in the list goes straight to search.
      event.preventDefault();
      setQuery((q) => q + event.key);
      searchRef.current?.focus();
      return;
    } else return;
    event.preventDefault();
    event.stopPropagation();
    next?.focus();
    next?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="cs-catalog" onPointerDown={(event) => event.stopPropagation()}>
      <header className="cs-catalog-head">
        <h2 id={titleId}>{text("title")}</h2>
        <div className="cs-catalog-search">
          <I.search size={15} aria-hidden />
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
              } else if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                event.preventDefault();
                stepShelf(event.key === "ArrowDown" ? 1 : -1);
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
              <I.x size={14} />
            </button>
          )}
        </div>
        <button type="button" className="icon-btn cs-catalog-close" aria-label={t("gm.close")} onClick={onClose}>
          <I.x size={16} />
        </button>
      </header>
      <div className="cs-catalog-body">
        <div className="cs-catalog-filters">
          <select className="cs-catalog-category" aria-label={text("category")} value={searching ? "all" : shelf}
            onChange={event => chooseShelf(event.target.value as CatalogGroup | "common" | "all")}>
            {shelves.map(group => <option key={group} value={group}>
              {group === "common" ? text("common") : group === "all" ? text("everything") : shelfName(group)}
            </option>)}
          </select>
          <ChipLibrary onPick={onClose}/>
          <label className="cs-catalog-estimates"><input type="checkbox" checked={estimates} onChange={event => setEstimates(event.target.checked)} />{text("estimates")}</label>
        </div>
        <div ref={listRef} className="cs-catalog-list scroll" onKeyDown={onListKey}>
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
              {section.key !== "common" && <h3>{section.label}</h3>}
              {section.key === "chips" && !section.items.length ? (
                <p className="cs-catalog-hint">{text("noChips")}</p>
              ) : (
                <ul className="cs-catalog-grid">
                  {section.items.map((item) => (
                    <CatalogCard key={item.a.chip?.id ?? item.a.kind} item={item} onPick={pick} estimates={estimates} searching={searching} onClose={onClose} />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
      <footer className="cs-catalog-foot">
        <span>{text("howTo")}</span>
      </footer>
    </div>
  );
}

function CatalogCard({ item, onPick, estimates, searching, onClose }: { item: CatalogItem; onPick: (item: CatalogItem) => void; estimates: boolean; searching: boolean; onClose: () => void }) {
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const descriptionId = useId();
  const art = useRef<HTMLSpanElement>(null);
  const { a, name, description, logisim } = item;
  const key = a.chip ? -1 : (FREE_BUILD_PARTS as readonly string[]).indexOf(a.kind);
  const width = a.chip ? 1 : defaultWidth(a.kind);
  const held = useStore(editor, (s) => !!s.placing && s.placing.kind === a.kind && s.placing.chip === a.chip?.id);
  const cost = useMemo(() => partCost(a.kind, project, a.chip), [a.kind, a.chip, project]);
  const costText = partCostText(cost, {
    gate: partCatalogCopy(locale, "gate"),
    gates: partCatalogCopy(locale, "gates"),
    io: partCatalogCopy(locale, "offChip"),
    wiring: partCatalogCopy(locale, "wiringOnly"),
    clockToQ: partCatalogCopy(locale, "clockToQ"),
  });
  const costTitle = `${partCatalogCopy(locale, "cost")}${cost.equivalent ? `\n${partCatalogCopy(locale, "equivalent")}` : ""}`;
  return (
    <li className="cs-catalog-card">
      <button
        type="button"
        className="cs-catalog-card-place"
        aria-label={name}
        aria-describedby={descriptionId}
        aria-pressed={held}
        title={description}
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
          event.dataTransfer.effectAllowed = "copy";
          if (art.current) event.dataTransfer.setDragImage(art.current, art.current.offsetWidth / 2, art.current.offsetHeight / 2);
        }}
        onClick={() => onPick(item)}
        onDoubleClick={() => {
          cancelPlacing();
          placeAtCenter(a.kind, a.chip?.id);
        }}
      >
        <span ref={art} className="cs-catalog-card-art" aria-hidden="true">
          <PartPreview kind={a.kind} chip={a.chip} />
          {key >= 0 && <kbd>{key + 1}</kbd>}
        </span>
        <span className="cs-catalog-card-copy">
          <span className="cs-catalog-card-name">
            <strong>{name}</strong>
            {searching && logisim && <span className="cs-catalog-logisim" title={partCatalogCopy(locale, "logisim")}><i>Logisim</i>{logisim}</span>}
          </span>
          <small id={descriptionId}>{description}</small>
          {width > 1 && !estimates && <span className="cs-catalog-bits">{partCatalogCopy(locale, "bits").replace("{n}", String(width))}</span>}
          {estimates && <span className="cs-catalog-cost" title={costTitle}>
            {costText}
            {width > 1 && <span className="cs-catalog-bits">{partCatalogCopy(locale, "bits").replace("{n}", String(width))}</span>}
          </span>}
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
            onClose();
          }}
        >
          <I.edit size={14} />
        </button>
      )}
    </li>
  );
}
