import {arrangeCircuit} from "../model/arrange";
import {PackageDesigner} from "./PackageDesigner";
import {WideInput,FieldEditor} from "./BusTools";
import { mipsCode } from "../game/mipsCodes";
import { WireCleanup } from "./WireCleanup";
import { canOpenGateCircuit, wrappedGate } from "../model/gateCircuit";
import { openGateCircuit, restoreGateSymbol } from "../state/gateCircuit";
import { relayGateSupported, relayTeaching } from "../render/relayTeaching";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CATEGORY_ORDER,
  LIBRARY,
  chipBoundary,
  partName,
  propsOf,
  type PropSpec,
} from "../model/library";
import { partBounds } from "../model/geometry";
import { observedPinValue } from "../render/signalPresentation";
import type { Part } from "../model/types";
import {
  CHIP_COLORS,
  requestFit,
  activeCircuit,
  changeKind,
  commit,
  deleteChipDefinition,
  deleteSelection,
  editor,
  engine,
  enterChip,
  exitChip,
  rotateSelection,
  pruneDanglingWires,
  setLabel,
  setProp,
  toast,
  updateChipMeta,
} from "../state/editor";
import { useStore } from "../state/store";
import { levelById } from "../game/levels";
import { I } from "./icons";
import { PartPreview, useAvailable } from "./PartPreview";
import { usePartText, useT } from "./useT";
import { openChipDialog } from "./Overlays";
import { ChipMark } from "./ChipLibrary";
import { ChipLoopPanel } from "./ChipLoopPanel";
import { makeChipNow } from "../state/chipLoop";
import { LiveTable } from "./LiveTable";
import { OutputTrace } from "./OutputTrace";
import { SignalInspector, requestSignalInspectorFocus } from "./SignalInspector";
import { PixelInspector } from "./PixelInspector";
import { PicturePanel } from "./PicturePanel";
import { signalInspectorText, signalRuleKey } from "./signalInspectorCopy";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import { WireCrossingDetails } from "./WireCrossingDetails";
import { connectionText } from "./connectionCopy";
import { WireConnections } from "./WireConnections";
import { WireTagFields } from "./WireTagFields";
import { NandPackagePanel } from "./NandPackagePanel";
import { MemoryInspector } from "./MemoryInspector";
import { SignalWatchControls, SignalWatchPanel } from "./SignalWatches";
import { WordInspector } from "./WordInspector";
import { InputValueEditor } from "./InputValueEditor";
import { BitWidthSetting, IntegerSetting } from "./IntegerSetting";
import { inspectorText, settingLabel } from "./inspectorCopy";
import { partCatalogCopy } from "./partCatalogCopy";
import { inputValueCopy } from "./inputValueCopy";

const LED_COLORS = [
  "#34f5a0",
  "#ff5a5f",
  "#ffb547",
  "#60a5fa",
  "#a78bfa",
  "#f472b6",
  "#e7f56a",
  "#ffffff",
];

export function Inspector() {
  const selection = useStore(editor, (s) => s.selection);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const circuit = project.circuits[active]!;
  const parts = circuit.parts.filter((p) => selection.includes(p.id));
  const wire =
    selection.length === 1 ? circuit.wires.find((w) => w.id === selection[0]) : undefined;

  return (
    <aside className="right-panel scroll">
      {parts.length === 1 ? (
        <PartInspector part={parts[0]!} key={parts[0]!.id} />
      ) : parts.length > 1 ? (
        <MultiInspector parts={parts} />
      ) : wire ? (
        <WireInspector id={wire.id} />
      ) : (
        <CircuitInspector />
      )}
      <SignalWatchPanel />
    </aside>
  );
}

function useStats() {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  // engine compiles synchronously on every document change
  void project;
  void active;
  return engine.stats();
}

