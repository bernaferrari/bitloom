import { Destinations } from "./Destinations";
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
type Page = Destination | "teach" | "help";

/** One header for every place outside the editor: home, then each way in, with the current one marked. */
export function AppNav({ current }: { current: Page }) {
  const t = useT();
  return (
    <>
      <button
        className="cs-app-nav-brand"
        onClick={() => editor.set({ screen: "home", placing: null, machineMode: undefined })}
        aria-label={t("top.home")}
        title={t("top.home")}
      >
        <img src="./icon.svg" alt="" width={26} height={26} />
        <span className="cs-app-nav-wordmark">Logigood</span>
      </button>
      <Destinations
        current={
          current === "teach"
            ? "teach"
            : current === "help"
              ? undefined
              : current === "workshop"
                ? "build"
                : "learn"
        }
      />
    </>
  );
}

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
  const help = homeText(locale, "help");
  return (
    <header className="cs-app-nav-header">
      <AppNav current={current} />
      <div className="cs-app-nav-end">
        <button
          type="button"
          className="cs-app-nav-item cs-app-nav-page"
          aria-current={current === "help" ? "page" : undefined}
          aria-label={help}
          title={help}
          onClick={() => editor.set({ screen: "help", placing: null })}
        >
          <I.help size={16} />
          <span>{help}</span>
        </button>
        {children}
        <ThemeMenu />
      </div>
    </header>
  );
}
