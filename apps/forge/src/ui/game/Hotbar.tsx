import {useTileDrag} from "./useTileDrag";
import { useEffect, useMemo } from "react";
import { CATEGORY_ORDER, LIBRARY } from "../../model/library";
import { friendlyName } from "../../render/PartBody";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { I } from "../icons";
import { DND_TYPE } from "../LeftPanel";
import { useWorkshopLocked } from "../Hub";
import { ChipTileArt } from "../PartsBar";
import { PartPreview, useAvailable, type Available } from "../PartPreview";
import { usePartText, useT } from "../useT";
import "../partsBar.css";
import { cycleHotbarPage, hotbarStore, registerSlots, rotatePlacing, cancelPlacing, seenStore, slotKey } from "./placing";

const PAGE_SIZE = 10;

/** Accent colour per part family — the hotbar reads like a box of crayons. */
export const CAT_HUE: Record<string, string> = {
  io: "var(--forge-hue-io)",
  gates: "var(--forge-hue-gates)",
  wiring: "var(--forge-hue-wiring)",
  plexers: "var(--forge-hue-plexers)",
  arith: "var(--forge-hue-arithmetic)",
  memory: "var(--forge-hue-memory)",
  chips: "var(--forge-hue-chips)",
};

const catOf = (a: Available) => (a.chip ? "chips" : (LIBRARY[a.kind]?.category ?? "io"));

interface Page {
  id: string;
  items: Available[];
}

function usePages(): Page[] {
  const available = useAvailable();
  return useMemo(() => {
    const order = Object.keys(LIBRARY);
    const sorted = [...available].sort(
      (a, b) => CATEGORY_ORDER.indexOf(catOf(a)) - CATEGORY_ORDER.indexOf(catOf(b)) || order.indexOf(a.kind) - order.indexOf(b.kind),
    );
    if (sorted.length <= PAGE_SIZE) return [{ id: "all", items: sorted }];
    // more than ten: one page per family, like Shapez' building categories
    const pages: Page[] = [];
    for (const cat of CATEGORY_ORDER) {
      const items = sorted.filter((a) => catOf(a) === cat);
      for (let i = 0; i < items.length; i += PAGE_SIZE) pages.push({ id: cat, items: items.slice(i, i + PAGE_SIZE) });
    }
    return pages;
  }, [available]);
}

