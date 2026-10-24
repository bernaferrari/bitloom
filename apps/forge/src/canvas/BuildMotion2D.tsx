import { memo, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { G } from "../model/types";
import { historyEvent } from "../state/editor";
import { hubLive } from "../game/hubLive";
import { sfx } from "../ui/sound";
import type { PartInfo, Scene, WireInfo } from "./scene";
import { buildChange, cascadeDelay, snapEnd, type BuildChange } from "./buildMotion";
import "./buildMotion2D.css";

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVG_NS = "http://www.w3.org/2000/svg";

/** Snapshots of parts that are about to leave the DOM (or move), taken while they are still drawn. */
type Snapshots = Map<string, SVGGElement>;

/**
 * Feedback for building on the 2D board: honest, quick and quiet (DESIGN-SYSTEM.md "Nothing moves
 * without meaning"). It only observes scene changes; it never changes the circuit and never runs
 * per-frame work while idle (every effect is a short Web Animation that cleans itself up).
 *
 * - A placed part seats: it lands 2 px high and settles (150 ms).
 * - Several parts at once (Repeat ×N, paste, duplicate) stamp in a quick cascade (≤ 260 ms total).
 * - A wire end snapping into a pin gets a small ring that contracts onto the pin (180 ms).
 * - A deleted part shrinks and fades where it was (140 ms).
 * - ⌘G: the selected parts slide into the new chip's package as it seats (≈ 250 ms).
 * - Undo / redo: a faint ghost where things were, and a brief outline on what came back.
 * - Workshop: the first delivery of each lane gets one beat (a chime and one soft ring).
 */
export const BuildMotion2D = memo(function BuildMotion2D({ scene, factory }: { scene: Scene; factory: boolean }) {
  const host = useRef<SVGGElement>(null);
  const prev = useRef<Scene | null>(null);
  const seenHistory = useRef(historyEvent.seq);
  const lastUp = useRef<{ x: number; y: number; at: number } | null>(null);

  // Render phase: React has not touched the DOM yet, so the parts that are about to go are still drawn.
  // Copy them now; the layout effect animates the copies out.
  const snapshots = useMemo<Snapshots>(() => snapshot(host.current, prev.current, scene, historyEvent.seq !== seenHistory.current), [scene]);

  useLayoutEffect(() => {
    const old = prev.current;
    prev.current = scene;
    const history = historyEvent.seq !== seenHistory.current ? historyEvent.kind : null;
    seenHistory.current = historyEvent.seq;
    const layer = host.current;
    if (!layer || !old || old === scene || old.circuit.id !== scene.circuit.id || old.project.id !== scene.project.id) return;
    const change = buildChange(old, scene, history);
    if (!change) return;
    sound(change);
    if (reducedMotion()) return;
    play(layer, change, snapshots, lastUp.current && performance.now() - lastUp.current.at < 600 ? lastUp.current : null);
  }, [scene, snapshots]);

  // Where the pointer was released (world px): the end of a new wire the user actually dropped.
  useEffect(() => {
    const svg = host.current?.ownerSVGElement;
    if (!svg) return;
    const up = (e: PointerEvent) => {
      const m = host.current?.getScreenCTM()?.inverse();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      lastUp.current = { x: p.x, y: p.y, at: performance.now() };
    };
    svg.addEventListener("pointerup", up, true);
    return () => svg.removeEventListener("pointerup", up, true);
  }, []);

  // Workshop: one beat the first time each lane delivers in an order.
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  useEffect(() => {
    if (!factory) return;
    let order: string | null = null;
    let started = new Set<number>();
    let seq = hubLive.get().seq;
    return hubLive.subscribe(() => {
      const h = hubLive.get();
      if (h.seq === seq) return;
      seq = h.seq;
      if (h.orderId !== order) {
        order = h.orderId;
        started = new Set();
      }
      for (const lane of h.lanesDelivered) {
        if (started.has(lane)) continue;
        started.add(lane);
        sfx("lane");
        if (!reducedMotion() && host.current) laneBeat(host.current, sceneRef.current, lane);
      }
    });
  }, [factory]);

  return <g ref={host} className="cs-motion" pointerEvents="none" aria-hidden />;
});

function snapshot(layer: SVGGElement | null, old: Scene | null, scene: Scene, history: boolean): Snapshots {
  const out: Snapshots = new Map();
  const svg = layer?.ownerSVGElement;
  if (!svg || !old || old === scene || old.circuit.id !== scene.circuit.id || old.project.id !== scene.project.id) return out;
  let budget = 40;
  for (const info of old.parts) {
    if (budget <= 0) break;
    const now = scene.partById.get(info.part.id);
    const moved = now && history && (now.part.x !== info.part.x || now.part.y !== info.part.y || now.part.rot !== info.part.rot);
    if (now && !moved) continue;
    const el = svg.querySelector(`[data-part="${CSS.escape(info.part.id)}"]`);
    if (!(el instanceof SVGGElement)) continue;
    const copy = el.cloneNode(true) as SVGGElement;
    // A ghost is the part itself, not its selection chrome.
    copy.querySelectorAll(".cs-sel-frame, .crit-ring").forEach((n) => n.remove());
    copy.removeAttribute("data-part");
    copy.classList.remove("selected");
    out.set(info.part.id, copy);
    budget--;
  }
  return out;
}

function sound(change: BuildChange) {
  switch (change.kind) {
    case "remove":
      sfx("remove");
      break;
    case "chip":
      // The package seats once its parts are inside.
      setTimeout(() => sfx("drop"), 180);
      break;
    case "stamp": {
      // Repeat ×N / paste: a few soft ticks following the cascade, not one per copy.
      const n = Math.min(5, change.added.length);
      for (let i = 0; i < n; i++) setTimeout(() => sfx("tick"), cascadeDelay(Math.round((i * change.added.length) / n), change.added.length));
      break;
    }
    case "history":
      sfx("pick");
      break;
    default:
      break;
  }
}

function lift(layer: SVGGElement, id: string): SVGGElement | null {
  const el = layer.ownerSVGElement?.querySelector(`[data-part="${CSS.escape(id)}"] .cv-lift`);
  return el instanceof SVGGElement ? el : null;
}

function center(p: PartInfo) {
  return { x: ((p.x0 + p.x1) / 2) * G, y: ((p.y0 + p.y1) / 2) * G };
}

/** A snapshot placed back on the board (in its own wrapper, so the CSS transform has a clean origin). */
function ghost(layer: SVGGElement, copy: SVGGElement) {
  const wrap = document.createElementNS(SVG_NS, "g");
  wrap.setAttribute("transform", copy.getAttribute("transform") ?? "");
  const inner = document.createElementNS(SVG_NS, "g");
  inner.setAttribute("class", "cs-motion-ghost");
  while (copy.firstChild) inner.appendChild(copy.firstChild);
  wrap.appendChild(inner);
  layer.appendChild(wrap);
  return { wrap, inner };
}

function done(anim: Animation | undefined, el: Element) {
  if (!anim) return el.remove();
  anim.onfinish = () => el.remove();
  anim.oncancel = () => el.remove();
}

/** Fade a whole part in (opacity on the outer group never fights its transform attribute). */
function appear(layer: SVGGElement, id: string, duration: number, delay: number) {
  layer.ownerSVGElement?.querySelector(`[data-part="${CSS.escape(id)}"]`)?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: "ease-out", fill: "backwards" });
}

