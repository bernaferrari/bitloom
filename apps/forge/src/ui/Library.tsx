import { useEffect } from "react";
import { EXAMPLES } from "../game/examples";
import { tx } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { AppHeader } from "./AppNav";
import { ExampleCard } from "./Home";
import { homeText } from "./homeCopy";
import { LabArt } from "./LabArt";
import { LAB_GROUPS, type Lab } from "./labCatalog";
import { SectionHead } from "./screenKit";
import "./homeWorkspace.css";
import "./library.css";

/** Every circuit and lab you can open, on one page. Home shows a handful and links here. */
export function Library() {
  const locale = useStore(editor, (s) => s.locale);
  useEffect(() => {
    editor.set({ fromCourse: false });
  }, []);
  return (
    <div className="cs-library cs-kit-paper">
      <AppHeader current="library" />
      <main className="cs-library-body">
        <div className="cs-kit-screen-head">
          <div>
            <h1 className="cs-kit-title">{homeText(locale, "library")}</h1>
            <p className="cs-kit-lede">{homeText(locale, "librarySub")}</p>
          </div>
        </div>
        <section aria-labelledby="library-circuits">
          <SectionHead
            id="library-circuits"
            title={homeText(locale, "smallCircuits")}
            sub={homeText(locale, "smallCircuitsSub")}
            count={EXAMPLES.length}
          />
          <div className="cs-library-grid">
            {EXAMPLES.map((example) => (
              <ExampleCard key={example.id} example={example} />
            ))}
          </div>
        </section>
        {LAB_GROUPS.map((group) => (
          <section key={group.id} data-lab-group={group.id} aria-labelledby={`library-${group.id}`}>
            <SectionHead
              id={`library-${group.id}`}
              title={tx(group.title, locale)}
              sub={tx(group.sub, locale)}
              count={group.labs.length}
            />
            <div className="cs-library-grid">
              {group.labs.map((lab) => (
                <LabCard key={lab.id} lab={lab} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

function LabCard({ lab }: { lab: Lab }) {
  const locale = useStore(editor, (s) => s.locale);
  return (
    <button type="button" className="cs-kit-card cs-lab-card" data-lab={lab.id} onClick={lab.open}>
      <span className="cs-kit-card-art">
        <LabArt kind={lab.art} />
      </span>
      <span className="cs-kit-card-body">
        <span className="cs-lab-tag">{lab.tag}</span>
        <b className="cs-kit-card-title">{tx(lab.title, locale)}</b>
        <span className="cs-kit-card-text">{tx(lab.text, locale)}</span>
      </span>
    </button>
  );
}