export function Hotbar() {
  const tileDrag=useTileDrag();
  const touch=globalThis.matchMedia?.("(pointer: coarse)").matches;
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const placing = useStore(editor, (s) => s.placing);
  const drawer = useStore(editor, (s) => s.partsDrawer);
  const seen = useStore(seenStore, (s) => s.seen);
  const pageIdx = useStore(hotbarStore, (s) => s.page);
  const pages = usePages();
  const page = pages[Math.min(pageIdx, pages.length - 1)] ?? { id: "all", items: [] };

  useEffect(() => {
    hotbarStore.set({ pages: pages.length, page: Math.min(hotbarStore.get().page, pages.length - 1) });
  }, [pages.length]);
  useEffect(() => registerSlots(page.items), [page]);

  const inLevel = useStore(editor, (s) => !!s.project.levelId);
  const machine = useStore(editor, s=>s.machineMode === "level");
  const tutorialNand = useStore(editor, (s) => s.project.levelId === "not" && s.active === s.project.main && !s.project.circuits[s.project.main]?.parts.some((p) => p.kind === "nand"));
  const workshopLocked = useWorkshopLocked();
  // a level that needs no parts (just wires) shows no hotbar at all; nor does a Workshop that has not opened yet
  if (workshopLocked || (inLevel && pages.every((p) => p.items.length === 0))) return null;

  const nameOf = (a: Available) => (a.chip ? a.chip.name : pt.name(a.kind, LIBRARY[a.kind]?.name ?? a.kind));

  // First gate lesson: the NAND tile pulses until one is on the board.
  const pulseNand = tutorialNand && !placing;

  return (
    <div className="gm-hotbar-wrap cs-hotbar-wrap">
      {placing && (
        <div className="cs-place-hint" role="status">
          <span className="cs-place-hint-text">{t(touch && inLevel ? "placement.touchHint" : inLevel ? "placement.singleHint" : "gm.placeHint")}</span>
          <button type="button" className="cs-place-hint-btn" onClick={() => rotatePlacing(1)}>
            <I.rotate size={14} aria-hidden /> {t("gm.rotate")} {!touch&&<kbd>R</kbd>}
          </button>
          <button type="button" className="cs-place-hint-btn" onClick={cancelPlacing}>
            <I.x size={14} aria-hidden /> {t("placement.cancel")} {!touch&&<kbd>Esc</kbd>}
          </button>
        </div>
      )}
      {pages.length > 1 && (
        <div className="cs-hotbar-pages" role="tablist" aria-label={t("gm.parts")}>
          {/* One tab per family; a family with more than ten parts (many chips) pages inside its own tab. */}
          {[...new Set(pages.map((p) => p.id))].map((id) => {
            const mine = pages.flatMap((p, i) => (p.id === id ? [i] : []));
            const at = mine.indexOf(pageIdx);
            const current = at >= 0;
            return (
              <button
                type="button"
                key={id}
                role="tab"
                aria-selected={current}
                className={`cs-hotbar-page${current ? " on" : ""}`}
                onClick={() => hotbarStore.set({ page: current ? mine[(at + 1) % mine.length]! : mine[0]! })}
              >
                {t(`cat.${id}`)}
                {mine.length > 1 && current && <span className="cs-hotbar-page-count">{at + 1}/{mine.length}</span>}
                {mine.some((i) => pages[i]!.items.some((a) => !seen.has(slotKey(a)))) && <b className="cs-hotbar-dot" aria-hidden />}
              </button>
            );
          })}
          <button type="button" className="cs-hotbar-page cs-hotbar-page-key tip" data-tip={t("gm.nextPage")} aria-label={t("gm.nextPage")} onClick={() => cycleHotbarPage(1)}>
            <kbd>Q</kbd>
          </button>
        </div>
      )}
      <nav className="cs-hotbar" aria-label={t("gm.parts")}>
        {page.items.length === 0 && <span className="cs-hotbar-empty">{t("gm.noParts")}</span>}
        {page.items.map((a, i) => {
          const key = i < 9 ? String(i + 1) : i === 9 ? "0" : "";
          const on = !!placing && placing.kind === a.kind && placing.chip === a.chip?.id;
          const isNew = !seen.has(slotKey(a));
          const friendly = a.chip ? "" : friendlyName(a.kind, locale);
          const name = nameOf(a);
          return (
            <button
              type="button"
              key={slotKey(a)}
              data-earned-slot={machine && a.chip && isNew ? "" : undefined}
              className={`cs-slot${on ? " on" : ""}${pulseNand && a.kind === "nand" && !a.chip ? " cs-slot-pulse" : ""}`}
              aria-pressed={on}
              aria-label={`${name}${friendly ? ` · ${friendly}` : ""}${key ? ` (${key})` : ""}`}
              title={`${name}${friendly ? ` · ${friendly}` : ""}${key ? `  ${key}` : ""}`}
              {...tileDrag(a)}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              {key && !touch && <kbd className="cs-slot-key" aria-hidden>{key}</kbd>}
              {isNew && <span className="cs-slot-new" aria-hidden />}
              <span className="cs-slot-art" aria-hidden>
                {a.chip ? <ChipTileArt chip={a.chip} /> : <PartPreview kind={a.kind} />}
              </span>
              <span className="cs-slot-name">{name}</span>
            </button>
          );
        })}
        {/* A puzzle whose few parts all fit in the bar has nothing more to browse. */}
        {(!inLevel || pages.length > 1) && <>
        <span className="cs-hotbar-sep" aria-hidden />
        <button
          type="button"
          className={`cs-slot cs-slot-drawer${drawer ? " on" : ""}`}
          title={`${t("gm.allParts")}  B`}
          aria-pressed={drawer}
          onClick={() => editor.set({ partsDrawer: !drawer })}
        >
          <span className="cs-slot-art" aria-hidden>
            <I.grid size={22} />
          </span>
          <span className="cs-slot-name">{t("gm.allParts")}</span>
          <kbd className="cs-slot-key cs-slot-key-end" aria-hidden>B</kbd>
        </button>
        </>}
      </nav>
    </div>
  );
}
