import { describe, expect, it } from "vitest";
import {
  decideReleaseUpdate,
  selectRollbackManifest,
  validateReleaseManifest,
  type DesktopReleaseManifest,
} from "../electron/updatePolicy";

const file = { path: "app.asar", bytes: 4, sha256: "a".repeat(64) };
const manifest = (version: string, commit = version): DesktopReleaseManifest => ({
  format: 1,
  product: "signal-foundry",
  version,
  commit,
  schemaGate: "project-model-v1",
  files: [file],
});

describe("desktop release update policy", () => {
  it("validates content-addressed manifests and rejects duplicate paths", () => {
    expect(validateReleaseManifest(manifest("1.0.0"))).toBe(true);
    expect(validateReleaseManifest({ ...manifest("1.0.0"), files: [file, file] })).toBe(false);
    expect(
      validateReleaseManifest({ ...manifest("1.0.0"), files: [{ ...file, sha256: "bad" }] }),
    ).toBe(false);
  });

  it("applies a different compatible release and rejects schema drift", () => {
    expect(decideReleaseUpdate(manifest("1.0.0"), manifest("1.1.0"), 1)).toEqual({
      action: "apply",
      reason: "compatible",
    });
    expect(
      decideReleaseUpdate(
        manifest("1.0.0"),
        { ...manifest("2.0.0"), schemaGate: "project-model-v2" },
        1,
      ),
    ).toEqual({
      action: "reject",
      reason: "invalid-manifest",
    });
    expect(decideReleaseUpdate(manifest("1.0.0"), manifest("1.0.0"), 1)).toEqual({
      action: "reject",
      reason: "same-version",
    });
  });

  it("selects the last valid known-good rollback candidate", () => {
    expect(
      selectRollbackManifest(manifest("2.0.0"), [
        null,
        manifest("1.0.0"),
        { bad: true },
        manifest("1.5.0"),
      ])?.version,
    ).toBe("1.5.0");
    expect(selectRollbackManifest(manifest("1.0.0"), [manifest("1.0.0")])).toBeNull();
  });
});
