import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack } from "solid-js";
import { createSpatialCamera, createSpatialProjector, fitSpatialCameraToBounds,
  orbitSpatialCamera, panSpatialCamera, spatialRayPlanePoint, spatialScreenRay, zoomSpatialCamera,
} from "@signal-foundry/renderer/spatial";
import { deriveBoardGeometry, type BoardDocument, type BoardPoint } from "@signal-foundry/project-model";
import type { StudioViewMode } from "./StudioViewSwitcher";

const UNIT = 20;
export function BoardViewport(props: {
  board: BoardDocument; mode: StudioViewMode; activeLayerId: string;
  exploded: boolean; selectedNet: string; preview?: BoardDocument | undefined; invalid?: boolean;
  routing: boolean; onPoint: (point: BoardPoint, padId?: string) => void;
  onCursor: (point: BoardPoint) => void; onSelectNet: (id: string) => void;
  label: string; fitRevision: number;
}) {
  let element!: SVGSVGElement;
  const [viewport, setViewport] = createSignal({ width: 900, height: 650 });
  const [camera, setCamera] = createSignal(createSpatialCamera());
  const geometry = createMemo(() => deriveBoardGeometry(props.preview ?? props.board));
  const actual = createMemo(() => deriveBoardGeometry(props.board));
  const displayZ = (z: number) => z + (props.exploded && props.mode !== "2d" ? z / geometry().thicknessMm * 6 : 0);
  const project = createMemo(() => createSpatialProjector(camera(), viewport()));
  const screen = (point: BoardPoint, z: number) => project()({ x: point.x * UNIT, y: -point.y * UNIT, z: displayZ(z) * UNIT });
  const path = (points: readonly BoardPoint[], z: number) => points.map((point, index) => {
    const p = screen(point, z); return `${index ? "L" : "M"}${p.x},${p.y}`;
  }).join(" ");
  const polygon = (points: readonly BoardPoint[], z: number) => `${path(points, z)} Z`;
  const color = (id: string) => { const layer = props.board.stackup.find((item) => item.id === id); return layer?.kind === "copper" ? layer.color ?? "#67d8cd" : "#67d8cd"; };
  const activeZ = () => geometry().layers.find((layer) => layer.id === props.activeLayerId)?.centerZMm ?? geometry().thicknessMm;
  const localPoint = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect();
    const hit = spatialRayPlanePoint(spatialScreenRay(camera(), viewport(), { x: event.clientX - rect.left, y: event.clientY - rect.top }), displayZ(activeZ()) * UNIT);
    return hit ? { x: hit.x / UNIT, y: -hit.y / UNIT } : null;
  };
  const fit = () => {
    const points = props.board.outlineMm;
    const flat = props.mode === "2d";
    const base = { ...createSpatialCamera(props.mode === "3d" ? "perspective" : "orthographic"),
      ...(flat ? { yaw: 0, pitch: Math.PI / 2 } : {}), zoom: 1 };
    setCamera(fitSpatialCameraToBounds({
      min: { x: Math.min(...points.map((p) => p.x)) * UNIT, y: -Math.max(...points.map((p) => p.y)) * UNIT, z: 0 },
      max: { x: Math.max(...points.map((p) => p.x)) * UNIT, y: -Math.min(...points.map((p) => p.y)) * UNIT, z: displayZ(geometry().thicknessMm + 3) * UNIT },
    }, viewport(), base, 64));
  };
  createEffect(on(() => [props.fitRevision, props.mode, props.exploded, viewport()], () => { if (element) untrack(fit); }));
  onMount(() => {
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    resize.observe(element); fit(); onCleanup(() => resize.disconnect());
  });
  let gesture: { id: number; x: number; y: number; lastX: number; lastY: number; moved: boolean; pan: boolean; padId: string | undefined; netId: string | undefined } | null = null;
  const corners = (position: BoardPoint, width: number, height: number, degrees = 0) => {
    const angle = degrees * Math.PI / 180;
    return [[-1,-1], [1,-1], [1,1], [-1,1]].map(([x,y]) => ({ x: position.x + x! * width / 2 * Math.cos(angle) - y! * height / 2 * Math.sin(angle),
      y: position.y + x! * width / 2 * Math.sin(angle) + y! * height / 2 * Math.cos(angle) }));
  };
  return <svg ref={(node) => { element = node; }} class="cs-pcb-viewport" role="img" aria-label={props.label}
    viewBox={`0 0 ${viewport().width} ${viewport().height}`} data-pcb-viewport
    onContextMenu={(event) => event.preventDefault()}
    onWheel={(event) => { event.preventDefault(); setCamera((current) => zoomSpatialCamera(current, Math.exp(-event.deltaY * 0.0015))); }}
    onPointerDown={(event) => {
      if (event.button !== 0 && event.button !== 1 && event.button !== 2) return;
      const target = (event.target as Element).closest<SVGElement>("[data-pad-id],[data-net-id]");
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false,
        pan: props.mode !== "3d" || event.button !== 0 || event.shiftKey,
        padId: target?.dataset.padId, netId: target?.dataset.netId };
      element.setPointerCapture(event.pointerId);
    }}
    onPointerMove={(event) => {
      if (gesture && gesture.id === event.pointerId) {
        const dx = event.clientX - gesture.lastX, dy = event.clientY - gesture.lastY;
        gesture.lastX = event.clientX; gesture.lastY = event.clientY;
        gesture.moved ||= Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 5;
        if (gesture.moved) setCamera((current) => gesture!.pan ? panSpatialCamera(current, dx, dy, viewport()) : orbitSpatialCamera(current, dx, dy));
      } else { const point = localPoint(event); if (point) props.onCursor(point); }
    }}
    onPointerUp={(event) => {
      const previous = gesture; gesture = null;
      if (!previous || previous.id !== event.pointerId) return;
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
      if (previous.moved || event.button !== 0) return;
      if (!props.routing && previous.netId) props.onSelectNet(previous.netId);
      const point = localPoint(event); if (point) props.onPoint(point, previous.padId);
    }}
    onPointerCancel={() => { gesture = null; }}>
    <path d={polygon(geometry().outlineMm, 0)} fill="var(--pcb-board)" stroke="var(--pcb-edge)" stroke-width="1.5" />
    <Show when={props.mode !== "2d"}>
      <For each={geometry().outlineMm}>{(point, index) => {
        const next = () => geometry().outlineMm[(index() + 1) % geometry().outlineMm.length]!;
        const side = () => [screen(point, 0), screen(next(), 0), screen(next(), geometry().thicknessMm), screen(point, geometry().thicknessMm)].map((p) => `${p.x},${p.y}`).join(" ");
        return <polygon points={side()} fill="var(--pcb-side)" stroke="var(--pcb-edge)" stroke-width="0.7" />;
      }}</For>
    </Show>
    <path d={polygon(geometry().outlineMm, geometry().thicknessMm)} fill={props.exploded ? "#173c3528" : "#173c35"} stroke="var(--pcb-top-edge)" stroke-width="1.3" />
    <For each={geometry().layers.filter((layer) => layer.kind === "copper")}>
      {(layer) => <Show when={props.exploded && props.mode !== "2d"}>
        <path d={polygon(geometry().outlineMm, layer.centerZMm)} fill="none" stroke={color(layer.id)} stroke-opacity="0.4" stroke-dasharray="5 5" />
      </Show>}
    </For>
    <For each={geometry().tracks}>{(track) => <path d={path(track.pointsMm, track.zMm)}
      data-net-id={track.netId} data-track-id={track.id}
      fill="none" stroke={props.invalid && track.id.startsWith("route-preview") ? "#f98c82" : color(track.copperLayerId)}
      stroke-width={Math.max(2, track.widthMm * UNIT * screen(track.pointsMm[0]!, track.zMm).scale)} stroke-linejoin="round" stroke-linecap="round"
      stroke-dasharray={track.id.startsWith("route-preview") ? "6 4" : undefined}
      opacity={props.selectedNet && props.selectedNet !== track.netId ? 0.25 : props.activeLayerId === track.copperLayerId ? 1 : 0.55}>
      <title>{props.board.nets.find((net) => net.id === track.netId)?.name} · {track.widthMm} mm · {props.board.stackup.find((layer) => layer.id === track.copperLayerId)?.name}</title>
    </path>}</For>
    <For each={geometry().vias}>{(via) => {
      const a = () => screen(via.positionMm, via.bottomZMm), b = () => screen(via.positionMm, via.topZMm);
      return <g data-net-id={via.netId} data-via-id={via.id} opacity={props.selectedNet && props.selectedNet !== via.netId ? 0.25 : 1}>
        <Show when={props.mode !== "2d"}><line x1={a().x} y1={a().y} x2={b().x} y2={b().y} stroke="var(--pcb-via)" stroke-width={Math.max(3, via.padDiameterMm * UNIT * b().scale)} /></Show>
        <circle cx={b().x} cy={b().y} r={Math.max(3, via.padDiameterMm / 2 * UNIT * b().scale)} fill="var(--pcb-via)" />
        <circle cx={b().x} cy={b().y} r={Math.max(1.3, via.drillDiameterMm / 2 * UNIT * b().scale)} fill="var(--pcb-hole)" />
        <title>{via.drillDiameterMm} mm drill · {via.startCopperLayerId} ↔ {via.endCopperLayerId}</title>
      </g>;
    }}</For>
    <For each={geometry().bodies}>{(body) => {
      const points = () => corners(body.positionMm, body.widthMm, body.depthMm, body.rotationDeg);
      const p = () => screen(body.positionMm, body.topZMm);
      return <g class="pointer-events-none">
        <Show when={props.mode !== "2d"}><For each={points()}>{(point, i) => <polygon
          points={[screen(point, body.bottomZMm), screen(points()[(i() + 1) % 4]!, body.bottomZMm), screen(points()[(i() + 1) % 4]!, body.topZMm), screen(point, body.topZMm)].map((p) => `${p.x},${p.y}`).join(" ")}
          fill="var(--pcb-body-side)" stroke="var(--pcb-body-edge)" stroke-width="0.6" />}</For></Show>
        <path d={polygon(points(), body.topZMm)} fill="var(--pcb-body)" stroke="var(--pcb-body-top-edge)" stroke-width="1" stroke-dasharray={body.kind === "placeholder" ? "4 3" : undefined} />
        <text x={p().x} y={p().y + 4} text-anchor="middle" class="cs-pcb-label">{props.board.devices.find((device) => device.id === body.deviceId)?.reference}</text>
      </g>;
    }}</For>
    <For each={geometry().pads}>{(pad) => {
      const z = () => geometry().layers.find((layer) => layer.id === (pad.copperLayerIds.includes(props.activeLayerId) ? props.activeLayerId : pad.copperLayerIds[0]))?.centerZMm ?? geometry().thicknessMm;
      const p = () => screen(pad.positionMm, z());
      return <g data-pad-id={pad.id} data-net-id={pad.netId} class="cs-pcb-pad"
        opacity={props.selectedNet && props.selectedNet !== pad.netId ? 0.35 : 1}>
        <path d={polygon(pad.shape === "circle" ? Array.from({ length: 24 }, (_, index) => ({ x: pad.positionMm.x + Math.cos(index * Math.PI / 12) * pad.sizeMm.x / 2, y: pad.positionMm.y + Math.sin(index * Math.PI / 12) * pad.sizeMm.y / 2 })) : corners(pad.positionMm, pad.sizeMm.x, pad.sizeMm.y, pad.rotationDeg), z())} fill="var(--pcb-pad)" stroke="var(--pcb-pad-edge)" stroke-width="0.8" />
        <Show when={pad.drillDiameterMm}><circle cx={p().x} cy={p().y} r={Math.max(1.5, (pad.drillDiameterMm ?? 0) / 2 * UNIT * p().scale)} fill="var(--pcb-hole)" /></Show>
        <circle cx={p().x} cy={p().y} r="13" fill="transparent" data-pcb-pad-target />
        <title>{props.board.devices.find((device) => device.id === pad.deviceId)?.reference}.{pad.packagePin} · {props.board.nets.find((net) => net.id === pad.netId)?.name ?? "Unassigned"}</title>
      </g>;
    }}</For>
    <For each={actual().pads}>{(pad) => <Show when={props.mode === "2d"}>
      <text x={screen(pad.positionMm, activeZ()).x} y={screen(pad.positionMm, activeZ()).y - 20} text-anchor="middle" class="cs-pcb-label cs-pcb-pin-label">
        {props.board.devices.find((device) => device.id === pad.deviceId)?.reference}.{pad.packagePin}
      </text>
    </Show>}</For>
  </svg>;
}
