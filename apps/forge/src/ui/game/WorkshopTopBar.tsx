import type { CSSProperties } from "react";
import { SignalToggle } from "../SignalToggle";
import { CircuitNavigatorButton } from "../CircuitNavigator";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ViewMode } from "../../model/types";
import { editor, engine, exitChip, openCircuit, setView, toast } from "../../state/editor";
import { useStore } from "../../state/store";
import { downloadJson, shareLink } from "../../state/storage";
import { FactoryCard } from "../Factory";
import { I, Logo } from "../icons";
import { LocalePicker } from "../LocalePicker";
import { useT } from "../useT";
import { levelById } from "../../game/levels";
import { rememberModalOpener } from "../useModalDialog";

const VIEWS: { id: ViewMode; icon: keyof typeof I }[] = [
  { id: "2d", icon: "schematic" },
  { id: "iso", icon: "iso" },
  { id: "3d", icon: "cube" },
  { id: "pcb", icon: "board" },
];

/** Slim, glassy game chrome for the Workshop: home on the left, round icon buttons on the right. */
export function WorkshopTopBar() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const level = levelById(project.levelId);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const view = useStore(editor, (s) => s.view);
  const sound = useStore(editor, (s) => s.sound);
  const running = useStore(editor, (s) => s.running);
  const [pop, setPop] = useState<null | "factory" | "menu" | "view">(null);
  const root = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  useSyncExternalStore(engine.subscribe, engine.getVersion);

  useEffect(() => {
    if (!pop) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPop(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPop(null);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [pop]);

  const toggle = (p: NonNullable<typeof pop>) => setPop((cur) => (cur === p ? null : p));
  const openModal = (kind: "palette" | "shortcuts") => {
    rememberModalOpener(menuTrigger.current);
    editor.set(kind === "palette" ? { palette: true } : { shortcuts: true });
    setPop(null);
  };
  const inChip = active !== project.main;
  const circuit = project.circuits[active]!;
  const curView = VIEWS.find((v) => v.id === view) ?? VIEWS[0]!;
  const CurViewIcon = I[curView.icon];

  const share = async () => {
    const url = await shareLink(project);
    try {
      await navigator.clipboard.writeText(url);
      toast(t("toast.shareCopied"), "ok");
    } catch {
      prompt("Share link", url);
    }
  };

  return (
    <>
      <div className="gm-top gm-top-left">
        <button
          className="gm-round gm-home tip"
          data-tip={t("top.home")}
          aria-label={t("top.home")}
          onClick={() => editor.set({ screen: "home", placing: null })}
        >
          <Logo />
        </button>
        {(inChip || !level) && <div className="gm-title">
          {inChip ? (
            <>
              <button
                className="gm-crumb"
                onClick={exitChip}
                aria-label={t("top.back", { name: project.name })}
              >
                <I.arrowLeft size={14} />
              </button>
              {trail.slice(1).map((id) => (
                <button key={id} className="gm-crumb-name" onClick={() => openCircuit(id)}>
                  {project.circuits[id]?.name}
                </button>
              ))}
              <span
                className={`gm-chip-dot${true && circuit.color != null ? " forge-layout-background" : ""}`}
                style={{ "--forge-layout-background": circuit.color } as CSSProperties}
              />
              <b>{circuit.name}</b>
            </>
          ) : (
            <>
              {/* in a level the goal card carries the title */}
              {!level && <span className="gm-title-icon"><I.chip size={18} /></span>}
              {!level && <b>{t("research.workshop")}</b>}
            </>
          )}
        </div>}
      </div>

      <div className="gm-top gm-top-right" ref={root}>
        {(!level || !level.fn) && <button
          className={`gm-round gm-play tip${running ? " running" : ""}`}
          data-tip={`${running ? t("sim.pause") : t("sim.run")}  ⇧Space`}
          aria-label={running ? t("sim.pause") : t("sim.run")}
          onClick={() => editor.set({ running: !running })}
        >
          {running ? <I.pause size={16} /> : <I.play size={16} />}
        </button>}
        <button
          className="gm-round tip"
          data-tip={t("research.tree")}
          aria-label={t("research.tree")}
          onClick={() => editor.set({ screen: "research", placing: null })}
        >
          <I.route size={18} />
        </button>
        {!level && (
          <button
            className={`gm-round tip${pop === "factory" ? " on" : ""}`}
            data-tip={t("fac.title")}
            aria-label={t("fac.title")}
            aria-expanded={pop === "factory"}
            onClick={() => toggle("factory")}
          >
            <I.chip size={18} />
          </button>
        )}

        <div className="gm-views" role="group" aria-label={t("gm.view")}>
          {VIEWS.map((v, i) => {
            const Icon = I[v.icon];
            return (
              <button
                key={v.id}
                className={`gm-round sm tip${view === v.id ? " on" : ""}`}
                data-tip={`${t(`view.${v.id}`)}  ⌥${i + 1}`}
                aria-label={t(`view.${v.id}`)}
                aria-pressed={view === v.id}
                onClick={() => setView(v.id)}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>
        {/* phones: one button that opens the view picker */}
        <SignalToggle onOpen={() => setPop(null)} />
        <CircuitNavigatorButton />
        <button
          className={`gm-round gm-views-compact tip${pop === "view" ? " on" : ""}`}
          data-tip={t("gm.view")}
          aria-label={t("gm.view")}
          onClick={() => toggle("view")}
        >
          <CurViewIcon size={16} />
        </button>

        <button
          className="gm-round gm-hide-sm tip"
          data-tip={sound ? t("gm.soundOn") : t("gm.soundOff")}
          aria-label={sound ? t("gm.soundOn") : t("gm.soundOff")}
          aria-pressed={sound}
          onClick={() => editor.set({ sound: !sound })}
        >
          {sound ? <I.sound size={16} /> : <I.mute size={16} />}
        </button>
        <span className="gm-locale gm-hide-sm">
          <LocalePicker compact />
        </span>
        <button
          ref={menuTrigger}
          className={`gm-round tip${pop === "menu" ? " on" : ""}`}
          data-tip={t("gm.menu")}
          aria-label={t("gm.menu")}
          aria-expanded={pop === "menu"}
          onClick={() => toggle("menu")}
        >
          <I.more size={16} />
        </button>

        {pop === "factory" && (
          <div className="gm-pop gm-pop-factory">
            <FactoryCard compact />
          </div>
        )}
        {pop === "view" && (
          <div className="gm-pop gm-menu">
            {VIEWS.map((v) => {
              const Icon = I[v.icon];
              return (
                <button
                  key={v.id}
                  className={view === v.id ? "on" : ""}
                  onClick={() => (setView(v.id), setPop(null))}
                >
                  <Icon size={15} /> {t(`view.${v.id}`)}
                </button>
              );
            })}
          </div>
        )}
        {pop === "menu" && (
          <div className="gm-pop gm-menu">
            <button onClick={() => openModal("palette")}>
              <I.search size={15} /> {t("gm.commands")} <kbd>⌘K</kbd>
            </button>
            <button onClick={() => openModal("shortcuts")}>
              <I.keyboard size={15} /> {t("shortcuts.title")} <kbd>?</kbd>
            </button>
            <button onClick={() => editor.set((s) => ({ slowmo: !s.slowmo }))}>
              <I.snail size={15} /> {t("gm.slowmo")} <kbd>M</kbd>
            </button>
            <button onClick={() => engine.reset()}>
              <I.reset size={15} /> {t("sim.reset")}
            </button>
            <button className="gm-show-sm" onClick={() => editor.set({ sound: !sound })}>
              {sound ? <I.sound size={15} /> : <I.mute size={15} />}{" "}
              {sound ? t("gm.soundOn") : t("gm.soundOff")}
            </button>
            <div className="gm-show-sm gm-menu-locale">
              <LocalePicker />
            </div>
            <hr />
            <button onClick={() => (downloadJson(project), setPop(null))}>
              <I.download size={15} /> {t("top.export")}
            </button>
            <button onClick={() => (share(), setPop(null))}>
              <I.share size={15} /> {t("top.share")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
