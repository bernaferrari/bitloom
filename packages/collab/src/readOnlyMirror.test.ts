import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createReadOnlyDocumentMirror } from "./readOnlyMirror";

describe("read-only document mirror", () => {
  it("replaces the visible document after remote state and rolls local mutation back synchronously", () => {
    const authoritative = new Y.Doc();
    authoritative.getMap("circuit").set("name", "canonical");
    const replacements: Y.Doc[] = [];
    const mirror = createReadOnlyDocumentMirror(authoritative, (document) =>
      replacements.push(document),
    );
    expect(mirror.getDocument().getMap("circuit").get("name")).toBe("canonical");

    const contaminated = mirror.getDocument();
    contaminated.getMap("circuit").set("name", "forged");
    expect(mirror.getDocument()).not.toBe(contaminated);
    expect(mirror.getDocument().getMap("circuit").get("name")).toBe("canonical");

    authoritative.getMap("circuit").set("name", "remote update");
    expect(mirror.getDocument().getMap("circuit").get("name")).toBe("remote update");
    expect(replacements.length).toBe(3);
    mirror.destroy();
  });
});
