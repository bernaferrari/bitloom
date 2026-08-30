import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WorkspaceStateBar } from "./WorkspaceStateBar";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WorkspaceStateBar", () => {
  it("renders a real loading boundary and retries persistence errors", () => {
    const retry = vi.fn();
    const backup = vi.fn();
    rendered = renderSolid(() => (
      <WorkspaceStateBar
        locale="en"
        hydration="loading"
        persistenceError={false}
        retryingPersistence={false}
        persisted={false}
        online
        readOnly={false}
        largeDocument={false}
        performanceMode={false}
        onRetryPersistence={retry}
        onExportBackup={backup}
        onEnablePerformanceMode={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-workspace-loading]")).not.toBeNull();
    rendered.dispose();
    rendered = renderSolid(() => (
      <WorkspaceStateBar
        locale="en"
        hydration="error"
        persistenceError
        retryingPersistence={false}
        persisted={false}
        online
        readOnly={false}
        largeDocument={false}
        performanceMode={false}
        onRetryPersistence={retry}
        onExportBackup={backup}
        onEnablePerformanceMode={vi.fn()}
      />
    ));
    (rendered.container.querySelector("[data-workspace-retry]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-workspace-error-backup]") as HTMLButtonElement
    ).click();
    expect(retry).toHaveBeenCalledOnce();
    expect(backup).toHaveBeenCalledOnce();
    expect(
      rendered.container.querySelector("[data-workspace-persistence-error]")?.getAttribute("role"),
    ).toBe("alert");
    expect(rendered.container.textContent).toContain("Could not save this circuit");
    expect(rendered.container.textContent).not.toMatch(/storage|persistence|hydration/i);
  });

  it("exposes offline backup, read-only, and policy-based large-document actions", () => {
    const backup = vi.fn();
    const enablePerformance = vi.fn();
    rendered = renderSolid(() => (
      <WorkspaceStateBar
        locale="pt-BR"
        hydration="ready"
        persistenceError={false}
        retryingPersistence={false}
        persisted
        online={false}
        readOnly
        largeDocument
        performanceMode={false}
        onRetryPersistence={vi.fn()}
        onExportBackup={backup}
        onEnablePerformanceMode={enablePerformance}
      />
    ));
    expect(rendered.container.querySelector("[data-workspace-offline]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-workspace-readonly]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-workspace-large-document]")).not.toBeNull();
    expect(rendered.container.textContent).toContain("Este circuito pode ficar mais lento");
    expect(rendered.container.textContent).toContain("Manter a edição fluida");
    expect(rendered.container.textContent).not.toMatch(/documento grande|modo de desempenho/i);
    (rendered.container.querySelector("[data-workspace-backup]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-workspace-enable-performance]") as HTMLButtonElement
    ).click();
    expect(backup).toHaveBeenCalledOnce();
    expect(enablePerformance).toHaveBeenCalledOnce();
  });
});