export function CircuitInspector() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const circuit = project.circuits[active]!;
  const stats = useStats();
  const showCritical = useStore(editor, (s) => s.showCritical);
  const level = levelById(project.levelId);
  const isChip = !!circuit.isChip;
  const { inputs, outputs } = chipBoundary(circuit);
  const movePin = (side: "inputs" | "outputs", index: number, direction: number) => {
    const order = { inputs: inputs.map(pin => pin.partId), outputs: outputs.map(pin => pin.partId) };
    const target = index + direction;
    if (target < 0 || target >= order[side].length) return;
    [order[side][index], order[side][target]] = [order[side][target]!, order[side][index]!];
    commit(current => ({ ...current, pinOrder: order }));
  };

  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          {isChip ? (
            <span
              className={`chip-dot forge-layout-width-14px forge-layout-height-14px${circuit.color != null ? " forge-layout-background" : ""}`}
              style={{ "--forge-layout-background": circuit.color } as CSSProperties}
            />
          ) : (
            <I.layers size={18} />
          )}
        </div>
        <div>
          <h3>{isChip ? circuit.name : project.name}</h3>
          <p>{isChip ? partCatalogCopy(locale, "chip") : t("inspector.circuit")}</p>
        </div>
      </div>

      {!level && !project.workshop && circuit.parts.length>1 && <section className="insp-section">
        <button className="btn" onClick={()=>{commit(arrangeCircuit);requestFit()}}>Arrange by signal flow</button>
        <p className="hint">Align logic from left to right and reroute wires. Undo restores the layout.</p>
      </section>}
      <details className="insp-section cs-circuit-stats" open>
        <summary>{workbenchEntryCopy(locale, "stats")}</summary>
        <div className="stats">
          <div className="stat">
            <b>{stats.gates}</b>
            <span>{t("inspector.gates")}</span>
          </div>
          <div className="stat">
            <b>{stats.transistors.toLocaleString()}</b>
            <span>{t("inspector.transistors")}</span>
          </div>
          <button
            className={`stat toggle${showCritical ? " on" : ""}`}
            onClick={() => editor.set({ showCritical: !showCritical })}
            title={t("inspector.showPath")}
          >
            <b>{stats.critical}</b>
            <span>
              {t("inspector.depth")} {showCritical ? "●" : "○"}
            </span>
          </button>
          <div className="stat">
            <b>{circuit.parts.length}</b>
            <span>{t("inspector.parts")}</span>
          </div>
        </div>
        {stats.loops && <span className="hint">↻ {t("inspector.loops")}</span>}
      </details>

      <NandPackagePanel />

      {isChip && (
        <>
          <div className="insp-section">
            <div className="row">
              <span>{t("inspector.name")}</span>
              <TextField
                label={t("inspector.name")}
                value={circuit.name}
                onCommit={(v) => updateChipMeta(circuit.id, { name: v || circuit.name })}
              />
            </div>
            <div className="row">
              <span>Glyph</span>
              <TextField
                label="Glyph"
                value={circuit.glyph ?? ""}
                onCommit={(v) => updateChipMeta(circuit.id, { glyph: v.slice(0, 6) })}
              />
            </div>
            <div className="row">
              <span>{t("inspector.color")}</span>
              <div className="swatches">
                {CHIP_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`${`swatch${circuit.color === c ? " on" : ""}`}${c != null ? " forge-layout-background" : ""}`}
                    aria-label={`${t("inspector.color")} ${c}`}
                    aria-pressed={circuit.color === c}
                    style={{ "--forge-layout-background": c } as CSSProperties}
                    onClick={() => updateChipMeta(circuit.id, { color: c })}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="insp-section">
            <span className="label">{t("inspector.pins")}</span>
            <div className="pinlist">
              {([ ["inputs", inputs], ["outputs", outputs] ] as const).map(([side, pins]) => pins.map((pin, index) => <div key={pin.partId}>
                <span>{side === "inputs" ? "→ " : ""}{pin.label}{side === "outputs" ? " →" : ""}</span>
                <code>{pin.width} bit{pin.width > 1 ? "s" : ""}</code>
                <div className="cs-pin-order"><button type="button" className="icon-btn" disabled={index === 0} aria-label={`${locale === "pt" ? "Mover para cima" : "Move up"}: ${pin.label}`} onClick={() => movePin(side, index, -1)}>↑</button><button type="button" className="icon-btn" disabled={index === pins.length - 1} aria-label={`${locale === "pt" ? "Mover para baixo" : "Move down"}: ${pin.label}`} onClick={() => movePin(side, index, 1)}>↓</button></div>
              </div>))}
            </div>
            <p className="hint">{locale === "pt" ? "A ordem dos pinos altera a aparência de todas as instâncias; as conexões lógicas são preservadas." : "Pin order changes every instance’s appearance; logical connections stay intact."}</p>
            <p className="hint">{t("inspector.chipHint")}</p>
          </div>
          <div className="actions">
            {trail.length > 0 && (
              <button className="btn" onClick={exitChip}>
                <I.arrowLeft size={14} /> {t("top.back", { name: project.name })}
              </button>
            )}
            {!level && (
              <button
                className="btn danger"
                aria-label={t("home.delete")}
                onClick={() => {
                  const id = circuit.id;
                  exitChip();
                  if (!deleteChipDefinition(id)) toast(t("toast.chipInUse"), "warn");
                }}
              >
                <I.trash size={14} />
              </button>
            )}
          </div>
        </>
      )}

      {isChip&&!level&&<section className="insp-section"><PackageDesigner chip={circuit}/></section>}
      {!isChip && !level && (
        <div className="insp-section">
          <button className="btn" onClick={() => openChipDialog("save")}>
            <I.chip size={14} /> {t("inspector.saveAsChip")}
          </button>
          <p className="hint">{t("inspector.chipHint")}</p>
        </div>
      )}
    </div>
  );
}

