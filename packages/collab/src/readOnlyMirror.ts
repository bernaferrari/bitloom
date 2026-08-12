import * as Y from "yjs";

export type ReadOnlyDocumentMirror = {
  getDocument(): Y.Doc;
  refresh(): void;
  destroy(): void;
};

export function createReadOnlyDocumentMirror(
  authoritativeDocument: Y.Doc,
  onDocumentReplaced: (document: Y.Doc) => void,
): ReadOnlyDocumentMirror {
  let current = new Y.Doc();
  let replacing = false;

  const replace = () => {
    if (replacing) return;
    replacing = true;
    const next = new Y.Doc();
    Y.applyUpdate(next, Y.encodeStateAsUpdate(authoritativeDocument), "remote-authoritative");
    current.off("update", rejectLocalUpdate);
    current = next;
    current.on("update", rejectLocalUpdate);
    onDocumentReplaced(current);
    replacing = false;
  };
  const rejectLocalUpdate = () => replace();
  const onAuthoritativeUpdate = () => replace();
  authoritativeDocument.on("update", onAuthoritativeUpdate);
  replace();

  return {
    getDocument: () => current,
    refresh: replace,
    destroy() {
      authoritativeDocument.off("update", onAuthoritativeUpdate);
      current.off("update", rejectLocalUpdate);
    },
  };
}
