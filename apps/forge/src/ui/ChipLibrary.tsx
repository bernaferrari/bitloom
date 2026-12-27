import { useLabText } from "./labText";
import { reusableChips, makeExaminer } from "../campaign/checks";
import { isPathProject } from "../campaign/path";
import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { Circuit } from "../model/types";
import { chipBoundary } from "../model/library";
import { collectChip, rekeyBundle } from "../net/blueprint";
import { commit, editor } from "../state/editor";
import { listProjects, loadStored } from "../state/storage";
import { useStore } from "../state/store";
import { startPlacing } from "./game/placing";
import { useModalDialog } from "./useModalDialog";
import { Illustration } from "../render/ChipFace";
import { I } from "./icons";

export function ChipMark({ chip }: { chip: Circuit }) {
  if (chip.face)
    return (
      <svg viewBox="-65 -65 130 130" aria-hidden="true" data-chip-mark="">
        <Illustration face={chip.face} color={chip.color ?? "var(--accent)"} />
      </svg>
    );
  return (
    <svg
      viewBox="0 0 32 26"
      aria-hidden="true"
      data-chip-mark=""
      style={{ "--ink": chip.color ?? "var(--accent)" } as CSSProperties}
    >
      <path
        d="M2 8h28M2 13h28M2 18h28"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="5" y="2" width="22" height="22" rx="6" fill="var(--panel)" />
      <rect
        x="5"
        y="2"
        width="22"
        height="22"
        rx="6"
        fill="currentColor"
        fillOpacity=".14"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M11 17v-4h5V8h5M16 13v4h5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function savedChips() {
  return listProjects().flatMap((meta) => {
    if (meta.id === editor.get().project.id || meta.levelId) return [];
    const project = loadStored(meta.id);
    if (!project || project.workshop) return [];
    const circuits = isPathProject(project)
      ? reusableChips(project, makeExaminer()(project))
      : project.circuits;
    return Object.values(circuits)
      .filter((c) => c.isChip)
      .map((chip) => ({ project, chip }));
  });
}

export function ChipLibrary({ onPick }: { onPick?: () => void }) {
  const { say } = useLabText();
  const [open, setOpen] = useState(false);
  const [chips, setChips] = useState<ReturnType<typeof savedChips>>([]);
  const [query, setQuery] = useState("");
  const close = () => setOpen(false);
  const modal = useModalDialog(open, close);
  const project = useStore(editor, (s) => s.project);
  if (project.levelId || project.workshop) return null;
  const results = chips.filter((item) =>
    (item.project.name + " " + item.chip.name).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function pick(item: (typeof chips)[number]) {
    const source = collectChip(item.project, item.chip.id);
    if (!source) return;
    const bundle = rekeyBundle(source);
    const chip = bundle.circuits[bundle.root]!;
    commit((_c, p) => ({ ...p, circuits: { ...p.circuits, ...bundle.circuits } }));
    if (editor.get().project.circuits[chip.id] === chip) startPlacing({ kind: "chip", chip });
    close();
    onPick?.();
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setChips(savedChips());
          setQuery("");
          setOpen(true);
        }}
        aria-haspopup="dialog"
      >
        <I.chip size={16} />{say("Import chip")}<I.plus size={15} />
      </button>
      {open && createPortal(
          <dialog
            ref={modal}
            className="scrim cs-native-modal"
            aria-label={say("Import chip")}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div className="dialog" data-chip-library="">
              <div>
                <h2>{say("Chips from other projects")}</h2>
                <button type="button" className="icon-btn" aria-label={say("Close")} onClick={close}>
                  <I.x size={18} />
                </button>
              </div>
              {chips.length ? (
                <>
                  <p>{say("Import an independent copy, including the chips inside it. Edits stay in this project.")}</p>
                  <input
                    type="search"
                    placeholder={say("Search chips or projects")}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <div className="scroll">
                    {results.map((item) => {
                      const { inputs, outputs } = chipBoundary(item.chip);
                      return (
                        <button
                          type="button"
                          key={item.project.id + "/" + item.chip.id}
                          onClick={() => pick(item)}
                        >
                          <ChipMark chip={item.chip} />
                          <span>
                            <strong>{item.chip.name}</strong>
                            <small>{item.project.name}</small>
                          </span>
                          <small>{say("{length} in · {length2} out", { length: inputs.length, length2: outputs.length })}</small>
                          <I.plus size={16} />
                        </button>
                      );
                    })}
                    {!results.length && <p>No matching chips</p>}
                  </div>
                </>
              ) : (
                <p>{say("Select gates and choose Make chip. When you start another project, your saved chips will appear here.")}</p>
              )}
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