function PartInspector({ part }: { part: Part }) {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const instanceTrail = useStore(editor, (s) => s.instanceTrail);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const def = LIBRARY[part.kind];
  const chip = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
  const props = propsOf(part);
  const name =
    part.kind === "chip" ? partName(part, project) : pt.name(part.kind, def?.name ?? part.kind);
  const code = part.kind === "const" ? mipsCode(props.mipsField, Number(props.bits), Number(props.value)) : null;
  const blurb = code ? code.source : chip
    ? `${chipBoundary(chip).inputs.length} in · ${chipBoundary(chip).outputs.length} out`
    : def
      ? pt.blurb(part.kind, def.blurb)
      : "";
  const isInput = part.kind === "switch" || part.kind === "number";
  const parentDriven = engine.inputIsDriven(part.id);
  const bits = Number(props.bits ?? 1);
  const hasLiveRule = signalRuleKey(part.kind, Number(props.inputs ?? 1)) !== null;
  const view = useStore(editor, s => s.view);
  const relayCopy = (view === "3d" || view === "iso") && part.props.mechanism === "relay" && !Number(part.props.negate ?? 0) && relayGateSupported(part.kind, bits) ? relayTeaching(part.kind, locale) : null;

  const originalGate = chip && !part.locked ? wrappedGate(part, project) : null;
  const lookInside = !part.locked && (chip ? !!(project.levelId || project.workshop) : canOpenGateCircuit(part));
  const text = (key: Parameters<typeof signalInspectorText>[1]) => signalInspectorText(locale, key);
  const specs = part.locked || part.kind==="fields" ? [] : def?.props ?? [];
  // Width matters for parts that are multi-bit by nature, or already wide; 1-bit logic keeps it tucked away.
  const widthUpFront = (spec: PropSpec) => spec.key !== "bits" || bits > 1 || Number(def?.defaults.bits ?? 1) > 1;
  const isAppearance = (spec: PropSpec) => spec.type === "color" || spec.key === "size";
  const appearanceSpecs = specs.filter(isAppearance);
  const mainSpecs = specs.filter((spec) => widthUpFront(spec) && !isAppearance(spec));
  const laterSpecs = specs.filter((spec) => !widthUpFront(spec));

  return (
    <div className="insp cs-part-inspector">
      <div className="insp-head cs-insp-head">
        <div className="glyph cs-insp-art">
          {chip ? <ChipMark chip={chip} /> : <PartPreview kind={part.kind} className="" properties={part.kind === "const" ? part.props : undefined} />}
        </div>
        <div className="cs-inspector-identity">
          <h3>{part.label || (code ? code.description : name)}</h3>
          {Number(props.negate) ? (part.label && <p>{name}</p>) : <p>{parentDriven ? name : <>{part.label && part.label !== name ? `${name} · ` : ""}{hasLiveRule ? signalInspectorText(locale, signalRuleKey(part.kind, Number(props.inputs ?? 1))!) : blurb}</>}</p>}
        </div>
      </div>

      {part.kind==="fields"&&!part.locked&&<FieldEditor key={JSON.stringify([part.id,part.props])} part={part}/>}
      {isInput && !parentDriven && bits>32 && <WideInput key={part.id} part={part} bits={bits}/>}
      {isInput && !parentDriven && bits<=32 && <InputValueEditor key={`${project.id}:${active}:${instanceTrail.join("/")}:${part.id}`} id={part.id} bits={part.kind === "number" ? bits : 1} />}
      {parentDriven && <ParentInputSource part={part} />}
      {/* Name, version and Repeat come first: they are what you reach for right after making a chip. */}
      <ChipLoopPanel part={part} />
      {chip&&!part.locked&&!project.levelId&&<section className="insp-section"><PackageDesigner chip={chip} instance={part.id}/></section>}
      {!project.levelId && !project.workshop && <WordInspector key={part.id} part={part} />}
      {part.kind!=="led" && part.kind!=="probe" && !project.levelId && !project.workshop && (project.circuits[active]!.parts.length>=12 || part.kind==="screen" || part.kind==="chip" || instanceTrail.length>0) && <OutputTrace output={part}/>}
      {(part.kind === "led" || part.kind === "probe") && <>
        <OutputTrace output={part}/>
        {!project.levelId && !project.workshop && <LiveTable inspecting />}
      </>}
      <section className="insp-section cs-component-settings" aria-label={text("settings")}>
        <div className="row cs-insp-field">
          <span>{text("label")}</span>
          <TextField
            label={t("inspector.label")}
            value={part.label ?? ""}
            onCommit={(v) => setLabel(part.id, v)}
            placeholder={text("noLabel")}
          />
        </div>
        {mainSpecs.map((spec) => (
          <PropField key={spec.key} spec={spec} part={part} value={props[spec.key]} />
        ))}
        {!part.locked && <details className="cs-inspector-more" data-inspector-appearance="">
          <summary>{inspectorText(locale, "appearance")}</summary>
          <div className="cs-inspector-more-body">
            <label className="row cs-insp-field"><span>{inspectorText(locale, "facing")}</span><select className="field" aria-label={inspectorText(locale, "facing")} value={part.rot} onChange={event => {
              const rot = Number(event.target.value) as Part["rot"];
              commit(circuit => ({ ...circuit, parts: circuit.parts.map(component => component.id === part.id && !component.locked ? { ...component, rot } : component) }));
            }}>{(["east", "south", "west", "north"] as const).map((direction, rot) => <option key={direction} value={rot}>{inspectorText(locale, direction)}</option>)}</select></label>
            {appearanceSpecs.map((spec) => <PropField key={spec.key} spec={spec} part={part} value={props[spec.key]} />)}
            <div className="actions cs-insp-actions">
              <button className="btn" onClick={() => rotateSelection(1)}>
                <I.rotate size={15} /> {text("rotate")} <kbd>R</kbd>
              </button>
            </div>
          </div>
        </details>}
        {!part.locked && (
          <div className="actions cs-insp-actions">
            <button className="btn ghost danger" onClick={deleteSelection}>
              <I.trash size={15} /> {text("remove")}
            </button>
          </div>
        )}
      </section>
      <SignalInspector part={part} mode="value" />
      {originalGate && <section className="insp-section">
        <button type="button" className="btn primary" onClick={() => restoreGateSymbol(part.id)}>{connectionText(locale, "restoreGate", { gate: originalGate.kind.toUpperCase() })}</button>
        <p className="hint">{connectionText(locale, "restoreGateHint")}</p>
      </section>}
      {lookInside && <section className="insp-section cs-insp-inside">
        <button type="button" className="btn cs-insp-inside-btn" onClick={() => (chip ? enterChip(part.id) : openGateCircuit(part.id))}>
          <I.chip size={16} />
          <span><strong>{text("lookInside")}</strong><small>{text("lookInsideHint")}</small></span>
          {chip && <kbd>↵</kbd>}
        </button>
      </section>}
      {relayCopy && <section className="insp-section" data-relay-explanation="" aria-label={relayCopy.title}>
        <h4>{relayCopy.title}</h4>
        <p>{relayCopy.description}</p>
        <p className="hint">{relayCopy.ideal}</p>
      </section>}
      <PicturePanel inline partId={part.id} />
      <PixelInspector part={part} />
      <NandPackagePanel partId={part.id} />
      <MemoryInspector part={part} />


      <SignalInspector part={part} mode="details" more={<>
        {part.kind === "led" && <p className="cs-inspector-signal-note">{text("indicatorModel")}</p>}
        {laterSpecs.map((spec) => <PropField key={spec.key} spec={spec} part={part} value={props[spec.key]} />)}
        <PartTruth part={part} />
        <SignalWatchControls part={part} />
        {!part.locked && part.kind !== "chip" && <KindField part={part} />}
      </>} />
      {part.locked && <p className="hint"><I.lock size={13} /> {t("toast.locked")}</p>}
    </div>
  );
}

