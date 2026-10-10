import { useEffect, useRef, useState } from "react";
import { dailyBackup, parseSave, restore, saveFile } from "../state/saves";
import { toast } from "../state/editor";
import { I } from "./icons";
import { useT } from "./useT";

/** Export everything, import a save, or roll back to yesterday — your progress is never at risk. */
export function SavesMenu() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);
  const daily = open ? dailyBackup() : null;

  const exportAll = () => {
    const blob = new Blob([JSON.stringify(saveFile(), null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `forge-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const importAll = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        restore(parseSave(await f.text()));
        location.reload();
      } catch {
        toast(t("saves.bad"), "warn");
      }
    };
    input.click();
  };

  return (
    <div className="saves" ref={root}>
      <button className="title-link" onClick={() => setOpen(!open)} aria-expanded={open}>
        <I.download size={13} /> {t("saves.title")}
      </button>
      {open && (
        <div className="saves-pop" role="menu">
          <p>{t("saves.note")}</p>
          <button role="menuitem" onClick={exportAll}>
            <I.download size={14} /> {t("saves.export")}
          </button>
          <button role="menuitem" onClick={importAll}>
            <I.upload size={14} /> {t("saves.import")}
          </button>
          {daily && (
            <button
              role="menuitem"
              onClick={() => {
                restore(daily);
                location.reload();
              }}
            >
              <I.rotate size={14} /> {t("saves.restore", { date: new Date(daily.createdAt).toLocaleDateString() })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
