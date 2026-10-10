import { bootSaves } from "./saves";

// Imported first in main.tsx: migrations and the daily backup run before any store reads its data.
bootSaves();
