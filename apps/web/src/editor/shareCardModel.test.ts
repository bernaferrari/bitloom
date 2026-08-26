import { describe, expect, it } from "vitest";
import { t } from "../lib/i18n";
import {
  IMPORT_CLASS_ORDER,
  clipboardShareText,
  hasSystemShare,
  importClassSummary,
  importErrorMessage,
  importReportHeadline,
  runShareExport,
  shareCardLine,
  shareCardVisible,
  shareCopyFlashMs,
  shareExportAttr,
  visibleShareExports,
} from "./shareCardModel";
import {
  copyActionStatus,
  importCircLabel,
  importClassLabel,
  shareOfflineHint,
} from "./shareCardCopy";

describe("share card model — export and import ports", () => {
  it("keeps the classification order and summarizes known then unknown classes", () => {
    expect([...IMPORT_CLASS_ORDER]).toEqual([
      "exact",
      "equivalent",
      "approximated",
      "opaque_preserved",
      "unsupported",
    ]);
    expect(
      importClassSummary(
        [
          { classification: "unsupported" },
          { classification: "exact" },
          { classification: "exact" },
          { classification: "custom" },
        ],
        "en",
      ),
    ).toBe(
      `${t("share.classExact", "en")} 2 · ${t("share.classUnsupported", "en")} 1 · custom 1`,
    );
  });

  it("builds the card line, clipboard payload, and report headline", () => {
    const line = shareCardLine("Proj", "Top", 3, 7, "en");
    expect(line).toBe(
      t("share.cardLine", "en")
        .replace("{project}", "Proj")
        .replace("{circuit}", "Top")
        .replace("{parts}", "3")
        .replace("{wires}", "7"),
    );
    expect(clipboardShareText(line, "https://example.test/app")).toBe(
      `${line}\nhttps://example.test/app`,
    );
    expect(
      importReportHeadline(
        { ok: true, profile: "subset", items: [], placeables: [{ id: "a" }, { id: "b" }] },
        "en",
      ),
    ).toBe(
      `${t("share.importReport", "en")} · subset · ${t("share.ok", "en")} · ${t("share.placeCount", "en").replace("{n}", "2")}`,
    );
    expect(
      importReportHeadline({ ok: false, profile: "full", items: [], placeables: [] }, "en"),
    ).toBe(`${t("share.importReport", "en")} · full · ${t("share.errors", "en")}`);
  });

  it("maps export visibility, system-share, and import errors", () => {
    expect(visibleShareExports({ svg: false, verilog: false }).map((a) => a.kind)).toEqual([
      "png",
      "git",
      "vhdl",
    ]);
    expect(visibleShareExports({ svg: true, verilog: true }).map((a) => a.kind)).toEqual([
      "png",
      "svg",
      "git",
      "vhdl",
      "verilog",
    ]);
    expect(hasSystemShare({ share: () => undefined })).toBe(true);
    expect(hasSystemShare({})).toBe(false);
    expect(importErrorMessage(new Error("boom"))).toBe("boom");
    expect(importErrorMessage("nope")).toBe("nope");
  });
});

describe("share card copy", () => {
  it("keeps class labels, copy status, import CTA, and offline fallback", () => {
    expect(importClassLabel("exact", "en")).toBe(t("share.classExact", "en"));
    expect(importClassLabel("equivalent", "en")).toBe(t("share.classEquivalent", "en"));
    expect(importClassLabel("approximated", "en")).toBe(t("share.classApproximated", "en"));
    expect(importClassLabel("opaque_preserved", "en")).toBe(t("share.classOpaque", "en"));
    expect(importClassLabel("unsupported", "pt-BR")).toBe(t("share.classUnsupported", "pt-BR"));
    expect(importClassLabel("other", "en")).toBe("other");
    expect(copyActionStatus(true, "share.fmtTxt", "en")).toBe(t("share.copied", "en"));
    expect(copyActionStatus(false, "share.fmtJson", "en")).toBe(t("share.fmtJson", "en"));
    expect(importCircLabel(true, "en")).toBe(t("share.scanning", "en"));
    expect(importCircLabel(false, "en")).toBe(t("share.importCirc", "en"));
    expect(shareOfflineHint(undefined, "en")).toBe(t("share.localFirst", "en"));
    expect(shareOfflineHint("Steam later", "en")).toBe("Steam later");
  });
});

describe("share card leftovers", () => {
  it("keeps visibility, copy flash, export attrs, and export dispatch", () => {
    expect(shareCardVisible(undefined)).toBe(true);
    expect(shareCardVisible(false)).toBe(false);
    expect(shareCopyFlashMs()).toBe(1600);
    expect(shareExportAttr("data-share-export-png")).toEqual({ "data-share-export-png": "" });
    const calls: string[] = [];
    runShareExport("git", {
      onExportPng: () => calls.push("png"),
      onExportGit: () => calls.push("git"),
      onExportVhdl: () => calls.push("vhdl"),
    });
    expect(calls).toEqual(["git"]);
  });
});
