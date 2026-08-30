import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { exportLogisimProject } from "./export";
import { parseCircXml } from "./parse";
import { parseLogisimProject } from "./project";

type CorpusFile = Readonly<{
  id: string;
  path: string;
  sha256: string;
  expectedImportClass: "supported" | "mixed" | "unsupported";
  expectedRoundTrip: "exact" | "reject";
  blockingConstructs: readonly string[];
}>;

type CorpusManifest = Readonly<{ schemaVersion: number; files: readonly CorpusFile[] }>;

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../../..");
const manifest = JSON.parse(
  readFileSync(join(root, "test-vectors/logisim/real-corpus/manifest.json"), "utf8"),
) as CorpusManifest;

function classify(xml: string): "supported" | "mixed" | "unsupported" {
  const report = parseCircXml(xml);
  if (!report.ok) return "unsupported";
  const hasSupported = report.items.some((item) =>
    ["exact", "equivalent"].includes(item.classification),
  );
  const hasBlocking = report.items.some((item) =>
    ["unsupported", "opaque_preserved", "approximated"].includes(item.classification),
  );
  if (hasSupported && !hasBlocking) return "supported";
  if (hasSupported) return "mixed";
  return "unsupported";
}

describe("redistributable real-project Logisim corpus", () => {
  it("pins immutable source files and license metadata", () => {
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.files.length).toBeGreaterThanOrEqual(5);
    for (const entry of manifest.files) {
      const bytes = readFileSync(join(root, entry.path));
      expect(createHash("sha256").update(bytes).digest("hex"), entry.id).toBe(entry.sha256);
    }
    expect(
      readFileSync(
        join(
          root,
          "test-vectors/logisim/real-corpus/nishatrhythm-Digital-Logic-Design-Lab/LICENSE",
        ),
        "utf8",
      ),
    ).toContain("MIT License");
  });

  it("measures every real project and refuses silent loss", () => {
    for (const entry of manifest.files) {
      const xml = readFileSync(join(root, entry.path), "utf8");
      expect(classify(xml), entry.id).toBe(entry.expectedImportClass);
      const parsed = parseLogisimProject(xml);
      expect(parsed.ok, entry.id).toBe(true);
      if (!parsed.ok) continue;
      const exported = exportLogisimProject(parsed.project);
      expect(exported.ok, entry.id).toBe(entry.expectedRoundTrip === "exact");
      if (entry.expectedRoundTrip === "reject" && !exported.ok) {
        expect(exported.issues.length, entry.id).toBeGreaterThan(0);
        expect(
          exported.issues.some((issue) =>
            entry.blockingConstructs.some((construct) => issue.message.includes(construct)),
          ),
          entry.id,
        ).toBe(true);
      }
    }
  });
});
