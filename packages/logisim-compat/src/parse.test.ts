import { describe, expect, it } from "vitest";
import { parseCircXml, sanitizeCircXml } from "./parse";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <circuit name="main">
    <wire from="(10,10)" to="(80,10)"/>
    <comp lib="0" loc="(10,10)" name="Pin"/>
    <comp lib="0" loc="(80,10)" name="NOT Gate"/>
    <comp lib="0" loc="(40,40)" name="AND Gate"/>
    <custom-foo bar="1"/>
  </circuit>
</project>`;

describe("secure circ parse", () => {
  it("rejects DOCTYPE", () => {
    expect(() =>
      sanitizeCircXml(`<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><project/>`),
    ).toThrow(/DOCTYPE|ENTITY/);
  });

  it("rejects ENTITY without doctype wrapper", () => {
    expect(() =>
      sanitizeCircXml(`<?xml version="1.0"?><!ENTITY xxe SYSTEM "file:///etc/passwd"><project/>`),
    ).toThrow(/ENTITY|DOCTYPE/);
  });

  it("rejects oversized payloads", () => {
    const huge = `<?xml version="1.0"?><project>${"a".repeat(2_000_001)}</project>`;
    expect(() => sanitizeCircXml(huge)).toThrow(/size|byte|limit|large|max/i);
  });

  it("classifies sample without silent loss", () => {
    const report = parseCircXml(SAMPLE);
    expect(report.ok).toBe(true);
    expect(report.items.some((i) => i.kind === "wire")).toBe(true);
    expect(
      report.items.some(
        (i) => i.classification === "opaque_preserved" || i.classification === "unsupported",
      ),
    ).toBe(true);
    // custom-foo must appear as classified item — nothing silent
    expect(
      report.items.some((i) =>
        /custom|foo|unknown|opaque|unsupported/i.test(i.kind + (i.name ?? "")),
      ),
    ).toBe(true);
    expect(report.placeables).toBeDefined();
  });

  it("maps Pin/NOT/AND with coords", () => {
    const report = parseCircXml(SAMPLE);
    expect(report.placeables.some((p) => p.typeId === "C-INPUT")).toBe(true);
    expect(report.placeables.some((p) => p.typeId === "C-NOT")).toBe(true);
    expect(report.placeables.some((p) => p.typeId === "C-AND")).toBe(true);
    expect(report.placeables.some((p) => p.kind === "wire" && p.points?.length === 4)).toBe(true);
  });

  it("preserves unknown attributes in report warnings or items", () => {
    const report = parseCircXml(SAMPLE);
    // either warnings, preservedUnknownXml, or opaque items
    const preserved =
      (report.preservedUnknownXml && report.preservedUnknownXml.length > 0) ||
      report.items.some(
        (i) => i.classification === "opaque_preserved" || i.classification === "unsupported",
      ) ||
      report.warnings.length > 0;
    expect(preserved).toBe(true);
  });
});

it("maps OR/XOR/LED placeables", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project source="3.0.0" version="1.0">
  <circuit name="main">
    <comp lib="0" loc="(20,20)" name="OR Gate"/>
    <comp lib="0" loc="(60,20)" name="XOR Gate"/>
    <comp lib="0" loc="(100,20)" name="LED"/>
  </circuit>
</project>`;
  const report = parseCircXml(xml);
  expect(report.ok).toBe(true);
  expect(report.placeables.some((p) => p.typeId === "C-OR")).toBe(true);
  expect(report.placeables.some((p) => p.typeId === "C-XOR")).toBe(true);
  expect(report.items.some((i) => /led/i.test(i.name))).toBe(true);
});

it("maps XNOR as equivalent C-XNOR", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project source="3.0.0" version="1.0">
  <circuit name="main">
    <comp lib="0" loc="(20,20)" name="XNOR Gate"/>
  </circuit>
</project>`;
  const report = parseCircXml(xml);
  expect(report.ok).toBe(true);
  const item =
    report.placeables.find((p) => p.typeId === "C-XNOR") ??
    report.items.find((i) => i.typeId === "C-XNOR");
  expect(item).toBeTruthy();
  expect(item?.classification).toBe("equivalent");
  expect(item?.name).toMatch(/xnor/i);
});

it("maps an even-split Splitter as equivalent C-SPLITTER", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <circuit name="main">
    <comp lib="0" loc="(80,10)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="4"/><a name="appear" val="left"/></comp>
  </circuit>
</project>`;
  const report = parseCircXml(xml);
  expect(report.ok).toBe(true);
  const item = report.items.find((i) => i.typeId === "C-SPLITTER");
  expect(item?.classification).toBe("equivalent");
  // Appearance is geometry only: ignored semantically, preserved verbatim.
  expect(item?.source?.attributes.appear).toBe("left");
});

it("keeps non-even and overridden Splitter distributions unsupported", () => {
  const uneven = parseCircXml(`<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0"><circuit name="main">
  <comp lib="0" loc="(80,10)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="6"/></comp>
</circuit></project>`);
  expect(uneven.ok).toBe(true);
  expect(uneven.items.find((i) => /splitter/i.test(i.name))?.classification).toBe("unsupported");

  const overridden = parseCircXml(`<?xml version="1.0" encoding="UTF-8"?>
<project source="logisim-evolution" version="1.0"><circuit name="main">
  <comp lib="0" loc="(80,10)" name="Splitter"><a name="fanout" val="2"/><a name="bitwidth" val="4"/><a name="bit1" val="1"/></comp>
</circuit></project>`);
  expect(overridden.ok).toBe(true);
  expect(overridden.items.find((i) => /splitter/i.test(i.name))?.classification).toBe(
    "unsupported",
  );
});

it("maps zero and sign Bit Extenders as equivalent and keeps one-fill unsupported", () => {
  const base = `<comp lib="0" loc="(80,10)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/>`;
  for (const [label, tail] of [
    ["zero", `</comp>`],
    ["sign", `<a name="extend_type" val="sign"/></comp>`],
  ] as const) {
    const report = parseCircXml(`<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0"><circuit name="main">${base}${tail}</circuit></project>`);
    expect(report.ok, label).toBe(true);
    const item = report.items.find((i) => i.typeId === "C-BITEXTENDER");
    expect(item?.classification, label).toBe("equivalent");
  }

  const oneFill = parseCircXml(`<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0"><circuit name="main">
  <comp lib="0" loc="(80,10)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/><a name="extend_type" val="one"/></comp>
</circuit></project>`);
  expect(oneFill.ok).toBe(true);
  expect(oneFill.items.find((i) => /bit extender/i.test(i.name))?.classification).toBe(
    "unsupported",
  );
});
