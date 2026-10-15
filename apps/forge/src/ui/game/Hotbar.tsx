import type { CSSProperties } from "react";
import { useEffect, useMemo } from "react";
import { CATEGORY_ORDER, LIBRARY } from "../../model/library";
import { friendlyName } from "../../render/PartBody";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { I } from "../icons";
import { DND_TYPE } from "../LeftPanel";
import { PartPreview, useAvailable, type Available } from "../PartPreview";
import { usePartText, useT } from "../useT";
import { cycleHotbarPage, hotbarStore, registerSlots, rotatePlacing, cancelPlacing, seenStore, slotKey, startPlacing } from "./placing";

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
  // a level that needs no parts (just wires) shows no hotbar at all
  if (inLevel && pages.every((p) => p.items.length === 0)) return null;

  const nameOf = (a: Available) => (a.chip ? a.chip.name : pt.name(a.kind, LIBRARY[a.kind]?.name ?? a.kind));

  return (
    <div className="gm-hotbar-wrap">
      {placing && (
        <div className="gm-place-hint" role="status">
          <span>
            <I.sparkle size={13} /> {t(inLevel ? "placement.singleHint" : "gm.placeHint")}
          </span>
          <button className="gm-hint-btn" onClick={() => rotatePlacing(1)}>
            <I.rotate size={13} /> {t("gm.rotate")} <kbd>R</kbd>
          </button>
          <button className="gm-hint-btn" onClick={cancelPlacing}>
            <I.x size={13} /> {t("placement.cancel")} <kbd>Esc</kbd>
          </button>
        </div>
      )}
      {pages.length > 1 && (
        <div className="gm-pages" role="tablist" aria-label={t("gm.parts")}>
          {pages.map((p, i) => (
            <button
              key={`${p.id}${i}`}
              role="tab"
              aria-selected={i === pageIdx}
              className={`gm-page${i === pageIdx ? " on" : ""}`}
              style={({ "--hue": CAT_HUE[p.id] ?? "var(--forge-hue-gates)" } as CSSProperties)}
              onClick={() => hotbarStore.set({ page: i })}
            >
              <i />
              {t(`cat.${p.id}`)}
              {p.items.some((a) => !seen.has(slotKey(a))) && <b className="gm-dot" />}
            </button>
          ))}
          <span className="gm-pages-key tip" data-tip={t("gm.nextPage")} onClick={() => cycleHotbarPage(1)}>
            <kbd>Q</kbd>
          </span>
        </div>
      )}
      <nav className="gm-hotbar" aria-label={t("gm.parts")}>
        <button
          className={`gm-slot gm-slot-drawer tip${drawer ? " on" : ""}`}
          data-tip={`${t("gm.allParts")}  B`}
          aria-pressed={drawer}
          onClick={() => editor.set({ partsDrawer: !drawer })}
        >
          <span className="gm-slot-art">
            <I.layers size={26} />
          </span>
          <span className="gm-slot-name">{t("gm.allParts")}</span>
        </button>
        <span className="gm-hotbar-sep" aria-hidden />
        {page.items.length === 0 && <span className="gm-hotbar-empty">{t("gm.noParts")}</span>}
        {page.items.map((a, i) => {
          const key = i < 9 ? String(i + 1) : i === 9 ? "0" : "";
          const on = !!placing && placing.kind === a.kind && placing.chip === a.chip?.id;
          const isNew = !seen.has(slotKey(a));
          const friendly = a.chip ? "" : friendlyName(a.kind, locale);
          const hue = a.chip?.color ?? CAT_HUE[catOf(a)] ?? "var(--forge-hue-gates)";
          const name = nameOf(a);
          return (
            <button
              key={slotKey(a)}
              className={`gm-slot tip${on ? " on" : ""}${isNew ? " " : ""}`}
              style={({ "--hue": hue, "--i": i } as CSSProperties)}
              data-tip={`${name}${friendly ? ` · ${friendly}` : ""}${key ? `  ${key}` : ""}`}
              aria-pressed={on}
              aria-label={`${name}${key ? ` (${key})` : ""}`}
              onClick={() => startPlacing(a)}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: a.kind, chip: a.chip?.id }));
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              {key && <kbd className="gm-slot-key">{key}</kbd>}
              {isNew && <span className="gm-new">{t("gm.new")}</span>}
              <span className="gm-slot-art">
                <PartPreview kind={a.kind} chip={a.chip} />
              </span>
              <span className="gm-slot-name">{name}</span>
              {friendly && <span className="gm-slot-sub">{friendly}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
