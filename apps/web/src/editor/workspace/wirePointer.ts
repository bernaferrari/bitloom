export type WirePointerPin = Readonly<{
  x: number;
  y: number;
  compId: string;
  pinId: string;
  dir: "in" | "out" | "inout";
  width: number;
}>;

export type WirePointerMessages = Readonly<{
  noPin: string;
  fromPickTarget: (source: WirePointerPin) => string;
  pickDifferentPort: string;
}>;

export type WirePointerPorts = Readonly<{
  origin: WirePointerPin | null;
  snap: WirePointerPin | null;
  now?: () => number;
  setMagnet: (point: { x: number; y: number } | null) => void;
  setOrigin: (pin: WirePointerPin | null) => void;
  setGestureTime: (time: number) => void;
  setActive: (active: boolean) => void;
  setDraft: (points: readonly { x: number; y: number }[] | null) => void;
  setPreview: (points: readonly { x: number; y: number }[] | null) => void;
  setStatus: (message: string) => void;
  finish: (pin: WirePointerPin) => void;
  messages: WirePointerMessages;
}>;

export type WirePointerResult = "no-pin" | "started" | "same-pin" | "finished";

/** Own the wire tool's pointer state transition without touching the document. */
export function handleWirePointerDown(ports: WirePointerPorts): WirePointerResult {
  const snap = ports.snap;
  if (!snap) {
    ports.setStatus(ports.messages.noPin);
    ports.setMagnet(null);
    return "no-pin";
  }
  ports.setMagnet({ x: snap.x, y: snap.y });
  if (!ports.origin) {
    ports.setOrigin(snap);
    ports.setGestureTime((ports.now ?? (() => performance.now()))());
    ports.setActive(true);
    ports.setDraft([{ x: snap.x, y: snap.y }]);
    ports.setPreview([
      { x: snap.x, y: snap.y },
      { x: snap.x, y: snap.y },
    ]);
    ports.setStatus(ports.messages.fromPickTarget(snap));
    return "started";
  }
  if (ports.origin.x === snap.x && ports.origin.y === snap.y) {
    ports.setStatus(ports.messages.pickDifferentPort);
    return "same-pin";
  }
  ports.finish(snap);
  return "finished";
}
