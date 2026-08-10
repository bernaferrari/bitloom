/// <reference lib="dom" />
import * as Y from "yjs";

const DB_NAME = "circuit-studio-yjs";
const STORE = "updates";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("indexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("idb open failed"));
  });
}

/** Load full document state from IndexedDB (if any). */
export async function loadDocFromIdb(docName: string, doc: Y.Doc): Promise<boolean> {
  try {
    const db = await openDb();
    const data = await new Promise<ArrayBuffer | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(docName);
      req.onsuccess = () => resolve(req.result as ArrayBuffer | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!data) return false;
    Y.applyUpdate(doc, new Uint8Array(data), "idb");
    return true;
  } catch {
    return false;
  }
}

/** Persist encoded state. Call on debounced updates. */
export async function saveDocToIdb(docName: string, doc: Y.Doc): Promise<boolean> {
  try {
    const update = Y.encodeStateAsUpdate(doc);
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(update.buffer.slice(update.byteOffset, update.byteOffset + update.byteLength), docName);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return true;
  } catch {
    return false;
  }
}

export function bindIdbPersistence(docName: string, doc: Y.Doc, onPersisted?: () => void): () => void {
  return bindDebouncedDocPersistence(doc, () => saveDocToIdb(docName, doc), onPersisted);
}

export function bindDebouncedDocPersistence(
  doc: Y.Doc,
  persist: () => Promise<boolean>,
  onPersisted?: () => void,
  delayMs = 250,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let revision = 0;
  let active = true;
  const schedule = () => {
    revision += 1;
    const scheduledRevision = revision;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void persist().then((saved) => {
        if (saved && active && scheduledRevision === revision) onPersisted?.();
      });
    }, delayMs);
  };
  doc.on("update", schedule);
  return () => {
    active = false;
    doc.off("update", schedule);
    if (timer) clearTimeout(timer);
  };
}
