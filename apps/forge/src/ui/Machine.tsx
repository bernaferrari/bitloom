import { lazy, Suspense } from "react";
import { buildCopy } from "./buildCopy";
import {
  readRoute,
  rememberRoute,
  type BuildRoute,
} from "../game/buildProjects";
import { LightPreview, lightTip } from "./LightPreview";
import { CaseStrip } from "./CaseStrip";
import { Characters, useRunner } from "./Runner";
import { fromDrawingCode } from "../game/bitArtMaker";
import { GameShelf } from "./GameShelf";
import { SavesMenu } from "./Saves";
import { SignalCrewButton } from "./SignalCrew";
import { LogicLoops } from "./LogicLoops";
import { loopCopy } from "./loopCopy";
import { checks, readLoops } from "../game/logicLoops";
import { Destination, SceneLayers, previewLabel } from "./Finale";
import { ConsoleMap } from "./ConsoleMap";
import { ArtStudio, useBitArt } from "./BitArt";
import { plates } from "../game/bitArt";
import { missionSamples } from "../game/missionSamples";
import { ShaderScreen, pixelTip } from "./ShaderScreen";
import { readCpuWins } from "../state/cpuWins";
import { ChipPath } from "./game/ChipPath";
import { VaultScreen, vaultCopy } from "./Vault";
import { WinningRoute } from "./WinningRoute";
import { DailyRun } from "./DailyRun";
import { RunCoach } from "./RunCoach";
import { routeTargets, type Run } from "../game/pixelRun";
import { ArcadeProgram, movesCopy, type Replay } from "./ArcadeProgram";
import { DrawLogic } from "./DrawLogic";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { tx } from "../i18n";
import { useConsolePad } from "./useConsolePad";
import { editor, engine, loadProject } from "../state/editor";
import { useStore, uid } from "../state/store";
import { openWithoutSaving, getProgress } from "../state/storage";
import { Destinations } from "./Destinations";
import { useT } from "./useT";
import { openForgeFile } from "./share/ShareNotice";
import {
  machineTitle,
  enterMachineRepair,
  readConsole,
  updateConsole,
} from "../state/consoleSession";
import { repairProject } from "../game/repairAdder";
import { machineChapters } from "../game/machineCampaign";
import { levelById } from "../game/levels";
import {
  captureFrames,
  consoleHardware,
  installedBoard,
  type Frame,
} from "../game/consoleHardware";
import { packCartridge, unpackCartridge } from "../game/cartridge";
import { readProgramStars } from "../cpu8/progress";
import { PUZZLES } from "../cpu8/puzzles";
import { TRIALS } from "../cpu8/trials";
import { programUi } from "../cpu8/programCopy";
import { Handheld } from "./Handheld";
import { PixelRun } from "./PixelRun";
import { CartridgeEditor } from "./CartridgeEditor";
import { machineText } from "./machineText";
import { repairCopy } from "./repairCopy";
import { startLevel } from "./LevelPanel";
import { I } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { ThemeMenu } from "./ThemePicker";
import { sfx } from "./sound";
import "./machine.css";
import "./consoleLayout.css";

const keys: Record<string, string> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  z: "a",
  x: "b",
  a: "a",
  b: "b",
};
function signals(values: Frame["got"]) {
  return Object.entries(values)
    .map(([name, v]) => name + "=" + v)
    .join("  ");
}
const pad = (v: number) => String(v).padStart(2, "0");
function Lcd({
  frame,
  title,
  index,
  total,
}: {
  frame: Frame;
  title: string;
  index: number;
  total: number;
}) {
  return (
    <div data-lcd="" role="status">
      <small>{title}</small>
      <span>{signals(frame.inputs)}</span>
      <strong>{frame.instruction || signals(frame.got)}</strong>
      <small>
        {frame.instruction && signals(frame.got) + " · "}
        {index + 1} / {total} {frame.pass ? "✓" : "×"}
      </small>
    </div>
  );
}
const focusCopy = {
  en: ["More games", "Load a board code", "Perfect routes"],
  pt: ["Mais jogos", "Carregar código de fase", "Rotas perfeitas"],
  fr: ["Autres jeux", "Charger un code de niveau", "Trajets parfaits"],
  hi: ["और खेल", "बोर्ड कोड डालें", "सबसे छोटे रास्ते"],
  "zh-CN": ["更多游戏", "载入关卡码", "完美路线"],
  "zh-TW": ["更多遊戲", "載入關卡代碼", "完美路線"],
} as const;

