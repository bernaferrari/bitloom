import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomeRecoveryCenter } from "./HomeRecoveryCenter";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function chooseBackup(input: HTMLInputElement) {
  const file = new File(["backup"], "my-backup.json", { type: "application/json" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve("backup") });
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("HomeRecoveryCenter", () => {
  it("announces restore work and permits the same file to be retried after a failure", async () => {
    let rejectImport!: (error: Error) => void;
    const importing = new Promise<void>((_resolve, reject) => {
      rejectImport = reject;
    });
    const onImportText = vi.fn().mockReturnValueOnce(importing).mockResolvedValueOnce(undefined);
    const reset = vi.fn();
    rendered = renderSolid(() => (
      <HomeRecoveryCenter
        locale="en"
        hidden={false}
        onExport={() => undefined}
        onImportText={onImportText}
        onResetProgress={reset}
        onResetAll={reset}
      />
    ));
    const surface = rendered.container;
    const fileInput = surface.querySelector<HTMLInputElement>("input[type='file']")!;
    const restoreButton = surface.querySelector<HTMLButtonElement>("[data-backup-import]")!;
    chooseBackup(fileInput);
    await vi.waitFor(() => expect(onImportText).toHaveBeenCalledWith("backup"));
    expect(restoreButton.disabled).toBe(true);
    expect(surface.querySelector("[data-home-backup]")?.getAttribute("aria-busy")).toBe("true");
    const resetButton = surface.querySelector<HTMLButtonElement>("[data-reset-progress-btn]")!;
    resetButton.click();
    expect(reset).not.toHaveBeenCalled();
    rejectImport(new Error("Invalid backup"));
    await vi.waitFor(() =>
      expect(surface.querySelector("[role='alert']")?.textContent).toContain(
        "Choose a valid backup",
      ),
    );
    expect(restoreButton.disabled).toBe(false);
    expect(fileInput.value).toBe("");
    chooseBackup(fileInput);
    await vi.waitFor(() =>
      expect(surface.querySelector("[data-recovery-status]")?.textContent).toBe("Backup restored."),
    );
    expect(onImportText).toHaveBeenCalledTimes(2);
    expect(fileInput.value).toBe("");
  });

  it("gives download failure and recovery feedback without invoking reset actions", async () => {
    const onExport = vi
      .fn()
      .mockRejectedValueOnce(new Error("Unavailable"))
      .mockResolvedValueOnce(undefined);
    const reset = vi.fn();
    rendered = renderSolid(() => (
      <HomeRecoveryCenter
        locale="pt-BR"
        hidden={false}
        onExport={onExport}
        onImportText={() => undefined}
        onResetProgress={reset}
        onResetAll={reset}
      />
    ));
    const button = rendered.container.querySelector<HTMLButtonElement>("[data-backup-export]")!;
    button.click();
    await vi.waitFor(() =>
      expect(rendered?.container.querySelector("[role='alert']")?.textContent).toContain(
        "Tente novamente",
      ),
    );
    expect(button.disabled).toBe(false);
    button.click();
    await vi.waitFor(() =>
      expect(rendered?.container.querySelector("[data-recovery-status]")?.textContent).toContain(
        "Download iniciado",
      ),
    );
    expect(reset).not.toHaveBeenCalled();
    expect(rendered.container.querySelector<HTMLDetailsElement>(".cs-recovery-danger")?.open).toBe(
      false,
    );
  });
});