/** Sources have no inputs, displays have no outputs, everything else is logic. */
function roleOf(kind: string): "source" | "sink" | "logic" {
  const def = LIBRARY[kind];
  if (!def) return "logic";
  const pins = def.geom(def.defaults).pins;
  if (!pins.some((x) => x.dir === "in")) return "source";
  if (!pins.some((x) => x.dir === "out")) return "sink";
  return "logic";
}

/** A boundary input belongs to this exact chip occurrence, not the first matching definition. */
function ParentInputSource({ part }: { part: Part }) {
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const trail = useStore(editor, (state) => state.trail);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const parentId = trail.at(-1), instanceId = instances.at(-1);
  const parent = parentId ? project.circuits[parentId] : undefined;
  const instance = parent?.parts.find((component) => component.id === instanceId && component.kind === "chip" && component.props.circuit === active);
  const source = instance && parent?.wires.find((wire) => wire.to.part === instance.id && wire.to.pin === part.id);
  const target = source && parent?.parts.find((component) => component.id === source.from.part);
  const destination = target ?? instance;
  return <div className="insp-section">
    <p className="cs-inspector-signal-note">{signalInspectorText(locale, "drivenByParent")}</p>
    {!target && instance && <p className="cs-inspector-signal-note">{inputValueCopy(locale, "parentUnconnected")}</p>}
    {destination && <button className="btn" type="button" onClick={() => {
      const latest = editor.get();
      if (latest.project !== project || latest.active !== active || latest.instanceTrail !== instances || latest.trail !== trail) return;
      requestSignalInspectorFocus(destination.id);
      exitChip();
      editor.set({ selection: [destination.id] });
    }}><I.arrowLeft size={14} />{inputValueCopy(locale, target ? "parentSource" : "parentInput")}</button>}
  </div>;
}

