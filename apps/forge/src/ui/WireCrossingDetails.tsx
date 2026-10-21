import { useId, useLayoutEffect, useMemo, useRef } from "react";
import { partLabel } from "../i18n";
import { partGeom, partName } from "../model/library";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { planCircuit } from "../view3d/build3d";
import { wireCrossingText } from "./wireCrossingCopy";

/** Explain the existing route plan without creating connections or changing its geometry. */
export function WireCrossingDetails({ wireId }: { wireId: string }) {
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const locale = useStore(editor, (state) => state.locale);
  const circuit = project.circuits[active];
  const section = useRef<HTMLElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const title = useId();
  const crossings = useMemo(() => {
    const selected = circuit?.wires.find((wire) => wire.id === wireId);
    if (!circuit || !selected) return [];
    const wires = new Map(circuit.wires.map((wire) => [wire.id, wire]));
    const parts = new Map(circuit.parts.map((part) => [part.id, part]));
    const plan = planCircuit(circuit, project);
    const ownRoute = plan.routes.get(wireId) ?? [];
    const result: { key: string; role: "over" | "under"; wireId: string; sourceId: string; sourcePin: string }[] = [];
    const seen = new Set<string>();
    for (const hop of plan.hops) {
      const under = wires.get(hop.under);
      // The plan stores one representative under-wire for a shared trunk. An inspected sibling
      // has the same crossing only where its own vertical run actually passes underneath.
      const sharedUnder = under?.from.part === selected.from.part && under.from.pin === selected.from.pin && ownRoute.some((point, index) => {
        const next = ownRoute[index + 1];
        return next && Math.abs(point.x - hop.x) < 1e-6 && Math.abs(next.x - hop.x) < 1e-6 && hop.y > Math.min(point.y, next.y) + 1e-6 && hop.y < Math.max(point.y, next.y) - 1e-6;
      });
      if (hop.over !== wireId && hop.under !== wireId && !sharedUnder) continue;
      const role = hop.over === wireId ? "over" : "under";
      const other = wires.get(role === "over" ? hop.under : hop.over);
      if (!other || !parts.has(other.from.part)) continue;
      // Several fanout wires can share one physical crossing. Explain that signal once per role.
      const key = JSON.stringify([role, hop.x, hop.y, other.from.part, other.from.pin]);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({ key, role, wireId: other.id, sourceId: other.from.part, sourcePin: other.from.pin });
    }
    return result;
  }, [circuit, project, wireId]);

  useLayoutEffect(() => {
    if (pendingFocus.current === wireId) {
      pendingFocus.current = null;
      section.current?.focus({ preventScroll: true });
    }
  }, [wireId]);

  if (!circuit || !crossings.length) return null;
  const text = (key: Parameters<typeof wireCrossingText>[1], vars?: Record<string, string | number>) => wireCrossingText(locale, key, vars);
  const follow = (otherId: string) => {
    const latest = editor.get();
    if (latest.project !== project || latest.active !== active || latest.selection.length !== 1 || latest.selection[0] !== wireId || !latest.project.circuits[active]?.wires.some((wire) => wire.id === otherId)) return;
    pendingFocus.current = otherId;
    editor.set({ selection: [otherId] });
  };
  return <section ref={section} className="insp-section cs-inspector-signals" tabIndex={-1} aria-labelledby={title} data-wire-crossings={wireId}>
    <h4 className="label" id={title}>{text("title")}</h4>
    <p className="cs-inspector-signal-note">{text("separate")}</p>
    <details className="cs-inspector-signal-details" key={wireId}>
      <summary>{text("inspect", { n: crossings.length })}</summary>
      <ul className="cs-inspector-connections">{crossings.map((crossing) => {
        const source = circuit.parts.find((part) => part.id === crossing.sourceId)!;
        const sourceName = source.label || (source.kind === "chip" ? partName(source, project) : partLabel(locale, source.kind, partName(source, project)));
        const outputs = partGeom(source, project).pins.filter((pin) => pin.dir === "out");
        const output = outputs.find((pin) => pin.id === crossing.sourcePin);
        const port = output?.label && outputs.filter((pin) => pin.label === output.label).length === 1 ? output.label : crossing.sourcePin;
        const name = outputs.length > 1 ? `${sourceName}.${port}` : sourceName;
        return <li key={crossing.key}><button type="button" className="cs-inspector-neighbor" data-crossing-role={crossing.role} data-crossing-wire={crossing.wireId} onClick={() => follow(crossing.wireId)}><span>{text(crossing.role, { name })}</span></button></li>;
      })}</ul>
    </details>
  </section>;
}
