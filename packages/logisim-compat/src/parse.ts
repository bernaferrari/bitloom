/**
 * Secure Logisim .circ XML parse shell.
 * Clean-room: format knowledge only — no Logisim-evolution source.
 */

export type ImportClass =
  | "exact"
  | "equivalent"
  | "approximated"
  | "opaque_preserved"
  | "unsupported";

export type ImportItem = {
  kind: string;
  name: string;
  classification: ImportClass;
  /** Stable clean-room provenance for reviewable imports. */
  source?: {
    tag: string;
    ordinal: number;
    attributes: Record<string, string>;
  };
  detail?: string;
  /** Studio type id when mappable */
  typeId?: string;
  x?: number;
  y?: number;
  label?: string;
  points?: number[];
};

export type ImportReport = {
  ok: boolean;
  profile: "classic" | "evolution" | "unknown";
  items: ImportItem[];
  warnings: string[];
  errors: string[];
  preservedUnknownXml: string[];
  /** Objects safe to place on the board (mapped only). */
  placeables: ImportItem[];
};

export type ParseLimits = {
  maxBytes: number;
  maxElements: number;
};

const DEFAULT_LIMITS: ParseLimits = {
  maxBytes: 2_000_000,
  maxElements: 50_000,
};

/** Independent Logisim display-name → Studio typeId map (datasheet/format knowledge). */
const NAME_TO_TYPE: Record<string, { typeId: string; classification: ImportClass }> = {
  pin: { typeId: "C-INPUT", classification: "equivalent" },
  "input pin": { typeId: "C-INPUT", classification: "equivalent" },
  "output pin": { typeId: "C-OUTPUT", classification: "equivalent" },
  "and gate": { typeId: "C-AND", classification: "equivalent" },
  and: { typeId: "C-AND", classification: "equivalent" },
  "or gate": { typeId: "C-OR", classification: "equivalent" },
  or: { typeId: "C-OR", classification: "equivalent" },
  "not gate": { typeId: "C-NOT", classification: "equivalent" },
  not: { typeId: "C-NOT", classification: "equivalent" },
  inverter: { typeId: "C-NOT", classification: "equivalent" },
  "xor gate": { typeId: "C-XOR", classification: "equivalent" },
  xor: { typeId: "C-XOR", classification: "equivalent" },
  "nand gate": { typeId: "C-NAND", classification: "equivalent" },
  nand: { typeId: "C-NAND", classification: "equivalent" },
  "nor gate": { typeId: "C-NOR", classification: "equivalent" },
  nor: { typeId: "C-NOR", classification: "equivalent" },
  "xnor gate": { typeId: "C-XNOR", classification: "equivalent" },
  xnor: { typeId: "C-XNOR", classification: "equivalent" },
  clock: { typeId: "C-CLOCK", classification: "equivalent" },
  led: { typeId: "C-LED", classification: "equivalent" },
  
  constant: { typeId: "C-INPUT", classification: "approximated" },
  probe: { typeId: "C-PROBE", classification: "equivalent" },
  register: { typeId: "C-REGISTER", classification: "equivalent" },
  "d flip-flop": { typeId: "C-REGISTER", classification: "approximated" },
  "t flip-flop": { typeId: "C-REGISTER", classification: "approximated" },
  multiplexer: { typeId: "C-MUX2", classification: "equivalent" },
  mux: { typeId: "C-MUX2", classification: "equivalent" },
  "2-to-1 multiplexer": { typeId: "C-MUX2", classification: "equivalent" },
};

