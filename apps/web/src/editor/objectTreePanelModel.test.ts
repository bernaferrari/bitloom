import { describe, expect, it } from "vitest";
import {
  TREE_ROW_HEIGHT,
  TREE_VIEWPORT_HEIGHT,
  connectedPinCount,
  flattenObjectTreeRows,
  nextExpandedSet,
  nextTreeFocusIndex,
  objectTreeCopy,
  objectTreeHierarchyPath,
  objectTreeRowTabIndex,
  objectTreeVirtualHeight,
  pinDirectionLabel,
  rowSelector,
  scrollTopForFocus,
  selectionAnnouncement,
  toggleAnnouncement,
  visibleObjectTreeRows,
} from "./objectTreePanelModel";
import type { ObjectTreeComponent, ObjectTreeNet } from "./workspace/objectTreeModel";

const andGate: ObjectTreeComponent = {
  id: "c1" as ObjectTreeComponent["id"],
  name: "Gate A",
  typeId: "C-AND",
  hierarchyRef: null,
  pins: [
    { id: "a", name: "A", direction: "in", netId: "n1", value: "1" },
    { id: "y", name: "Y", direction: "out", netId: null, value: "-" },
  ],
};

const wireNet: ObjectTreeNet = {
  id: "w1",
  name: "data",
  value: "1",
  connectionCount: 2,
  source: "wire",
};

describe("objectTreePanelModel", () => {
  it("copies English and Portuguese ports", () => {
    expect(objectTreeCopy("en").objects).toBe("Circuit objects");
    expect(objectTreeCopy("pt-BR").objects).toBe("Objetos do circuito");
    expect(pinDirectionLabel("in", objectTreeCopy("en"))).toBe("input");
    expect(pinDirectionLabel("inout", objectTreeCopy("pt-BR"))).toBe("bidirecional");
  });

  it("flattens expanded components, pins, and nets", () => {
    const collapsed = flattenObjectTreeRows([andGate], [wireNet], new Set());
    expect(collapsed.map((r) => r.kind)).toEqual(["component", "section", "net"]);
    const open = flattenObjectTreeRows([andGate], [wireNet], new Set(["c1"]));
    expect(open.map((r) => r.key)).toEqual([
      "component:c1",
      "pin:c1.a",
      "pin:c1.y",
      "section:nets",
      "net:w1",
    ]);
    expect(connectedPinCount(andGate)).toBe(1);
  });

  it("virtualizes rows and computes focus scroll", () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ key: `k${i}` }));
    const visible = visibleObjectTreeRows(rows, TREE_ROW_HEIGHT * 6);
    expect(visible[0]?.index).toBe(2);
    expect(visible.at(-1)?.index).toBeLessThan(20);
    expect(scrollTopForFocus(0, 0)).toBeNull();
    expect(scrollTopForFocus(18, 0)).toBeGreaterThan(0);
    expect(TREE_VIEWPORT_HEIGHT).toBe(396);
  });

  it("toggles expansion, announces selection, and moves focus", () => {
    const copy = objectTreeCopy("en");
    expect(nextExpandedSet(new Set(), "c1").expanded).toBe(true);
    expect(nextExpandedSet(new Set(["c1"]), "c1").expanded).toBe(false);
    expect(toggleAnnouncement(andGate, true, copy)).toContain("Expanded Gate A");
    expect(selectionAnnouncement({ kind: "component", component: andGate }, copy)).toContain(
      "Selected Gate A, AND",
    );
    expect(selectionAnnouncement({ kind: "net", net: wireNet }, copy)).toContain(
      "Selected net data",
    );
    expect(nextTreeFocusIndex("root", [{ key: "component:c1" }], "ArrowDown")).toBe(0);
    expect(nextTreeFocusIndex("component:c1", [{ key: "component:c1" }], "Home")).toBe(-1);
    expect(nextTreeFocusIndex("root", [{ key: "component:c1" }], "End")).toBe(0);
    expect(rowSelector("root")).toEqual({ root: true });
    expect(rowSelector("component:c1")).toEqual({ attribute: "data-object-component", id: "c1" });
    expect(objectTreeRowTabIndex("root", "root")).toBe(0);
    expect(objectTreeRowTabIndex("root", "component:c1")).toBe(-1);
    expect(objectTreeHierarchyPath(["A", "B"])).toBe("A / B");
    expect(objectTreeVirtualHeight(2)).toBe(TREE_ROW_HEIGHT * 2);
  });

  it("does not announce known port counts while a referenced interface is unavailable", () => {
    const unavailable: ObjectTreeComponent = {
      ...andGate,
      hierarchyRef: "child",
      interfaceUnavailable: true,
      pins: [],
    };
    for (const locale of ["en", "pt-BR"] as const) {
      const copy = objectTreeCopy(locale);
      const selected = selectionAnnouncement({ kind: "component", component: unavailable }, copy);
      expect(selected).toContain(copy.interfaceUnavailable.toLowerCase());
      expect(selected).not.toContain("0");
      expect(toggleAnnouncement(unavailable, true, copy)).toContain(copy.interfaceUnavailable);
    }
  });
});
