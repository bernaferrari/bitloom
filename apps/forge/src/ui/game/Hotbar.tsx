import {useTileDrag} from "./useTileDrag";
import { useEffect, useMemo, type CSSProperties } from "react";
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
import { hotbarStore, registerSlots, rotatePlacing, cancelPlacing, seenStore, slotKey } from "./placing";

/** Up to this many parts sit in one plain row; more are sorted into groups. */
const ONE_ROW = 10;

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

/** Few, plain groups: parts you reach for together sit together, and no tab opens on a single tile. */
const GROUPS: { id: string; cats: string[] }[] = [
  { id: "chips", cats: ["chips"] },
  { id: "gates", cats: ["gates", "plexers"] },
  { id: "arith", cats: ["arith"] },
  { id: "memory", cats: ["memory"] },
  { id: "wiring", cats: ["wiring", "io"] },
];

interface Page {
  id: string;
  items: Available[];
}

function usePages(): Page[] {
  const available = useAvailable();
  return useMemo(() => {
    const order = Object.keys(LIBRARY);
    const inOrder = (cats: string[]) => (a: Available, b: Available) =>
      cats.indexOf(catOf(a)) - cats.indexOf(catOf(b)) || order.indexOf(a.kind) - order.indexOf(b.kind);
    if (available.length <= ONE_ROW) return [{ id: "all", items: [...available].sort(inOrder(CATEGORY_ORDER)) }];
    const pages = GROUPS.map(({ id, cats }) => {
      const items = available.filter((a) => cats.includes(catOf(a)));
      // The chip you earned last is the one the next puzzle builds on.
      return { id, items: id === "chips" ? items.reverse() : items.sort(inOrder(cats)) };
    }).filter((page) => page.items.length);
    // A group of one or two is not worth a tab: it joins the wiring and switches at the end.
    const small = pages.filter((page) => page.items.length < 3 && page.id !== "wiring" && page.id !== "chips");
    const last = pages.find((page) => page.id === "wiring");
    if (!last) return pages;
    last.items = [...small.flatMap((page) => page.items), ...last.items];
    return pages.filter((page) => !small.includes(page));
  }, [available]);
}

/** A gate you earned as a chip still looks like that gate. */
const GATE_CHIPS = new Set(["not", "and", "or", "nor", "xor", "xnor", "nand"]);
const gateOf = (chip: NonNullable<Available["chip"]>) => {
  const kind = chip.id.replace(/^lvl_/, "");
  return GATE_CHIPS.has(kind) ? kind : null;
};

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
      <div className="cs-tray" data-grouped={pages.length > 1 || undefined}>
      <nav className="cs-hotbar" aria-label={t("gm.parts")}>
        {page.items.length === 0 && <span className="cs-hotbar-empty">{t("gm.noParts")}</span>}
        {page.items.map((a, i) => {
          const gate = a.chip && gateOf(a.chip);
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
              style={{ "--tile-hue": (!gate && a.chip?.color) || CAT_HUE[gate ? "gates" : catOf(a)] } as CSSProperties}
              {...tileDrag(a)}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              {key && !touch && <kbd className="cs-slot-key" aria-hidden>{key}</kbd>}
              {isNew && a.chip && i === 0 && page.items.length > 1 && <span className="cs-slot-new" aria-hidden />}
              <span className="cs-slot-art" aria-hidden>
                {gate ? <PartPreview kind={gate} /> : a.chip ? <ChipTileArt chip={a.chip} /> : <PartPreview kind={a.kind} />}
              </span>
              <span className="cs-slot-name">{name}</span>
            </button>
          );
        })}
      </nav>
      {(pages.length > 1 || !inLevel) && (
        <div className="cs-tray-foot">
          {pages.length > 1 && (
            <div className="cs-tray-groups" role="tablist" aria-label={t("gm.parts")} title={t("gm.nextPage")}>
              {pages.map((p, i) => (
                <button type="button" key={p.id} role="tab" aria-selected={p === page} className="cs-tray-group" onClick={() => hotbarStore.set({ page: i })}>
                  {t(`cat.${p.id}`)}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="cs-tray-all" title={`${t("gm.allParts")}  B`} aria-pressed={drawer} onClick={() => editor.set({ partsDrawer: !drawer })}>
            <I.search size={14} aria-hidden /> {t("gm.allParts")}
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
