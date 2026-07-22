export type EditorTool = "select" | "place" | "wire" | "pan";

export type ToolState = {
  tool: EditorTool;
  placeTypeId: string | null;
};