function seat(layer: SVGGElement, id: string, delay = 0) {
  lift(layer, id)?.animate?.(
    [
      { translate: "0 -2px", offset: 0 },
      { translate: "0 0.5px", offset: 0.65 },
      { translate: "0 0", offset: 1 },
    ],
    { duration: 150, delay, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" },
  );
}

function play(layer: SVGGElement, change: BuildChange, snapshots: Snapshots, up: { x: number; y: number } | null) {
  switch (change.kind) {
    case "place":
      for (const p of change.added) seat(layer, p.part.id);
      break;
    case "stamp":
      change.added.forEach((p, i) => {
        const delay = cascadeDelay(i, change.added.length);
        // The whole part (selection frame and caption too) appears on its turn; its body lands.
        appear(layer, p.part.id, 120, delay);
        lift(layer, p.part.id)?.animate?.(
          [
            { translate: "0 -3px", scale: "0.97" },
            { translate: "0 0.5px", scale: "1", offset: 0.7 },
            { translate: "0 0", scale: "1" },
          ],
          { duration: 160, delay, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards" },
        );
      });
      break;
    case "remove":
      for (const p of change.removed) {
        const copy = snapshots.get(p.part.id);
        if (!copy) continue;
        const { wrap, inner } = ghost(layer, copy);
        done(inner.animate?.([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "0.92" }], { duration: 140, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }), wrap);
      }
      break;
    case "chip": {
      const chip = change.added[0]!;
      const to = center(chip);
      for (const p of change.removed) {
        const copy = snapshots.get(p.part.id);
        if (!copy) continue;
        const from = center(p);
        const { wrap, inner } = ghost(layer, copy);
        done(
          inner.animate?.(
            [
              { opacity: 1, translate: "0 0", scale: "1" },
              { opacity: 0.7, offset: 0.6 },
              { opacity: 0, translate: `${to.x - from.x}px ${to.y - from.y}px`, scale: "0.4" },
            ],
            { duration: 240, easing: "cubic-bezier(0.55, 0, 0.25, 1)", fill: "forwards" },
          ),
          wrap,
        );
      }
      appear(layer, chip.part.id, 110, 120);
      lift(layer, chip.part.id)?.animate?.(
        [
          { scale: "0.92" },
          { scale: "1.015", offset: 0.6 },
          { scale: "1" },
        ],
        { duration: 150, delay: 120, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards" },
      );
      break;
    }
    case "history": {
      // Where things were: a faint copy that fades. What came back: a brief outline.
      for (const [id, copy] of snapshots) {
        const { wrap, inner } = ghost(layer, copy);
        inner.classList.add("cs-motion-was");
        const removed = !change.scene.partById.has(id);
        done(inner.animate?.([{ opacity: 0.5, scale: "1" }, { opacity: 0, scale: removed ? "0.94" : "1" }], { duration: removed ? 180 : 360, easing: "ease-out", fill: "forwards" }), wrap);
      }
      for (const p of [...change.added, ...change.moved].slice(0, 40)) {
        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("class", "cs-motion-mark");
        r.setAttribute("x", String(p.x0 * G - 4));
        r.setAttribute("y", String(p.y0 * G - 4));
        r.setAttribute("width", String((p.x1 - p.x0) * G + 8));
        r.setAttribute("height", String((p.y1 - p.y0) * G + 8));
        r.setAttribute("rx", "6");
        layer.appendChild(r);
        done(r.animate?.([{ opacity: 0.9 }, { opacity: 0.9, offset: 0.35 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" }), r);
      }
      break;
    }
    case "connect":
      for (const w of change.wires) ring(layer, w, up);
      break;
  }
}

/** A small ring that contracts onto the pin the wire just snapped into. */
function ring(layer: SVGGElement, w: WireInfo, up: { x: number; y: number } | null) {
  const at = snapEnd(w, up);
  const c = document.createElementNS(SVG_NS, "circle");
  c.setAttribute("class", "cs-snap-ring");
  c.setAttribute("cx", String(at.x));
  c.setAttribute("cy", String(at.y));
  c.setAttribute("r", "3.6");
  layer.appendChild(c);
  done(c.animate?.([{ opacity: 0.85, scale: "2.6" }, { opacity: 0.6, scale: "1.15", offset: 0.75 }, { opacity: 0, scale: "1" }], { duration: 180, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "forwards" }), c);
}

/** Workshop: one soft ring around the lane's delivery terminals the first time it delivers. */
function laneBeat(layer: SVGGElement, scene: Scene, lane: number) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of scene.parts)
    if (p.part.id.startsWith(`hub_o${lane}_`)) {
      x0 = Math.min(x0, p.x0);
      y0 = Math.min(y0, p.y0);
      x1 = Math.max(x1, p.x1);
      y1 = Math.max(y1, p.y1);
    }
  if (x0 === Infinity) return;
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("class", "cs-lane-beat");
  r.setAttribute("x", String(x0 * G - 6));
  r.setAttribute("y", String(y0 * G - 6));
  r.setAttribute("width", String((x1 - x0) * G + 12));
  r.setAttribute("height", String((y1 - y0) * G + 12));
  r.setAttribute("rx", "10");
  layer.appendChild(r);
  done(r.animate?.([{ opacity: 0, scale: "0.98" }, { opacity: 1, scale: "1", offset: 0.2 }, { opacity: 0, scale: "1.03" }], { duration: 560, easing: "ease-out", fill: "forwards" }), r);
}
