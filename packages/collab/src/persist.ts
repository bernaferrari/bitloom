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

export type BinaryPersistenceStore = {
  read: (key: string) => Promise<ArrayBuffer | undefined>;
  write: (key: string, value: ArrayBuffer) => Promise<void>;
};

export async function withPersistenceDatabase<T>(
  open: () => Promise<IDBDatabase>,
  operation: (database: IDBDatabase) => Promise<T>,
): Promise<T> {
  const database = await open();
  try {
    return await operation(database);
  } finally {
    database.close();
  }
}

const indexedDbStore: BinaryPersistenceStore = {
  read: (key) =>
    withPersistenceDatabase(
      openDb,
      (database) =>
        new Promise<ArrayBuffer | undefined>((resolve, reject) => {
          const transaction = database.transaction(STORE, "readonly");
          const request = transaction.objectStore(STORE).get(key);
          request.onsuccess = () => resolve(request.result as ArrayBuffer | undefined);
          request.onerror = () => reject(request.error ?? new Error("idb read failed"));
          transaction.onerror = () =>
            reject(transaction.error ?? new Error("idb read transaction failed"));
        }),
    ),
  write: (key, value) =>
    withPersistenceDatabase(
      openDb,
      (database) =>
        new Promise<void>((resolve, reject) => {
          const transaction = database.transaction(STORE, "readwrite");
          transaction.objectStore(STORE).put(value, key);
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error ?? new Error("idb write failed"));
          transaction.onabort = () => reject(transaction.error ?? new Error("idb write aborted"));
        }),
    ),
};

export type LoadDocResult =
  { status: "loaded" } | { status: "empty" } | { status: "error"; error: Error };

export type SaveDocResult = { status: "saved" } | { status: "error"; error: Error };

const asError = (error: unknown) => (error instanceof Error ? error : new Error(String(error)));

/** Load full document state from IndexedDB and distinguish empty storage from failure. */
export async function loadDocFromStore(
  docName: string,
  doc: Y.Doc,
  store: BinaryPersistenceStore,
): Promise<LoadDocResult> {
  try {
    const data = await store.read(docName);
    if (!data) return { status: "empty" };
    Y.applyUpdate(doc, new Uint8Array(data), "idb");
    return { status: "loaded" };
  } catch (error) {
    return { status: "error", error: asError(error) };
  }
}

export async function loadDocFromIdbResult(docName: string, doc: Y.Doc): Promise<LoadDocResult> {
  return loadDocFromStore(docName, doc, indexedDbStore);
}

/** Compatibility wrapper for callers that only need loaded/not-loaded. */
export async function loadDocFromIdb(docName: string, doc: Y.Doc): Promise<boolean> {
  return (await loadDocFromIdbResult(docName, doc)).status === "loaded";
}

/** Persist encoded state and retain the failure reason for recovery UI. */
export async function saveDocToStore(
  docName: string,
  doc: Y.Doc,
  store: BinaryPersistenceStore,
): Promise<SaveDocResult> {
  try {
    const update = Y.encodeStateAsUpdate(doc);
    await store.write(docName, new Uint8Array(update).buffer);
    return { status: "saved" };
  } catch (error) {
    return { status: "error", error: asError(error) };
  }
}

export async function saveDocToIdbResult(docName: string, doc: Y.Doc): Promise<SaveDocResult> {
  return saveDocToStore(docName, doc, indexedDbStore);
}

/** Compatibility wrapper for callers that only need saved/not-saved. */
export async function saveDocToIdb(docName: string, doc: Y.Doc): Promise<boolean> {
  return (await saveDocToIdbResult(docName, doc)).status === "saved";
}

export function bindIdbPersistence(
  docName: string,
  doc: Y.Doc,
  onPersisted?: () => void,
  onError?: (error: Error) => void,
): () => void {
  return bindDebouncedDocPersistenceResult(
    doc,
    () => saveDocToIdbResult(docName, doc),
    (result) => {
      if (result.status === "saved") onPersisted?.();
      else onError?.(result.error);
    },
  );
}

export function bindDebouncedDocPersistenceResult<Result>(
  doc: Y.Doc,
  persist: () => Promise<Result>,
  onLatestResult: (result: Result) => void,
  delayMs = 250,
  onLatestError?: () => void,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let revision = 0;
  let active = true;
  const schedule = () => {
    revision += 1;
    const scheduledRevision = revision;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void persist().then(
        (result) => {
          if (active && scheduledRevision === revision) onLatestResult(result);
        },
        () => {
          if (active && scheduledRevision === revision) onLatestError?.();
        },
      );
    }, delayMs);
  };
  doc.on("update", schedule);
  return () => {
    active = false;
    doc.off("update", schedule);
    if (timer) clearTimeout(timer);
  };
}

export function bindDebouncedDocPersistence(
  doc: Y.Doc,
  persist: () => Promise<boolean>,
  onPersisted?: () => void,
  delayMs = 250,
  onFailed?: () => void,
): () => void {
  return bindDebouncedDocPersistenceResult(
    doc,
    persist,
    (saved) => (saved ? onPersisted?.() : onFailed?.()),
    delayMs,
    onFailed,
  );
}
