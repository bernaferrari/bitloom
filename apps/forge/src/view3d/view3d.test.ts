import { describe, expect, it } from "vitest";
import { DEFAULT_FLOW, PacketFlow, makeTrack, packetColor, sampleTrack, speedFor } from "./packets";
import { hubLayout, labelOf, laneOf, orderForTerminals } from "./workshopLayout";
import { ORDERS } from "../game/hub";

const L = (x0: number, x1: number, y = 0) => [
  { x: x0, y },
  { x: x1, y },
];

describe("packet tracks", () => {
  it("samples position and heading along an L-shaped belt", () => {
    const t = makeTrack(
      [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 3 },
      ],
      0,
      1,
    );
    expect(t.len).toBe(7);
    const a = sampleTrack(t, 2);
    expect([a.x, a.y, a.dx, a.dy]).toEqual([2, 0, 1, 0]);
    const b = sampleTrack(t, 5);
    expect([b.x, b.y, b.dx, b.dy]).toEqual([4, 1, 0, 1]);
    const c = sampleTrack(t, 99);
    expect([c.x, c.y]).toEqual([4, 3]);
    const d = sampleTrack(t, -1);
    expect([d.x, d.y]).toEqual([0, 0]);
  });

  it("carries signal packets up the real bridge instead of straight through the under-wire", () => {
    const t = makeTrack([
      { x: 0, y: 2, h: 0 },
      { x: 1, y: 2, h: .55 },
      { x: 2, y: 2, h: 0 },
    ], 1, 1);
    expect(t.len).toBeCloseTo(2 * Math.hypot(1, .55));
    expect(sampleTrack(t, t.len / 2).h).toBeCloseTo(.55);
    expect(sampleTrack(t, t.len / 4).h).toBeCloseTo(.275);
    expect(sampleTrack(t, t.len).h).toBe(0);
  });

  it("long belts speed up so trips stay short; short belts stay calm", () => {
    expect(speedFor(3, DEFAULT_FLOW)).toBe(DEFAULT_FLOW.speed);
    expect(speedFor(200, DEFAULT_FLOW)).toBeCloseTo(200 / (DEFAULT_FLOW.maxTrip / 1000));
  });
});

describe("packet flow", () => {
  const vals = new Map<number, number>();
  const valueOf = (net: number) => ({ v: vals.get(net) ?? 0, u: 0 });

  it("first observation is a baseline; changes launch packets on every belt of the net", () => {
    vals.clear();
    const f = new PacketFlow([
      makeTrack(L(0, 10), 1, 1),
      makeTrack(L(0, 10, 2), 1, 1),
      makeTrack(L(0, 10, 4), 2, 1),
    ]);
    expect(f.observe(valueOf, 0)).toBe(0);
    expect(f.observe(valueOf, 10)).toBe(0);
    vals.set(1, 1);
    expect(f.observe(valueOf, 20)).toBe(2);
    expect(f.packets.map((p) => p.track)).toEqual([0, 1]);
    expect(f.packets.every((p) => p.value === 1)).toBe(true);
  });

  it("packets travel, then arrive and are removed", () => {
    vals.clear();
    const f = new PacketFlow([makeTrack(L(0, 7), 5, 1, "hub_o0_Y")], { ...DEFAULT_FLOW, speed: 7 });
    f.observe(valueOf, 0);
    vals.set(5, 1);
    f.observe(valueOf, 0);
    const seen: number[] = [];
    expect(f.step(500, (_p, d) => seen.push(d))).toEqual([]);
    expect(seen[0]).toBeCloseTo(3.5);
    const arrived = f.step(1001);
    expect(arrived).toEqual([{ track: 0, value: 1, unknown: false, unknownMask: 0 }]);
    expect(f.packets.length).toBe(0);
  });

  it("rapid toggles merge into the freshest packet instead of piling up", () => {
    vals.clear();
    const f = new PacketFlow([makeTrack(L(0, 20), 1, 1)]);
    f.observe(valueOf, 0);
    for (let i = 1; i <= 10; i++) {
      vals.set(1, i & 1);
      f.observe(valueOf, i); // 1 ms apart: nothing has moved yet
    }
    expect(f.packets.length).toBe(1);
    expect(f.packets[0]!.value).toBe(0);
  });

  it("respects per-belt and global caps", () => {
    vals.clear();
    const tracks = Array.from({ length: 10 }, (_, i) => makeTrack(L(0, 100, i), 1, 1));
    const f = new PacketFlow(tracks, { ...DEFAULT_FLOW, cap: 25, perTrack: 3, minGap: 0 });
    f.observe(valueOf, 0);
    for (let i = 1; i <= 10; i++) {
      vals.set(1, i & 1);
      f.observe(valueOf, i * 100);
    }
    expect(f.packets.length).toBe(25);
    const per = new Map<number, number>();
    for (const p of f.packets) per.set(p.track, (per.get(p.track) ?? 0) + 1);
    expect(Math.max(...per.values())).toBeLessThanOrEqual(3);
  });

  it("colours: 1 is the board green, 0 the board grey, buses get a hue per value, X is amber", () => {
    const one = packetColor(1, false, 1);
    const zero = packetColor(0, false, 1);
    expect(one[1]).toBeGreaterThan(one[0] * 4);
    expect(Math.max(...one, ...zero)).toBeLessThanOrEqual(1);
    expect(Math.max(...zero) - Math.min(...zero)).toBeLessThan(0.1);
    expect(packetColor(3, false, 4)).not.toEqual(packetColor(4, false, 4));
    const x = packetColor(0, true, 4);
    expect(x[0]).toBeGreaterThan(x[2]);
  });
});

