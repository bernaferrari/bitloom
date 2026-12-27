import { openProjects } from "./projectStore";
import { bootSaves, prepareDailyBackup } from "./saves";

// Migrate small preferences before any store reads them. Opening the asynchronous
// document store must finish before the app resolves a saved route.
bootSaves(Date.now(), undefined, false);
export const projectsReady = openProjects().then(() => prepareDailyBackup());