/** Change the part's type in place: position and still-matching wires are kept (see changeKind). */
function KindField({ part }: { part: Part }) {
  const t = useT();
  const pt = usePartText();
  const available = useAvailable();
  const groups = new Map<string, string[]>();
  const role = roleOf(part.kind);
  for (const a of available) {
    // only offer parts that play the same role: a light can become a display, not a switch
    if (a.chip || !LIBRARY[a.kind] || roleOf(a.kind) !== role) continue;
    const cat = LIBRARY[a.kind]!.category;
    groups.set(cat, [...(groups.get(cat) ?? []), a.kind]);
  }
  if (!available.some((a) => a.kind === part.kind))
    groups.set(LIBRARY[part.kind]?.category ?? "io", [
      part.kind,
      ...(groups.get(LIBRARY[part.kind]?.category ?? "io") ?? []),
    ]);
  const locale = useStore(editor, (state) => state.locale);
  return (
    <div className="row cs-insp-field">
      <span>{signalInspectorText(locale, "swap")}</span>
      <select
        className="field "
        value={part.kind}
        onChange={(e) => changeKind(part.id, e.target.value)}
        aria-label={t("inspector.type")}
      >
        {CATEGORY_ORDER.filter((c) => groups.has(c)).map((c) => (
          <optgroup key={c} label={t(`cat.${c}`)}>
            {groups.get(c)!.map((k) => (
              <option key={k} value={k}>
                {pt.name(k, LIBRARY[k]?.name ?? k)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

function PropField({ spec, part, value }: { spec: PropSpec; part: Part; value: unknown }) {
  const locale = useStore(editor, (state) => state.locale);
  const label = settingLabel(locale, spec.key, spec.label);
  const current = () => activeCircuit().parts.find((component) => component.id === part.id) === part;
  if (spec.type === "int" && spec.key === "negate") {
    const count = Number(propsOf(part).inputs ?? 2), activeMask = (1 << count) - 1;
    return <div className="row cs-insp-field"><span>{label}</span><div className="seg cs-insp-seg" role="group" aria-label={label}>{Array.from({ length: count }, (_, index) => {
      const pin = String.fromCharCode(65 + index);
      return <label key={index}><input type="checkbox" checked={!!(Number(value) & (1 << index))} aria-label={inspectorText(locale, "negateInput", { pin })} onChange={() => { if (current()) setProp(part.id, "negate", (Number(value) ^ (1 << index)) & activeMask); }} /> {pin}</label>;
    })}</div></div>;
  }
  if (spec.type === "int" && spec.key === "bits") {
    const gate = !!LIBRARY[part.kind]?.isGate;
    return <BitWidthSetting value={Number(value ?? spec.min)} min={spec.min} max={spec.max} note={gate && Number(value ?? 1) > 1 ? inspectorText(locale, "gateBits") : undefined} onCommit={(next) => {
      if (current()) setProp(part.id, spec.key, next);
    }} />;
  }
  if (spec.type === "int") {
    return <IntegerSetting label={label} value={Number(value ?? spec.min)} min={spec.min} max={spec.max} onCommit={(next) => {
      if (current()) setProp(part.id, spec.key, next);
    }} />;
  }
  if (spec.type === "select") {
    return (
      <div className="row cs-insp-field">
        <span>{label}</span>
        <div className="seg cs-insp-seg">
          {spec.options.map((o) => {
            const optionLabel = settingLabel(locale, o.value, o.label);
            return (
              <button
                key={o.value}
                className={value === o.value ? "on" : ""}
                aria-label={`${label}: ${optionLabel}`}
                aria-pressed={value === o.value}
                onClick={() => setProp(part.id, spec.key, o.value)}
              >
                {optionLabel}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  if (spec.type === "color") {
    return (
      <div className="row cs-insp-field">
        <span>{label}</span>
        <div className="swatches">
          {LED_COLORS.map((c) => (
            <button
              key={c}
              className={`${`swatch${value === c ? " on" : ""}`}${c != null ? " forge-layout-background" : ""}`}
              aria-label={`${label} ${c}`}
              aria-pressed={value === c}
              style={{ "--forge-layout-background": c } as CSSProperties}
              onClick={() => setProp(part.id, spec.key, c)}
            />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="insp-section">
      <span className="row">
        <span>{label}</span>
      </span>
      <TextArea
        label={label}
        value={String(value ?? "")}
        onCommit={(v) => setProp(part.id, spec.key, v)}
      />
    </div>
  );
}

function TextField({
  label,
  value,
  onCommit,
  placeholder,
}: {
  label: string;
  value: string;
  onCommit: (v: string) => void;
  placeholder?: string;
}) {
  const [v, setV] = useState(value);
  const cancelled = useRef(false);
  useEffect(() => setV(value), [value]);
  return (
    <input
      className="field"
      aria-label={label}
      value={v}
      placeholder={placeholder}
      onChange={(e) => setV(e.target.value)}
      onFocus={() => {
        cancelled.current = false;
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          cancelled.current = true;
          setV(value);
          (e.target as HTMLInputElement).blur();
        }
      }}
      onBlur={() => {
        if (!cancelled.current && v !== value) onCommit(v.trim());
      }}
    />
  );
}

function TextArea({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: string;
  onCommit: (v: string) => void;
}) {
  const [v, setV] = useState(value);
  const cancelled = useRef(false);
  useEffect(() => setV(value), [value]);
  return (
    <textarea
      className="field"
      aria-label={label}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onFocus={() => {
        cancelled.current = false;
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
        // Enter writes a new line; Esc puts the text back and hands the keyboard to the board, like every field.
        if (e.key === "Escape") {
          cancelled.current = true;
          setV(value);
          e.currentTarget.blur();
        }
      }}
      onBlur={() => {
        if (!cancelled.current && v !== value) onCommit(v);
      }}
    />
  );
}

function MultiInspector({ parts }: { parts: Part[] }) {
  const t = useT();
  const pt = usePartText();
  const locale = useStore(editor, (state) => state.locale);
  const say = (key: Parameters<typeof inspectorText>[1]) => inspectorText(locale, key);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, state => state.active);
  const selectedIds = new Set(parts.map(part => part.id));
  const cleanupIds = project.circuits[active]?.wires.filter(wire => selectedIds.has(wire.from.part) && selectedIds.has(wire.to.part)).map(wire => wire.id) ?? [];
  const level = levelById(project.levelId);
  const movable = parts.filter((p) => !p.locked);
  const align = (mode: "left" | "centerX" | "top" | "centerY" | "distH" | "distV") => {
    const b = new Map(movable.map((p) => [p.id, partBounds(p, project)]));
    const all = [...b.values()];
    const minX = Math.min(...all.map((x) => x.x));
    const maxX = Math.max(...all.map((x) => x.x + x.w));
    const minY = Math.min(...all.map((x) => x.y));
    const maxY = Math.max(...all.map((x) => x.y + x.h));
    const pos = new Map<string, { x: number; y: number }>();
    if (mode === "distH" || mode === "distV") {
      const key = mode === "distH" ? "x" : "y";
      const sorted = [...movable].sort((a, c) => a[key] - c[key]);
      const total = sorted.reduce((s, p) => s + (key === "x" ? b.get(p.id)!.w : b.get(p.id)!.h), 0);
      const span = key === "x" ? maxX - minX : maxY - minY;
      const gap = sorted.length > 1 ? (span - total) / (sorted.length - 1) : 0;
      let cur = key === "x" ? minX : minY;
      for (const p of sorted) {
        pos.set(
          p.id,
          key === "x" ? { x: Math.round(cur), y: p.y } : { x: p.x, y: Math.round(cur) },
        );
        cur += (key === "x" ? b.get(p.id)!.w : b.get(p.id)!.h) + gap;
      }
    } else {
      for (const p of movable) {
        const bb = b.get(p.id)!;
        if (mode === "left") pos.set(p.id, { x: minX, y: p.y });
        if (mode === "centerX")
          pos.set(p.id, { x: Math.round((minX + maxX) / 2 - bb.w / 2), y: p.y });
        if (mode === "top") pos.set(p.id, { x: p.x, y: minY });
        if (mode === "centerY")
          pos.set(p.id, { x: p.x, y: Math.round((minY + maxY) / 2 - bb.h / 2) });
      }
    }
    commit((c) => ({
      ...c,
      parts: c.parts.map((p) => (pos.has(p.id) ? { ...p, ...pos.get(p.id)! } : p)),
    }));
  };

  const counts = new Map<string, number>();
  // Chips count by their own name ("4× Full adder"), parts by their kind.
  const kindName = (p: Part) => (p.kind === "chip" ? partName(p, project) : LIBRARY[p.kind] ? pt.name(p.kind, LIBRARY[p.kind]!.name) : p.kind);
  for (const p of parts) counts.set(kindName(p), (counts.get(kindName(p)) ?? 0) + 1);
  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          <I.select size={18} />
        </div>
        <div>
          <h3>{t("inspector.selected", { n: parts.length })}</h3>
          <p>{[...counts].map(([name, n]) => `${n}× ${name}`).join(", ")}</p>
        </div>
      </div>
      {!level?.id || level.allowed.length > 0 ? (
        <div className="insp-section">
          <button
            className="btn primary"
            onClick={() => makeChipNow()}
            disabled={!movable.length}
          >
            <I.chip size={14} /> {t("inspector.makeChip")} <kbd>⌘G</kbd>
          </button>
          <p className="hint">{say("makeChipHint")}</p>
        </div>
      ) : null}
      {movable.length > 1 && <SharedProperties parts={movable} />}
      {movable.length > 1 && (
        <div className="insp-section">
          <span className="label">{say("align")}</span>
          <div className="align-row">
            <button className="icon-btn" title={say("alignLeft")} aria-label={say("alignLeft")} onClick={() => align("left")}>
              <I.alignLeft />
            </button>
            <button className="icon-btn" title={say("alignCenter")} aria-label={say("alignCenter")} onClick={() => align("centerX")}>
              <I.alignCenterV />
            </button>
            <button className="icon-btn" title={say("alignTop")} aria-label={say("alignTop")} onClick={() => align("top")}>
              <I.alignTop />
            </button>
            <button className="icon-btn" title={say("alignMiddle")} aria-label={say("alignMiddle")} onClick={() => align("centerY")}>
              <I.alignMiddle />
            </button>
            <button
              className="icon-btn"
              title={say("spreadH")}
              aria-label={say("spreadH")}
              onClick={() => align("distH")}
            >
              <I.distributeH />
            </button>
            <button
              className="icon-btn"
              title={say("spreadV")}
              aria-label={say("spreadV")}
              onClick={() => align("distV")}
            >
              <I.distributeV />
            </button>
          </div>
        </div>
      )}
      {!project.levelId && !project.workshop && parts.length>1 && <section className="insp-section">
        <button className="btn" onClick={()=>{commit((c,p)=>arrangeCircuit(c,p,selectedIds));requestFit()}}>Arrange selected parts</button>
      </section>}
      <WireCleanup ids={cleanupIds} />
      <div className="actions">
        <button className="btn" onClick={() => rotateSelection(1)}>
          <I.rotate size={14} /> {t("inspector.rotate")}
        </button>
        <button className="btn danger" onClick={deleteSelection}>
          <I.trash size={14} /> {t("inspector.delete")}
        </button>
      </div>
    </div>
  );
}

function WireInspector({ id }: { id: string }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const c = activeCircuit();
  const w = c.wires.find((x) => x.id === id);
  if (!w) return null;
  const from = c.parts.find((p) => p.id === w.from.part);
  const to = c.parts.find((p) => p.id === w.to.part);
  const name = (p?: Part) => (p ? p.label || partName(p, project) : "?");
  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          <I.wire size={18} />
        </div>
        <div>
          <h3>{w.label || inspectorText(locale, "wire")}</h3>
          <p>
            {name(from)}.{w.from.pin} → {name(to)}.{w.to.pin}
          </p>
        </div>
      </div>
      {from && <WordInspector key={w.id} part={from} source={w.from.pin} />}
      <WireConnections key={JSON.stringify([project.id, c.id, w.id, w.from, w.to])} project={project} circuit={c} wire={w} locale={locale} />
      <details className="insp-section">
        <summary>{connectionText(locale, "tags")}</summary>
        <WireTagFields wireId={id} key={id} />
      </details>
      <WireCrossingDetails wireId={id} />
      <WireCleanup ids={[id]} />
      <div className="actions">
        <button className="btn danger" onClick={deleteSelection}>
          <I.trash size={14} /> {signalInspectorText(locale, "remove")}
        </button>
      </div>
    </div>
  );
}

/** For small combinational parts, show exactly what they do — with the current row lit up. */
function PartTruth({ part }: { part: Part }) {
  const t = useT();
  const locale = useStore(editor, (state) => state.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const def = LIBRARY[part.kind];
  if (
    !def?.evaluate ||
    def.initState ||
    def.boundary ||
    part.kind === "clock" ||
    part.kind === "const"
  )
    return null;
  const props = propsOf(part);
  const g = def.geom(props);
  const ins = g.pins.filter((p) => p.dir === "in");
  const outs = g.pins.filter((p) => p.dir === "out");
  const total = ins.reduce((s2, p) => s2 + p.width, 0);
  if (!ins.length || total > 4 || ins.some((p) => p.width > 2) || outs.some((p) => p.width > 4))
    return null;
  const live = ins.map((p) => observedPinValue(engine, part.id, p));
  const liveRow = live.every((v) => !v.u)
    ? live.reduce((acc, v, i) => (acc << ins[i]!.width) | v.v, 0)
    : -1;
  const rows: { ins: number[]; outs: number[] }[] = [];
  for (let n = 0; n < 1 << total; n++) {
    let shift = total;
    const iv = ins.map((p) => {
      shift -= p.width;
      return (n >> shift) & ((1 << p.width) - 1);
    });
    const io = { iv, iu: iv.map(() => 0), ov: [] as number[], ou: [] as number[] };
    def.evaluate(io, props, {});
    rows.push({ ins: iv, outs: outs.map((_, k) => io.ov[k] ?? 0) });
  }
  const label = (p: { label?: string; id: string }, i: number, list: unknown[]) =>
    p.label ?? (list.length === 1 ? (p.id === "o" ? "out" : "in") : String.fromCharCode(65 + i));
  const table = (
    <div className="insp-section">
      <span className="label">{t("inspector.whatItDoes")}</span>
      <table className="mini-truth">
        <thead>
          <tr>
            {ins.map((p, i) => (
              <th key={p.id}>{label(p, i, ins)}</th>
            ))}
            {outs.map((p, i) => (
              <th key={p.id} className="out">
                {outs.length === 1 ? "out" : label(p, i, outs)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === liveRow ? "live" : ""}>
              {r.ins.map((v, k) => (
                <td key={k} className={v ? "v1" : ""}>
                  {v}
                </td>
              ))}
              {r.outs.map((v, k) => (
                <td key={k} className={`out${v ? " v1" : ""}`}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return <details className="cs-inspector-truth"><summary>{signalInspectorText(locale, "truthTable")}</summary>{table}</details>;
}

/** The intersection of compatible property specs; one edit is one undo step for the selection. */
function SharedProperties({ parts }: { parts: Part[] }) {
  const locale = useStore(editor, state => state.locale);
  const ids = new Set(parts.map(part => part.id));
  const specs = (LIBRARY[parts[0]!.kind]?.props ?? []).filter(spec => spec.key !== "data" && parts.every(part => {
    const other = LIBRARY[part.kind]?.props?.find(candidate => candidate.key === spec.key);
    return other && JSON.stringify(other) === JSON.stringify(spec);
  }));
  const apply = (key: string, value: number | string | boolean) => {
    commit(circuit => ({ ...circuit, parts: circuit.parts.map(part => ids.has(part.id) && !part.locked ? { ...part, props: { ...part.props, [key]: value } } : part) }));
    pruneDanglingWires();
  };
  if (!specs.length) return null;
  return <section className="insp-section cs-shared-properties"><h4>{inspectorText(locale, "sharedProps")}</h4>{specs.map(spec => {
    const values = parts.map(part => propsOf(part)[spec.key]), same = values.every(value => value === values[0]);
    const label = settingLabel(locale, spec.key, spec.label), mixed = inspectorText(locale, "mixed");
    if (spec.key === "negate" && spec.type === "int") {
      const count = Math.min(...parts.map(part => Number(propsOf(part).inputs ?? 2)));
      return <div className="cs-shared-property" key={spec.key}><span>{label}</span><div className="seg cs-insp-seg" role="group" aria-label={label}>
        {Array.from({ length: count }, (_, index) => {
          const flag = 1 << index, states = values.map(value => !!(Number(value) & flag));
          const checked = states.every(Boolean), mixed = states.some(Boolean) && !checked;
          const pin = String.fromCharCode(65 + index);
          return <label key={pin}><input type="checkbox" checked={checked} ref={element => { if (element) element.indeterminate = mixed; }}
            aria-label={inspectorText(locale, "negateInput", { pin })} onChange={event => {
              const enabled = event.target.checked;
              commit(circuit => ({ ...circuit, parts: circuit.parts.map(part => {
                if (!ids.has(part.id) || part.locked) return part;
                const mask = Number(propsOf(part).negate ?? 0);
                return { ...part, props: { ...part.props, negate: enabled ? mask | flag : mask & ~flag } };
              }) }));
            }} /> {pin}</label>;
        })}
      </div></div>;
    }
    if (spec.type === "select") return <label className="cs-shared-property" key={spec.key}><span>{label}</span><select className="field" value={same ? String(values[0]) : ""} onChange={event => apply(spec.key, event.target.value)}><option value="" disabled>{mixed}</option>{spec.options.map(option => <option key={option.value} value={option.value}>{settingLabel(locale, option.value, option.label)}</option>)}</select></label>;
    if (spec.type === "int") return <label className="cs-shared-property" key={`${spec.key}:${values.join(":")}`}><span>{label}</span><input className="field" type="number" min={spec.min} max={spec.max} step={1} defaultValue={same ? Number(values[0]) : ""} placeholder={mixed} onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }} onBlur={event => {
      const field = event.currentTarget;
      if (!field.value.trim()) return;
      const value = Number(field.value);
      if (Number.isInteger(value) && value >= spec.min && value <= spec.max && field.checkValidity() && (!same || value !== Number(values[0]))) apply(spec.key, value);
      else if (!field.checkValidity()) field.reportValidity();
    }} /></label>;
    return null;
  })}</section>;
}