const GuidedBuild = lazy(() =>
  import("./GuidedBuild").then((module) => ({ default: module.GuidedBuild })),
);
export default function Machine() {
  // The browser can also change cartridges via Back or a shared link.
  // Never replay the previous board's positions or records on a new map.
  const code = useStore(editor, (s) => s.cartridge);
  return <ConsoleSession key={code ?? "console"} />;
}
function ConsoleSession() {
  const locale = useStore(editor, (s) => s.locale);
  const mode = useStore(editor, (s) => s.machineMode);
  const machine = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    machine.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [mode]);
  const cartridge = useStore(editor, (s) => s.cartridge);
  const custom = useMemo(() => unpackCartridge(cartridge), [cartridge]);
  const t = machineText(locale);
  const translate = useT();
  const codeGame = {
    en: "Program Pixel Run",
    pt: "Programar Pixel Run",
    fr: "Programmer Pixel Run",
    hi: "Pixel Run को प्रोग्राम करो",
    "zh-CN": "编程控制 Pixel Run",
    "zh-TW": "用程式控制 Pixel Run",
  };
  const share = repairCopy(locale);
  const catalog = useMemo(() => machineChapters(locale), [locale]);
  const ids = catalog.flatMap((c) => c.levels);
  const [progress] = useState(getProgress);
  const [save, setSave] = useState(readConsole);
  const [stars] = useState(readProgramStars);
  const solved = ids.filter((id) => progress[id]);
  const available = solved.filter((id) => installedBoard(progress, id));
  const hardware = useMemo(
    () => consoleHardware(progress, save.fixed, locale),
    [progress, save.fixed, locale],
  );
  const fixed = save.fixed || hardware.customSum;
  const current = (!fixed ? "repair" : ids.find((id) => !progress[id])) ?? "";
  const [selected, setSelected] = useState(() =>
    save.last && ids.includes(save.last) && !progress[save.last]
      ? save.last
      : current || "wire",
  );
  const [input, setInput] = useState({ key: "", seq: 0 });
  const [held, setHeld] = useState("");
  const [portable, setPortable] = useState("");
  const [cpuWins, setCpuWins] = useState(readCpuWins);
  const [manual, setManual] = useState<{ run: Run; scores: number[] }>();
  const [moves, setMoves] = useState<{
    board: number;
    source: string;
    commands: number[];
  }>();
  const [recordedDraft, setRecordedDraft] = useState<string>();
  const [recording, setRecording] = useState<string>();
  const [replay, setReplay] = useState<Replay | undefined>(() =>
    mode === "code" ? { board: 0, keys: [] } : undefined,
  );
  useEffect(() => {
    if (mode === "code") setReplay({ board: 0, keys: [] });
  }, [mode]);
  const [draft, setDraft] = useState(false);
  const [copied, setCopied] = useState("");
  const [tested, setTested] = useState(() =>
    available.includes(save.last) ? save.last : (available.at(-1) ?? ""),
  );
  const [sampleIndex, setSampleIndex] = useState(0);
  const [layers, setLayers] = useState(7);
  const [pixel, setPixel] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [records, setRecords] = useState([3]);
  const [cursor, setCursor] = useState(0);
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState(() => (mode ? undefined : readRoute()));
  function changeRoute(plan?: BuildRoute) {
    rememberRoute(plan);
    setRoute(plan);
    setOpen(false);
    machine.current?.scrollTo({ top: 0, behavior: "instant" });
  }
  const campaign = ["repair", ...ids];
  const nextBuild = hardware.invert
    ? ids.find((id) => !progress[id] && id !== "wire")
    : "not";
  const chapter = catalog.find((c) => c.levels.includes(selected));
  const level = levelById(selected);
  const row = hardware.calculator[records[cursor]!]!;
  const test = mode === "test";
  const play = mode === "play" || mode === "code";
  const light = !play && !test && (selected === "wire" || selected === "not");
  const [switchBit, setSwitchBit] = useState(1);
  const painting = mode === "art";
  const loops = mode === "loops";
  const loopCount = useMemo(() => readLoops().wins.length, [mode]);
  const art = useBitArt(progress, locale);
  const { runner, select: selectRunner } = useRunner();
  const pictures = useMemo(
    () => [
      ...art.shelf.recent.flatMap((item) =>
        item.won ? [fromDrawingCode(item.code)!.pixels.join("")] : [],
      ),
      ...plates.flatMap((plate, i) =>
        art.wins[i] ? [plate.target.join("")] : [],
      ),
    ],
    [art.shelf, art.wins],
  );
  const powered = hardware.power(save.powered);
  const clear = powered && manual?.run.bolts.length === 0;
  const frames = useMemo(
    () =>
      test && tested
        ? captureFrames(installedBoard(progress, tested), tested)
        : hardware.calculator,
    [test, tested, progress, hardware],
  );
  const frame = frames[frameIndex];
  const preview = test ? levelById(tested) : level;
  const shader = preview?.picture || preview?.frame ? preview : undefined;
  const samples = useMemo(
    () =>
      level && !["wire", "not", "half"].includes(level.id)
        ? missionSamples(level)
        : [],
    [level],
  );
  const sample = samples[sampleIndex];
  const complete = solved.length + Number(fixed);
  const boardName = (id: string) =>
    id ? tx(levelById(id)!.title, locale) : t.demo;
  const installed = selected === "repair" ? fixed : !!progress[selected];
  useEffect(() => setRecordedDraft(undefined), [moves]);
  function start(id: string) {
    if (id === "repair") {
      enterMachineRepair();
      return;
    }
    const board = levelById(id);
    if (board) {
      startLevel(board, true);
    }
  }
  function choose(id: string) {
    setLayers(7);
    setSampleIndex(0);
    setPixel(0);
    setSelected(id);
    setOpen(false);
    sfx("pick");
  }
  function switchMode(
    to: "loops" | "art" | "play" | "test" | undefined,
    code?: string,
  ) {
    if (route) changeRoute();
    setReplay(undefined);
    setRecording(undefined);
    if (code !== cartridge) {
      setManual(undefined);
      setMoves(undefined);
    }
    setDraft(false);
    setCopied("");
    setOpen(false);
    setFrameIndex(0);
    setPortable("");
    editor.set({ machineMode: to, cartridge: code });
    sfx("click");
  }
  function press(key: string) {
    if ((!powered && !painting) || replay) return;
    setHeld(key);
    sfx("click");
    const direction = key === "left" || key === "up" || key === "b" ? -1 : 1;
    if (painting) {
      art.key(key);
      return;
    }
    if (play) {
      setInput((i) => ({ key, seq: i.seq + 1 }));
      return;
    }
    if (test) {
      setFrameIndex((n) =>
        Math.max(0, Math.min(frames.length - 1, n + direction)),
      );
      return;
    }
    if (key === "a" || key === "b") {
      if (light) {
        if (key === "a") setSwitchBit((bit) => 1 - bit);
        return;
      }
      if (shader) {
        setPixel((i) =>
          key === "a" ? i - (i % 16) + ((i + 1) % 16) : (i + 16) % 256,
        );
        return;
      }
      if (sample) {
        setSampleIndex(
          (i) => (i + direction + samples.length) % samples.length,
        );
        return;
      }
      const next = [
        ...records.slice(0, cursor + 1),
        records[cursor]! ^ (key === "a" ? 2 : 1),
      ].slice(-64);
      setRecords(next);
      setCursor(next.length - 1);
    } else
      choose(
        campaign[
          (campaign.indexOf(selected) + direction + campaign.length) %
            campaign.length
        ]!,
      );
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        document.querySelector("dialog[open],[role=dialog][aria-modal=true]") ||
        loops ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat ||
        e.defaultPrevented
      )
        return;
      if (
        e.target instanceof Element &&
        e.target.closest(
          "input,select,textarea,[data-cartridge-editor],[contenteditable=true]",
        )
      )
        return;
      if (e.key === "Escape") {
        if (route) return changeRoute();
        if (mode === "code") return switchMode("play");
        setReplay(undefined);
        setOpen(false);
        setDraft(false);
        return;
      }
      const key = Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
      if (key && !draft && !open && !route) {
        e.preventDefault();
        press(key);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  });
  useEffect(() => {
    if (!held) return;
    const timer = setTimeout(() => setHeld(""), 150);
    return () => clearTimeout(timer);
  }, [held, input]);
  useConsolePad(
    press,
    !loops && (painting || powered) && !draft && !open && !replay && !route,
  );
  function inspect() {
    const level = levelById(tested);
    if (level && !level.fn) {
      start(tested);
      return;
    }
    const source = tested
      ? installedBoard(progress, tested)
      : repairProject(fixed ? "xor" : "or", locale);
    if (!source || !frame) return;
    const board = structuredClone(source);
    board.id = uid("p_");
    board.name = boardName(tested);
    const main = board.circuits[board.main]!;
    for (const part of main.parts) delete part.locked;
    loadProject(openWithoutSaving(board));
    for (const part of main.parts) {
      if (part.kind !== "switch" && part.kind !== "number") continue;
      const value = frame.inputs[part.label ?? ""];
      if (typeof value === "number") engine.setInput(part.id, value);
    }
    const output = main.parts.find(
      (p) => p.kind === "led" || p.kind === "probe",
    );
    if (output) editor.set({ selection: [output.id] });
  }
  function power() {
    sfx(powered ? "off" : "on");
    setSave(updateConsole({ powered: !powered }));
  }
  function win(n: number) {
    sfx("success");
    if (!save.wins.includes(n))
      setSave(updateConsole({ wins: [...save.wins, n] }));
  }
  async function copy() {
    const url =
      location.protocol === "file:" ? (cartridge ?? "") : location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(share.copied);
    } catch {
      setCopied(url);
    }
  }
  const destination =
    powered &&
    !test &&
    !play &&
    selected === current &&
    selected !== "render" &&
    !progress.render ? (
      <Destination locale={locale} open={() => choose("render")} />
    ) : null;
  const shelf = (
    <GameShelf
      locale={locale}
      cpu={installedBoard(progress, "minibeta")}
      run={save.wins.length}
      art={art.count}
      artTotal={plates.length}
      loops={loopCount}
      loopTotal={checks.length}
      select={switchMode}
    />
  );
  const more = {
    en: "More options",
    pt: "Mais opções",
    fr: "Autres options",
    hi: "और विकल्प",
    "zh-CN": "更多选项",
    "zh-TW": "更多選項",
  };
  const programButton = (
    <button
      type="button"
      data-code-game=""
      onClick={() => {
        setRecording(undefined);
        setReplay({ board: manual?.run.board ?? 0, keys: [] });
      }}
    >
      <I.code />
      {codeGame[locale]}
      {!custom && !!cpuWins && <span>CPU {cpuWins}/8</span>}
    </button>
  );
  const mastered =
    play && manual && !custom && manual.scores.every(Boolean)
      ? manual.scores.filter((score, i) => score === routeTargets()[i]).length
      : undefined;
  const programCount = PUZZLES.filter((p) => stars[p.id]).length;
  return (
    <main ref={machine} data-machine="">
      <header>
        <button
          type="button"
          data-logo=""
          onClick={() => editor.set({ screen: "home", machineMode: undefined })}
          aria-label={t.home}
        >
          <img src="./icon.svg" width="30" height="30" alt="" />
          Logigood
        </button>
        <Destinations current={play || painting || loops ? "play" : "learn"} switchMode={switchMode} />
        <div data-tools="">
          <button type="button" data-bench="" aria-label={t.test} title={t.test} aria-pressed={test}
            onClick={() => switchMode(test ? undefined : "test")}>
            <I.waves /><span>{t.test}</span>
          </button>
          <button type="button" data-open-circuit="" aria-label={translate("home.import")} title={translate("home.import")} onClick={openForgeFile}>
            <I.upload /><span>{translate("home.import")}</span>
          </button>
          <SavesMenu consoleMode />
          <LocalePicker compact />
          <ThemeMenu />
        </div>
      </header>
      {route && !mode ? (
        <Suspense fallback={<div aria-busy="true" />}>
          <GuidedBuild
            route={route}
            locale={locale}
            progress={progress}
            change={changeRoute}
            build={start}
            program={() =>
              editor.set({
                screen: "programs",
                programId: undefined,
                machineMode: "programs",
              })
            }
          />
        </Suspense>
      ) : loops ? (
        <LogicLoops
          cpu={installedBoard(progress, "minibeta")}
          hardware={art.hardware}
          locale={locale}
          back={() => switchMode("play")}
        />
      ) : painting ? (
        <ArtStudio
          art={art}
          back={() => switchMode("play")}
          build={start}
          playAs={(pixels) => {
            selectRunner(pixels);
            if (!powered) power();
            if (clear) setManual(undefined);
            switchMode("play");
          }}
        />
      ) : (
        <div
          data-desk=""
          data-console-view={
            open ? "map" : play ? "play" : test ? "test" : "build"
          }
        >
          {open ? (
            <ConsoleMap
              locale={locale}
              guided={() => changeRoute("cpu")}
              catalog={catalog}
              solved={solved}
              fixed={fixed}
              selected={selected}
              current={current}
              choose={choose}
              close={() => setOpen(false)}
            />
          ) : (
            <>
              <div data-console-layout="">
              <section data-unit="">
                <div data-stage-label="">
                  <b>{play ? "Pixel Run" : machineTitle[locale]}</b>
                  {light && fixed && (
                    <span data-equation="" title={t.repaired}>
                      1+1=
                      {2 * Number(hardware.calculator[3]!.got.C) +
                        Number(hardware.calculator[3]!.got.S)}
                    </span>
                  )}
                  {!play && (
                    <>
                      <span>
                        {complete} / {campaign.length}
                      </span>
                      <progress
                        aria-label={t.solved}
                        max={campaign.length}
                        value={complete}
                      />
                    </>
                  )}
                </div>
                <Handheld
                  powered={powered}
                  onPower={power}
                  onKey={press}
                  activeKey={held}
                  disableB={light}
                  powerLabel={t.power}
                >
                  {!powered ? (
                    <div data-lcd="">
                      <span>◯</span>
                      <small>{t.off}</small>
                    </div>
                  ) : play ? (
                    <PixelRun
                      runner={runner}
                      replay={replay}
                      input={input}
                      locale={locale}
                      invert={hardware.invert}
                      customBoard={custom}
                      onWin={win}
                      onRecord={setMoves}
                      onManual={setManual}
                      resume={manual?.run}
                    />
                  ) : light ? (
                    <LightPreview
                      locale={locale}
                      input={switchBit}
                      invert={selected === "not"}
                    />
                  ) : shader && (!test || frame) ? (
                    <ShaderScreen
                      level={shader}
                      frames={test ? frames : undefined}
                      index={test ? frameIndex : pixel}
                      layers={layers}
                      inspect={test ? undefined : setPixel}
                      label={
                        test
                          ? t.yourChip
                          : layers !== 7 && shader.id === "render"
                            ? previewLabel(locale)
                            : share.expected
                      }
                    />
                  ) : !test && sample ? (
                    <div data-lcd="" data-sample="" role="status">
                      <small>
                        {level?.cpu ? "Mini-Beta" : share.expected} ·{" "}
                        {sampleIndex + 1}/{samples.length}
                      </small>
                      <span>{sample.input}</span>
                      <strong data-long={sample.output.length > 12}>
                        {sample.output}
                      </strong>
                    </div>
                  ) : test && frame && tested === "and3" ? (
                    <VaultScreen
                      frames={frames}
                      index={frameIndex}
                      locale={locale}
                      choose={setFrameIndex}
                    />
                  ) : test && frame ? (
                    <Lcd
                      frame={frame}
                      title={boardName(tested)}
                      index={frameIndex}
                      total={frames.length}
                    />
                  ) : (
                    <div data-lcd="" data-fault={!row.pass} role="status">
                      <small>
                        {t.demo} ·{" "}
                        {hardware.customSum
                          ? t.yourChip
                          : fixed
                            ? t.installed
                            : t.calibration}
                      </small>
                      <div data-equation="">
                        {row.inputs.A}+{row.inputs.B}=
                        <b>{2 * Number(row.got.C) + Number(row.got.S)}</b>
                      </div>
                      <span>
                        {row.pass
                          ? "✓ " + share.correct
                          : "× " +
                            share.expected +
                            " " +
                            (Number(row.inputs.A) + Number(row.inputs.B))}
                      </span>
                    </div>
                  )}
                </Handheld>
                <p data-tipline="">
                  {!powered ? (
                    t.powerHint
                  ) : play && replay ? (
                    "Mini-Beta · OUT"
                  ) : play ? (
                    <span data-keyboard-tip="">{t.hintKeys}</span>
                  ) : test ? (
                    tested === "and3" ? (
                      vaultCopy[locale][2]
                    ) : (
                      t.testHelp
                    )
                  ) : light ? (
                    lightTip[locale]
                  ) : shader ? (
                    pixelTip[locale]
                  ) : sample ? (
                    "B · " + t.previous + "     /     A · " + t.next
                  ) : (
                    t.hint
                  )}
                </p>

                {!play &&
                  !test &&
                  powered &&
                  (selected === "render" ? (
                    <SceneLayers
                      locale={locale}
                      mask={layers}
                      change={setLayers}
                    />
                  ) : null)}
                {play && replay && nextBuild && !custom && (
                  <button
                    type="button"
                    data-replay-build=""
                    onClick={() => start(nextBuild)}
                  >
                    <I.chip />
                    {t.build} · {boardName(nextBuild)}
                    <I.arrowRight />
                  </button>
                )}
                {play && powered && !draft && !replay && manual && (
                  <RunCoach
                    run={manual.run}
                    scores={manual.scores}
                    custom={custom}
                    locale={locale}
                    choose={(board) => {
                      setInput((i) => ({ key: "", seq: i.seq + 1, board }));
                      sfx("pick");
                    }}
                  />
                )}
                {play && powered && !draft && !replay && (
                  <Characters
                    locale={locale}
                    current={runner}
                    pictures={pictures}
                    choose={selectRunner}
                    draw={() => {
                      switchMode("art");
                      art.setMaking("character");
                    }}
                  />
                )}
                {!play &&
                  !test &&
                  !light &&
                  !shader &&
                  !sample &&
                  records.length > 1 && (
                    <CaseStrip
                      frames={records.map((n) => hardware.calculator[n]!)}
                      index={cursor}
                      select={setCursor}
                      enabled={powered}
                      locale={locale}
                      history
                    />
                  )}
              </section>
              <section data-missions="">
                {play ? (
                  <>
                    <div data-row="">
                      <small>
                        {replay
                          ? "Mini-Beta · OUT"
                          : mastered !== undefined
                            ? "★ " +
                              focusCopy[locale][2] +
                              " · " +
                              mastered +
                              "/8"
                            : t.playWin + " · " + save.wins.length + "/8"}
                      </small>
                      <button
                        type="button"
                        onClick={() =>
                          mode === "code"
                            ? switchMode("play")
                            : replay
                              ? setReplay(undefined)
                              : setDraft(!draft)
                        }
                      >
                        {draft || replay ? t.close : t.author}
                        <I.edit />
                      </button>
                    </div>
                    <h1>Pixel Run</h1>
                    {replay ? (
                      <ArcadeProgram
                        key={cartridge}
                        cartridge={cartridge}
                        powered={powered}
                        cpu={installedBoard(progress, "minibeta")}
                        locale={locale}
                        custom={!!custom}
                        onReplay={setReplay}
                        onCpuWin={() => setCpuWins(readCpuWins())}
                        initialBoard={replay.board}
                        recording={recording}
                        onEditRecording={setRecordedDraft}
                      />
                    ) : draft ? (
                      <CartridgeEditor
                        initial={custom}
                        locale={locale}
                        onPlay={(board) =>
                          switchMode("play", packCartridge(board))
                        }
                      />
                    ) : (
                      <>
                        {clear && moves ? (
                          <WinningRoute
                            key={moves.source}
                            locale={locale}
                            commands={moves.commands}
                          />
                        ) : (
                          <p data-play-guide="">{t.playHelp}</p>
                        )}
                        {(!clear || custom) && (
                          <DailyRun
                            locale={locale}
                            code={cartridge}
                            moves={custom ? manual?.scores[0] : undefined}
                            open={(code) => switchMode("play", code)}
                          />
                        )}
                        {moves && powered && (
                          <button
                            type="button"
                            data-go=""
                            data-record=""
                            onClick={() => {
                              setRecording(recordedDraft ?? moves.source);
                              setReplay({ board: moves.board, keys: [] });
                            }}
                          >
                            <I.code /> {movesCopy[locale][0]}
                          </button>
                        )}
                        {(!moves || !powered || custom) && programButton}
                        {custom && (
                          <>
                            <button data-go="" type="button" onClick={copy}>
                              <I.share />
                              {copied === share.copied ? copied : share.share}
                            </button>
                            {copied && copied !== share.copied && (
                              <input
                                readOnly
                                aria-label={share.copy}
                                value={copied}
                                onFocus={(e) => e.target.select()}
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => switchMode("play")}
                            >
                              Pixel Run · 1–8
                              <I.reset />
                            </button>
                          </>
                        )}
                        {(!custom || location.protocol === "file:") && (
                          <details data-more-games="">
                            <summary>
                              {custom
                                ? focusCopy[locale][1]
                                : moves
                                  ? more[locale]
                                  : focusCopy[locale][0]}
                              <I.chevronDown />
                            </summary>
                            {moves && powered && !custom && programButton}
                            {!custom && (
                              <button
                                type="button"
                                data-art-link=""
                                onClick={() => switchMode("art")}
                              >
                                <I.layers />
                                <span>
                                  Bit Art · {art.count}/{plates.length}
                                  <small>{art.copy[12]}</small>
                                </span>
                                <I.chevron />
                              </button>
                            )}
                            {!custom && (
                              <div data-arcade-links="">
                                <button
                                  type="button"
                                  data-loops-link=""
                                  onClick={() => switchMode("loops")}
                                >
                                  <I.waves />
                                  <span>
                                    Logic Loops · {loopCount}/{checks.length}
                                    <small>{loopCopy(locale)[18]}</small>
                                  </span>
                                  <I.chevron />
                                </button>
                                <SignalCrewButton
                                  locale={locale}
                                  cpu={installedBoard(progress, "minibeta")}
                                />
                              </div>
                            )}
                            {location.protocol === "file:" && (
                              <div data-import="">
                                <label>
                                  {focusCopy[locale][1]}
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={portable}
                                    onChange={(e) =>
                                      setPortable(e.target.value.trim())
                                    }
                                    maxLength={45}
                                  />
                                </label>
                                <button
                                  type="button"
                                  disabled={!unpackCartridge(portable)}
                                  onClick={() => switchMode("play", portable)}
                                >
                                  {t.play}
                                </button>
                              </div>
                            )}
                          </details>
                        )}
                        {(hardware.invert ||
                          (manual && manual.run.board >= 3) ||
                          clear) && (
                          <div data-installed="">
                            <I.chip />
                            <p>{hardware.invert ? t.yourNot : t.stock}</p>
                          </div>
                        )}
                        {nextBuild &&
                          (clear ||
                            hardware.invert ||
                            (manual && manual.run.board >= 3)) && (
                            <button
                              type="button"
                              onClick={() => start(nextBuild)}
                            >
                              {t.build} · {boardName(nextBuild)}
                              <I.arrowRight />
                            </button>
                          )}
                      </>
                    )}
                  </>
                ) : test ? (
                  <>
                    <small>
                      {t.library} · {available.length}
                    </small>
                    <h1>{t.test}</h1>
                    <select
                      aria-label={t.chooseBoard}
                      value={tested}
                      onChange={(e) => {
                        setTested(e.target.value);
                        setFrameIndex(0);
                      }}
                    >
                      <option value="">{t.demo}</option>
                      {available.map((id) => (
                        <option key={id} value={id}>
                          {boardName(id)}
                        </option>
                      ))}
                    </select>
                    {frame ? (
                      <>
                        <div data-result="">
                          <small>{t.inputs}</small>
                          <code>{signals(frame.inputs)}</code>
                          <small>{t.outputs}</small>
                          <code>{signals(frame.got)}</code>
                          <small>{share.expected}</small>
                          <code>{signals(frame.expected)}</code>
                        </div>
                        <div data-row="">
                          <b>
                            {levelById(tested)?.steps || frame.instruction
                              ? t.sequence
                              : t.tests}
                          </b>
                          <span>
                            {frameIndex + 1} / {frames.length}
                          </span>
                        </div>
                        <CaseStrip
                          frames={frames}
                          index={frameIndex}
                          select={setFrameIndex}
                          enabled={powered}
                          locale={locale}
                        />
                      </>
                    ) : (
                      <p>{t.empty}</p>
                    )}
                    <button type="button" data-go="" onClick={inspect}>
                      {t.inspect}
                      <I.arrowRight />
                    </button>
                    <DrawLogic locale={locale} />
                  </>
                ) : (
                  <>
                    <div data-row="">
                      <small>
                        {chapter
                          ? t.chapter +
                            " " +
                            pad(catalog.indexOf(chapter) + 1) +
                            " · " +
                            chapter.title
                          : t.first}
                      </small>
                    </div>
                    <h1>{level ? tx(level.title, locale) : t.intro}</h1>
                    <p>
                      {level
                        ? level.id === "wire"
                          ? t.firstPower
                          : level.id === "render" && chapter
                            ? chapter.goal
                            : tx(level.story, locale)
                        : t.introGoal}
                    </p>
                    <div data-lesson-actions="">
                    <button
                      type="button"
                      data-go=""
                      onClick={() => (powered ? start(selected) : power())}
                    >
                      {!powered
                        ? t.power
                        : installed
                          ? t.try
                          : level
                            ? t.enter
                            : t.start}
                      <I.arrowRight size={19} />
                    </button>
                      <button
                        type="button"
                        data-open-chapters=""
                        onClick={() => setOpen(true)}
                      >
                        {t.all}
                        <I.book />
                      </button>
                    </div>
                    {level && !installed && (
                      <ChipPath
                        level={level}
                        locale={locale}
                        ready={(id) => !!installedBoard(progress, id)}
                        build={(part) => startLevel(part, true, [level.id])}
                      />
                    )}
                    {current !== selected && current && (
                      <button type="button" onClick={() => choose(current)}>
                        {t.mission}
                        <I.arrowRight />
                      </button>
                    )}
                    {!current && <p>{t.finish}</p>}
                  </>
                )}
              </section>
              </div>
              {!play && !test && (
                <div data-learn-more="">
                  <h2>{t.play}</h2>
                  {shelf}
                  <h2>{t.build}</h2>
                  <div data-links="">
                          {destination}
                          <button
                            type="button"
                            data-guided-entry=""
                            onClick={() => changeRoute(readRoute() ?? "sum")}
                          >
                            <I.layers />
                            {buildCopy(locale)[0]}
                            <span>4-bit · CPU</span>
                            <I.chevron />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              editor.set({
                                screen: "programs",
                                programId: undefined,
                                machineMode: "programs",
                              })
                            }
                          >
                            <I.terminal />
                            {t.program}
                            <span>
                              {programCount}/{PUZZLES.length}
                            </span>
                            <I.chevron />
                          </button>
                          {programCount === PUZZLES.length && (
                            <button
                              type="button"
                              data-speed-link=""
                              onClick={() =>
                                editor.set({
                                  screen: "programs",
                                  programId: (
                                    TRIALS.find((p) => !stars[p.id]) ??
                                    TRIALS[0]!
                                  ).id,
                                  machineMode: "programs",
                                })
                              }
                            >
                              <I.play />
                              {programUi(locale, "sprints")}
                              <span>
                                {TRIALS.filter((p) => stars[p.id]).length}/
                                {TRIALS.length}
                              </span>
                              <I.chevron />
                            </button>
                          )}
                        </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </main>
  );
}
