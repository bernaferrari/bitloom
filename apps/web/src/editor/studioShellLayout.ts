type StudioShellLayoutPorts = {
  setCompactShell: (compact: boolean) => void;
  setLeftPanelOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
};

/** Keep the two desktop rails mutually exclusive when the shell becomes compact. */
export function installStudioShellLayout(
  ports: StudioShellLayoutPorts,
  matchMedia: (query: string) => MediaQueryList = (query) => window.matchMedia(query),
): () => void {
  const query = matchMedia("(max-width: 1024px)");
  const syncShell = (): void => {
    const compact = query.matches;
    ports.setCompactShell(compact);
    if (compact) {
      ports.setLeftPanelOpen(false);
      ports.setRightPanelOpen(false);
    }
  };
  syncShell();
  query.addEventListener("change", syncShell);
  return () => query.removeEventListener("change", syncShell);
}