describe("workshop hub layout", () => {
  const T = (id: string, x: number, y: number, w = 4, h = 2) => ({ id, x, y, w, h });

  it("parses terminal ids", () => {
    expect(laneOf("hub_i3_A")).toBe(3);
    expect(laneOf("hub_o12_Cout")).toBe(12);
    expect(laneOf("hub_clk")).toBeNull();
    expect(labelOf("hub_i0_Cin")).toBe("Cin");
  });

  it("puts the supply hall left of its dock and the delivery hall right of its dock", () => {
    const lay = hubLayout([
      T("hub_i0_A", -24, 0),
      T("hub_i0_B", -24, 3),
      T("hub_clk", -24, -4),
      T("hub_o0_Y", 18, 0),
      T("hub_i1_A", -24, 10),
      T("hub_i1_B", -24, 13),
      T("hub_o1_Y", 18, 10),
    ]);
    const s = lay.supply!;
    const d = lay.delivery!;
    expect(s.terminals).toContain("hub_clk");
    expect(s.hall.x + s.hall.w).toBe(s.dock.x);
    expect(s.dock.x).toBeLessThan(-24);
    expect(s.dock.x + s.dock.w).toBeGreaterThanOrEqual(-20);
    expect(d.hall.x).toBe(d.dock.x + d.dock.w);
    expect(d.dock.x).toBeLessThanOrEqual(18);
    expect(s.lanes).toEqual([0, 1]);
    expect(lay.lanes.map((l) => l.lane)).toEqual([0, 1]);
    // floor lanes run from the supply dock to the delivery dock and do not overlap
    for (const l of lay.lanes) {
      expect(l.x).toBe(s.dock.x + s.dock.w);
      expect(l.x + l.w).toBe(d.dock.x);
    }
    expect(lay.lanes[0]!.y + lay.lanes[0]!.h).toBeLessThanOrEqual(lay.lanes[1]!.y);
    expect(lay.beacon!.x).toBeGreaterThan(d.hall.x);
    expect(lay.bounds!.x).toBe(s.hall.x);
    expect(lay.bounds!.x + lay.bounds!.w).toBe(d.hall.x + d.hall.w);
  });

  it("no terminals → no buildings", () => {
    const lay = hubLayout([]);
    expect(lay.supply).toBeNull();
    expect(lay.delivery).toBeNull();
    expect(lay.bounds).toBeNull();
  });

  it("matches the order the terminals were made for, preferring the UI's guess", () => {
    const ids = ["hub_i0_A", "hub_i0_B", "hub_o0_Y", "hub_i1_A", "hub_i1_B", "hub_o1_Y"];
    expect(orderForTerminals(ids, ORDERS)!.id).toBe("and");
    expect(orderForTerminals(ids, ORDERS, ["and"])!.id).toBe("or");
    const xor = ORDERS.find((o) => o.id === "xor")!;
    expect(orderForTerminals(ids, ORDERS, [], xor)!.id).toBe("xor");
    const full = ["hub_i0_A", "hub_i0_B", "hub_i0_Cin", "hub_o0_S", "hub_o0_Cout"];
    expect(orderForTerminals(full, ORDERS)!.id).toBe("full");
    expect(orderForTerminals(["hub_clk"], ORDERS)).toBeNull();
  });
});

describe("instanced batches", async () => {
  const THREE = await import("three");
  const { Batches } = await import("./three-util");

  it("groups identical shapes into one InstancedMesh with per-instance colour and glow, and rises", () => {
    const b = new Batches();
    const make = () => ({
      geo: new THREE.BoxGeometry(1, 1, 1),
      mat: new THREE.MeshBasicMaterial(),
    });
    const pre = (x: number) => new THREE.Matrix4().makeTranslation(x, 0, 0);
    const post = new THREE.Matrix4().makeTranslation(0, 0.5, 0);
    const [batch, i0] = b.add("box", make, pre(0), post, 0xff0000, 0, 0, "a");
    b.add("box", make, pre(2), post, 0x00ff00, 0, 100, "b");
    const parent = new THREE.Group();
    b.finalize(parent);
    expect(parent.children.length).toBe(1);
    const mesh = batch.mesh!;
    expect(mesh.count).toBe(2);
    expect(b.byPart.get("b")![0]![1]).toBe(1);
    b.setEmit(batch, i0, new THREE.Color(1, 0.5, 0));
    expect(Array.from(batch.emitAttr!.array.slice(0, 3))).toEqual([1, 0.5, 0]);
    // mid-rise the late instance is still flat, the early one is up
    expect(b.rise(50, (t) => t)).toBe(true);
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const sc = new THREE.Vector3();
    mesh.getMatrixAt(1, m);
    m.decompose(p, new THREE.Quaternion(), sc);
    expect(sc.y).toBeLessThan(0.01);
    expect(b.rise(10_000, (t) => t)).toBe(false);
    mesh.getMatrixAt(1, m);
    m.decompose(p, new THREE.Quaternion(), sc);
    expect(sc.y).toBeCloseTo(1);
    expect(p.x).toBeCloseTo(2);
    expect(p.y).toBeCloseTo(0.5);
    b.dispose();
  });
});
