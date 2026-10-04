import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDesktopBridge } from "./desktop";

let chooser: HTMLInputElement;
beforeEach(() => {
  vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {
    chooser = document.querySelector<HTMLInputElement>("input[type='file']")!;
  });
});

afterEach(() => {
  document.querySelectorAll("input[type='file']").forEach((input) => input.remove());
  vi.restoreAllMocks();
});

function selectFile(read: () => Promise<string>) {
  const file = new File(["circuit"], "lesson.circ", { type: "text/xml" });
  Object.defineProperty(file, "text", { value: read });
  Object.defineProperty(chooser, "files", { configurable: true, value: [file] });
  chooser.dispatchEvent(new Event("change"));
}

describe("browser file chooser bridge", () => {
  it("cleans up if the browser cannot open its chooser", async () => {
    vi.mocked(HTMLInputElement.prototype.click).mockImplementationOnce(() => {
      throw new Error("Chooser unavailable");
    });
    const opening = getDesktopBridge()!.openFile!();
    await expect(opening).rejects.toThrow("Chooser unavailable");
    expect(document.querySelector("input[type='file']")).toBeNull();
  });

  it("resolves null when the native chooser is cancelled and removes its temporary input", async () => {
    const opening = getDesktopBridge()!.openFile!({ accept: ".circ,.xml" });
    expect(chooser.accept).toBe(".circ,.xml");
    expect(chooser.isConnected).toBe(true);
    expect(chooser.hidden).toBe(true);
    chooser.dispatchEvent(new Event("cancel"));
    await expect(opening).resolves.toBeNull();
    expect(chooser.isConnected).toBe(false);
    expect(chooser.onchange).toBeNull();
    expect(chooser.oncancel).toBeNull();
  });

  it("rejects a file read failure so the importing UI can recover", async () => {
    const opening = getDesktopBridge()!.openFile!();
    const assertion = expect(opening).rejects.toThrow("Read failed");
    selectFile(() => Promise.reject(new Error("Read failed")));
    await assertion;
    expect(chooser.isConnected).toBe(false);
    expect(chooser.onchange).toBeNull();
  });

  it("reads the selected file once and cleans up after success", async () => {
    const opening = getDesktopBridge()!.openFile!();
    const read = vi.fn().mockResolvedValue("<circuit />");
    selectFile(read);
    await expect(opening).resolves.toEqual({ name: "lesson.circ", data: "<circuit />" });
    expect(read).toHaveBeenCalledOnce();
    expect(chooser.isConnected).toBe(false);
    expect(chooser.onchange).toBeNull();
  });

  it("resolves a selection with no file as cancellation", async () => {
    const opening = getDesktopBridge()!.openFile!();
    chooser.dispatchEvent(new Event("change"));
    await expect(opening).resolves.toBeNull();
    expect(chooser.onchange).toBeNull();
  });
});
