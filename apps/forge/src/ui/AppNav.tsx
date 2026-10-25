import type { ReactNode } from "react";
import { editor, type EditorState } from "../state/editor";
import { useStore } from "../state/store";
import { homeText } from "./homeCopy";
import { I, Logo } from "./icons";
import { openWorkshop } from "./Objectives";
import { ThemeMenu } from "./ThemePicker";
import { useT } from "./useT";
import "./appNav.css";

type Destination = "research" | "course" | "workshop" | "programs" | "journey";
type Page = Destination | "teach" | "help";

/** One header for every place outside the editor: home, then each way in, with the current one marked. */
export function AppNav({ current }: { current: Page }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const go = (screen: EditorState["screen"]) => editor.set({ screen, placing: null });
  const items: { id: Destination; label: string; icon: ReactNode; open: () => void }[] = [
    { id: "research", label: homeText(locale, "playTitle"), icon: <I.map size={16} />, open: () => go("research") },
    { id: "course", label: homeText(locale, "learnTitle"), icon: <I.book size={16} />, open: () => go("course") },
    { id: "workshop", label: t("research.workshop"), icon: <I.factory size={16} />, open: openWorkshop },
    { id: "programs", label: homeText(locale, "program"), icon: <I.terminal size={16} />, open: () => go("programs") },
    { id: "journey", label: homeText(locale, "progress"), icon: <I.check size={16} />, open: () => go("journey") },
  ];
  return (
    <>
      <button className="cs-app-nav-brand" onClick={() => go("home")} aria-label={t("top.home")} title={t("top.home")}>
        <Logo size={26} />
        <span className="cs-app-nav-wordmark">Forge</span>
      </button>
      <nav className="cs-app-nav" aria-label="Forge">
        {items.map((item) => (
          <button
            key={item.id}
            className="cs-app-nav-item"
            aria-current={item.id === current ? "page" : undefined}
            aria-label={item.label}
            title={item.label}
            onClick={item.id === current ? undefined : item.open}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

/** The full header for Map, Progress and CPU: brand + places on the left, a small slot on the right. */
export function AppHeader({ current, children }: { current: Page; children?: ReactNode }) {
  const locale = useStore(editor, (s) => s.locale);
  const pages = [
    { id: "teach", label: homeText(locale, "teachTitle"), icon: <I.teach size={16} /> },
    { id: "help", label: homeText(locale, "help"), icon: <I.help size={16} /> },
  ] as const;
  return (
    <header className="cs-app-nav-header">
      <AppNav current={current} />
      <div className="cs-app-nav-end">
        {pages.map((page) => (
          <button
            key={page.id}
            className="cs-app-nav-item cs-app-nav-page"
            aria-current={page.id === current ? "page" : undefined}
            aria-label={page.label}
            title={page.label}
            onClick={page.id === current ? undefined : () => editor.set({ screen: page.id, placing: null })}
          >
            {page.icon}
            <span>{page.label}</span>
          </button>
        ))}
        {children}
        <ThemeMenu />
      </div>
    </header>
  );
}
