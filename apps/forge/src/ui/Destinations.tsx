import { editor, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import { isStarter, openStarter } from "../state/starter";
import { listProjects, loadStored } from "../state/storage";
import { openPath } from "../campaign/navigation";
import { PATH_ID } from "../campaign/path";
import { I } from "./icons";
import { machineText } from "./machineText";
import { WORKSHOP_ID } from "./Objectives";
import "./destinations.css";

const labels = {
  en: ["Learn", "Teach"],
  pt: ["Aprender", "Ensinar"],
  fr: ["Apprendre", "Enseigner"],
  hi: ["सीखें", "सिखाएँ"],
  "zh-CN": ["学习", "教学"],
  "zh-TW": ["學習", "教學"],
} as const;

function build() {
  const { project } = editor.get();
  const board = project.circuits[project.main];
  if (
    !project.levelId &&
    !project.workshop &&
    (isStarter(project) || board?.parts.length || board?.notes.length)
  ) {
    editor.set({ screen: "editor", machineMode: undefined, placing: null });
    return;
  }
  for (const meta of listProjects()) {
    if (meta.levelId || meta.id === PATH_ID || meta.id === WORKSHOP_ID) continue;
    const recent = loadStored(meta.id);
    if (recent && !recent.workshop && (meta.parts || recent.circuits[recent.main]?.notes.length))
      return loadProject(recent);
  }
  openStarter();
}

export type Section = "play" | "learn" | "build" | "teach";
export function Destinations({
  current,
  switchMode,
}: {
  current?: Section;
  switchMode?: (mode: "play" | undefined) => void;
}) {
  const locale = useStore(editor, (s) => s.locale);
  const [learn, teach] = labels[locale];
  const t = machineText(locale);
  const items = [
    [
      "play",
      t.play,
      I.play,
      () =>
        switchMode
          ? switchMode("play")
          : editor.set({
              screen: "machine",
              machineMode: "play",
              cartridge: undefined,
              placing: null,
            }),
    ],
    ["learn", learn, I.book, () => openPath()],
    ["build", t.build, I.schematic, build],
    [
      "teach",
      teach,
      I.teach,
      () => editor.set({ screen: "teach", machineMode: undefined, placing: null }),
    ],
  ] as const;
  return (
    <nav data-destinations="" aria-label="Bitloom">
      {items.map(([key, label, Icon, action]) => (
        <button
          type="button"
          key={key}
          data-destination={key}
          onClick={action}
          aria-current={current === key ? "page" : undefined}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}