/** Reject XXE-ish constructs and oversized payloads before DOM parse. */
export function sanitizeCircXml(xml: string, limits: ParseLimits = DEFAULT_LIMITS): string {
  if (xml.length > limits.maxBytes) {
    throw new Error(`circ exceeds maxBytes ${limits.maxBytes}`);
  }
  if (/<!DOCTYPE/i.test(xml) || /<!ENTITY/i.test(xml)) {
    throw new Error("DOCTYPE/ENTITY declarations are not allowed");
  }
  if (/SYSTEM\s+["']/i.test(xml)) {
    throw new Error("external SYSTEM identifiers are not allowed");
  }
  return xml;
}

function parseLoc(raw: string | null | undefined): { x: number; y: number } | null {
  if (!raw) return null;
  const m = /\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/.exec(raw);
  if (!m) return null;
  return { x: Number(m[1]), y: Number(m[2]) };
}

function mapCompName(name: string): { typeId: string; classification: ImportClass } | null {
  const key = name.trim().toLowerCase();
  if (NAME_TO_TYPE[key]) return NAME_TO_TYPE[key]!;
  // fuzzy
  for (const [k, v] of Object.entries(NAME_TO_TYPE)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return null;
}

function sourceMetadata(el: Element, ordinal: number): NonNullable<ImportItem["source"]> {
  const attributes: Record<string, string> = {};
  for (const attribute of Array.from(el.attributes).slice(0, 32)) {
    attributes[attribute.name] = attribute.value.slice(0, 512);
  }
  return { tag: el.tagName, ordinal, attributes };
}

export function parseCircXml(xml: string, limits?: ParseLimits): ImportReport {
  const warnings: string[] = [];
  const errors: string[] = [];
  const items: ImportItem[] = [];
  const preservedUnknownXml: string[] = [];
  const placeables: ImportItem[] = [];

  let safe: string;
  try {
    safe = sanitizeCircXml(xml, limits);
  } catch (e) {
    return {
      ok: false,
      profile: "unknown",
      items,
      warnings,
      errors: [e instanceof Error ? e.message : String(e)],
      preservedUnknownXml,
      placeables,
    };
  }

  const profile = safe.includes("com.cburch.logisim") || safe.includes("logisim-evolution")
    ? "evolution"
    : safe.includes("project") || safe.includes("circuit")
      ? "classic"
      : "unknown";

  // Structured extract when DOM available
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(safe, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) {
      errors.push("XML parse error");
    } else {
      const root = doc.documentElement;
      if (!root || !/project|circuit/i.test(root.tagName)) {
        // still allow circuit-only roots
        if (!doc.querySelector("project, circuit, Project, Circuit")) {
          errors.push("missing project/circuit root");
        }
      }

      const circuits = Array.from(doc.querySelectorAll("circuit, Circuit"));
      circuits.forEach((el, index) => {
        const name = el.getAttribute("name") || el.getAttribute("Name") || (index === 0 ? "main" : `circuit-${index}`);
        items.push({
          kind: "circuit",
          name,
          classification: "exact",
          source: sourceMetadata(el, index),
        });
      });
      const comps = Array.from(doc.querySelectorAll("comp, component, Comp, Component"));
      let componentOrdinal = 0;
      if (comps.length > (limits?.maxElements ?? DEFAULT_LIMITS.maxElements)) {
        return {
          ok: false,
          profile,
          items,
          warnings,
          errors: ["too many elements"],
          preservedUnknownXml,
          placeables,
        };
      }

      for (const el of comps) {
        const name = el.getAttribute("name") || el.getAttribute("Name") || "comp";
        const loc = parseLoc(el.getAttribute("loc") || el.getAttribute("Loc"));
        let mapped = mapCompName(name);
        // Logisim Pin direction via nested a name=output
        if (mapped && (name.toLowerCase() === "pin" || name.toLowerCase().includes("pin"))) {
          let isOut = false;
          for (const a of Array.from(el.querySelectorAll("a, A"))) {
            const an = (a.getAttribute("name") || "").toLowerCase();
            const av = (a.getAttribute("val") || a.textContent || "").toLowerCase();
            if (an === "output" && (av === "true" || av === "1")) isOut = true;
          }
          if (isOut) mapped = { typeId: "C-OUTPUT", classification: "equivalent" };
        }
        // facing / label attrs common in logisim
        let label: string | undefined;
        for (const a of Array.from(el.querySelectorAll("a, A"))) {
          const an = (a.getAttribute("name") || "").toLowerCase();
          if (an === "label") label = a.getAttribute("val") || a.textContent || undefined;
        }
        if (mapped && loc) {
          const item: ImportItem = {
            kind: "component",
            name,
            classification: mapped.classification,
            source: sourceMetadata(el, componentOrdinal++),
            typeId: mapped.typeId,
            x: loc.x,
            y: loc.y,
            detail: `→ ${mapped.typeId}`,
          };
          if (label !== undefined) item.label = label;
          items.push(item);
          placeables.push(item);
        } else if (mapped) {
          items.push({
            kind: "component",
            name,
            classification: "approximated",
            source: sourceMetadata(el, componentOrdinal++),
            typeId: mapped.typeId,
            detail: "missing loc — not placed",
          });
          warnings.push(`${name}: mapped but missing loc`);
        } else {
          const item: ImportItem = {
            kind: "component",
            name,
            classification: "unsupported",
            source: sourceMetadata(el, componentOrdinal++),
            detail: "no independent Studio mapping yet",
          };
          if (loc) {
            item.x = loc.x;
            item.y = loc.y;
          }
          items.push(item);
          preservedUnknownXml.push(name);
        }
      }

      const wires = Array.from(doc.querySelectorAll("wire, Wire"));
      for (const [wireOrdinal, el] of wires.entries()) {
        const from = parseLoc(el.getAttribute("from") || el.getAttribute("From"));
        const to = parseLoc(el.getAttribute("to") || el.getAttribute("To"));
        if (from && to) {
          const item: ImportItem = {
            kind: "wire",
            name: "wire",
            classification: "exact",
            source: sourceMetadata(el, wireOrdinal),
            points: [from.x, from.y, to.x, to.y],
          };
          items.push(item);
          placeables.push(item);
        } else {
          items.push({ kind: "wire", name: "wire", classification: "opaque_preserved", source: sourceMetadata(el, wireOrdinal), detail: "bad endpoints" });
          warnings.push("wire missing from/to");
        }
      }

      // unknown top-level-ish tags under circuit
      for (const el of Array.from(doc.querySelectorAll("circuit > *, Circuit > *"))) {
        const tag = el.tagName.toLowerCase();
        if (["comp", "component", "wire", "a", "appear", "bounds"].includes(tag)) continue;
        if (!preservedUnknownXml.includes(tag)) {
          preservedUnknownXml.push(tag);
          items.push({ kind: "unknown", name: tag, classification: "opaque_preserved" });
        }
      }

    }
  } else {
    // Node/test fallback — tag scan only
    const tagNames = extractTagNames(safe);
    if (tagNames.length > (limits?.maxElements ?? DEFAULT_LIMITS.maxElements)) {
      return {
        ok: false,
        profile: "unknown",
        items,
        warnings,
        errors: ["too many elements"],
        preservedUnknownXml,
        placeables,
      };
    }
    if (!tagNames.some((t) => t === "project" || t === "circuit")) {
      errors.push("missing project/circuit root");
    }
    // Pull name="…" from <comp> tags so Node tests can assert mappings without DOMParser.
    const compNameRe = /<(?:comp|component)\b[^>]*\bname\s*=\s*["']([^"']+)["'][^>]*>/gi;
    let cm: RegExpExecArray | null;
    while ((cm = compNameRe.exec(safe)) !== null) {
      const name = cm[1] || "comp";
      const mapped = mapCompName(name);
      const locRe = /\bloc\s*=\s*["']([^"']+)["']/i.exec(cm[0] || "");
      const loc = parseLoc(locRe?.[1]);
      if (mapped) {
        const item = {
          kind: "component",
          name,
          classification: mapped.classification,
          typeId: mapped.typeId,
          detail: "mapped via independent component registry (node fallback)",
          ...(loc ? { x: loc.x, y: loc.y } : {}),
        };
        items.push(item);
        placeables.push(item);
      } else {
        items.push({
          kind: "component",
          name,
          classification: "unsupported",
          detail: "unmapped component name (node fallback)",
        });
        preservedUnknownXml.push(name);
      }
    }
    for (const tag of tagNames) {
      if (tag === "comp" || tag === "component") {
        // names already extracted above
        continue;
      } else if (tag === "wire") {
        items.push({ kind: "wire", name: "wire", classification: "exact" });
      } else if (tag === "circuit") {
        items.push({ kind: "circuit", name: "circuit", classification: "exact" });
      } else if (!["project", "lib", "main", "toolbar", "mapper", "a", "appear", "bounds"].includes(tag)) {
        preservedUnknownXml.push(tag);
        items.push({ kind: "unknown", name: tag, classification: "opaque_preserved" });
      }
    }
  }

  if (preservedUnknownXml.length) {
    warnings.push(`${[...new Set(preservedUnknownXml)].length} unknown/unsupported type(s) preserved`);
  }

  return {
    ok: errors.length === 0,
    profile,
    items,
    warnings,
    errors,
    preservedUnknownXml: [...new Set(preservedUnknownXml)],
    placeables,
  };
}

function extractTagNames(xml: string): string[] {
  const re = /<\/?([A-Za-z_][\w:.-]*)\b/g;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const name = m[1]!.toLowerCase();
    if (!m[0]!.startsWith("</")) out.push(name);
  }
  return out;
}
