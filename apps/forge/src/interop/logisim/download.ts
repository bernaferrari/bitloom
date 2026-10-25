import type { Project } from "../../model/types";
import { exportCirc } from "./export";
import { circNotice } from "./ImportNotice";
export function downloadCirc(project: Project) {
  const { xml, report } = exportCirc(project);
  if (report.errors.length) { circNotice.set({ project: null, report }); return; }
  const url = URL.createObjectURL(new Blob([xml], { type: "application/xml" }));
  const link = document.createElement("a"); link.href = url;
  link.download = `${project.name.replace(/[^\p{L}\p{N}_-]/gu, "_") || "circuit"}.circ`;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 0);
}
