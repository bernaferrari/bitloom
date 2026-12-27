import type { Page } from "@playwright/test";
import type { DocumentRevision } from "../src/state/projectStore";

// Inspect durable records, independent of the editor's optimistic in-memory cache.
export async function savedRecords(page: Page): Promise<DocumentRevision[]> {
  return page.evaluate(
    () =>
      new Promise<DocumentRevision[]>((resolve, reject) => {
        const open = indexedDB.open("bitloom-projects");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction("projects").objectStore("projects").getAll();
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
          db.close();
        };
      }),
  );
}

export async function savedProjects(page: Page) {
  return (await savedRecords(page)).map((doc) => doc.project);
}
