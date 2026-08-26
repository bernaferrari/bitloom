import type { createStudioVersionActions } from "./studioVersionActions";
import type { createStudioSelectionActions } from "./studioSelectionActions";
import type { createStudioLeftoverSelectionActions } from "./studioLeftoverSelectionActions";
import type { createStudioImportExportActions } from "./studioImportExportActions";

export type StudioViewActionSlices = {
  versionActions: ReturnType<typeof createStudioVersionActions>;
  selectionActions: ReturnType<typeof createStudioSelectionActions>;
  leftoverSelection: ReturnType<typeof createStudioLeftoverSelectionActions>;
  importExport: ReturnType<typeof createStudioImportExportActions>;
};
