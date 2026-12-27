import { Destinations, type Section } from "./Destinations";
import { LocalePicker } from "./LocalePicker";
import { openMachine, machineTitle } from "../state/consoleSession";
import { machineText } from "./machineText";
import type { ReactNode } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { homeText } from "./homeCopy";
import { I } from "./icons";

import { ThemeMenu } from "./ThemePicker";
import { useT } from "./useT";
import "./appNav.css";

type Destination = "research" | "course" | "workshop" | "programs" | "journey";
type Page = Destination | "teach" | "help" | "library";

/**
 * The header of every screen outside the editor. The places sit in the exact middle, so they never
 * move between screens; a screen's own tools come first on the right, then Help, language and theme.
 */
export function SiteHeader({ section, helpOpen, switchMode, children }: { section?: Section; helpOpen?: boolean; switchMode?: (mode: "play" | undefined) => void; children?: ReactNode }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const help = homeText(locale, "help");
  return (
    <header className="cs-site-header">
      <button type="button" className="cs-site-brand" onClick={() => editor.set({ screen: "home", placing: null, machineMode: undefined })} aria-label={t("top.home")} title={t("top.home")}>
        <img src="./icon.svg" alt="" width={28} height={28} />
        <span>Bitloom</span>
      </button>
      <Destinations current={section} switchMode={switchMode} />
      <div className="cs-site-tools">
        {children}
        <button type="button" className="cs-site-tool" aria-current={helpOpen ? "page" : undefined} aria-label={help} title={help} onClick={() => editor.set({ screen: "help", machineMode: undefined, placing: null })}>
          <I.help size={16} aria-hidden />
          <span>{help}</span>
        </button>
        <LocalePicker compact />
        <ThemeMenu />
      </div>
    </header>
  );
}

const sectionOf = (page: Page): Section | undefined =>
  page === "teach" ? "teach" : page === "workshop" ? "build" : page === "help" || page === "library" ? undefined : "learn";

/** The full header for Map, Progress and CPU: brand + places on the left, a small slot on the right. */
export function AppHeader({ current, children }: { current: Page; children?: ReactNode }) {
  const locale = useStore(editor, (s) => s.locale);
  const inConsole = useStore(editor, (s) => s.machineMode === "programs");
  if (current === "programs" && inConsole)
    return (
      <header className="cs-app-nav-header" data-console-programs="">
        <button type="button" className="cs-programs-sheet-btn" onClick={openMachine}>
          <I.arrowLeft />
          {machineTitle[locale]}
        </button>
        <strong>{machineText(locale).program} · Mini-Beta</strong>
        <div className="cs-app-nav-end">
          {children}
          <ThemeMenu />
        </div>
      </header>
    );
  return (
    <SiteHeader section={sectionOf(current)} helpOpen={current === "help"}>
      {children}
    </SiteHeader>
  );
}
