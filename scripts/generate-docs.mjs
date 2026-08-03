#!/usr/bin/env node
/**
 * Generates docs/traceability.md, docs/dependency-graph.md, docs/release-scorecard.md
 * from IMPLEMENTATION_MANIFEST.yaml
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = parseYaml(readFileSync(join(root, "docs/IMPLEMENTATION_MANIFEST.yaml"), "utf8"));

const reqById = Object.fromEntries(manifest.requirements.map((r) => [r.id, r]));
const epicById = Object.fromEntries(manifest.epics.map((e) => [e.id, e]));

// --- traceability ---
const m0Done = new Set([
  "FR-001",
  "FR-002",
  "FR-003",
  "FR-004",
  "FR-005",
  "FR-010",
  "FR-011",
  "FR-012",
  "FR-013",
  "FR-014",
  "FR-020",
  "FR-021",
  "FR-022",
  "FR-023",
  "FR-024",
]);

const epicForReq = new Map();
for (const e of manifest.epics) {
  for (const r of e.requirements ?? []) {
    epicForReq.set(r, e.id);
  }
}

const packagesFor = {
  "FR-001": "repo-root",
  "FR-002": "tsconfig.base.json",
  "FR-003": "package.json#ci",
  "FR-004": "scripts/validate-manifest.mjs",
  "FR-005": "docs/*",
  "FR-010": "@signal-foundry/core",
  "FR-011": "@signal-foundry/core",
  "FR-012": "@signal-foundry/project-model",
  "FR-013": "@signal-foundry/project-model",
  "FR-014": "@signal-foundry/project-model",
  "FR-020": "@signal-foundry/web",
  "FR-021": "@signal-foundry/web",
  "FR-022": "@signal-foundry/web + @signal-foundry/ui",
  "FR-023": "@signal-foundry/desktop",
  "FR-024": "@signal-foundry/desktop preload",
};

let trace = `# Requirements traceability\n\nGenerated from IMPLEMENTATION_MANIFEST.yaml.\n\n`;
trace += `| Requirement | Title | Epic | Milestone | Package / surface | Status |\n`;
trace += `|---|---|---|---|---|---|\n`;
for (const r of manifest.requirements) {
  const status = m0Done.has(r.id) ? "done" : r.milestone === "M0" ? "in_progress" : "todo";
  trace += `| ${r.id} | ${r.title} | ${epicForReq.get(r.id) ?? "—"} | ${r.milestone} | ${packagesFor[r.id] ?? "—"} | ${status} |\n`;
}
writeFileSync(join(root, "docs/traceability.md"), trace);

// --- dependency graph ---
let graph = `# Epic dependency graph\n\n`;
graph += "```mermaid\nflowchart TD\n";
for (const m of manifest.milestones) {
  graph += `  subgraph ${m.id}["${m.id} ${m.name}"]\n`;
  for (const eid of m.epics ?? []) {
    const e = epicById[eid];
    graph += `    ${eid}["${eid}: ${e?.title ?? "?"}"]\n`;
  }
  graph += `  end\n`;
}
for (const e of manifest.epics) {
  for (const d of e.depends_on ?? []) {
    graph += `  ${d} --> ${e.id}\n`;
  }
}
for (const m of manifest.milestones) {
  for (const d of m.depends_on ?? []) {
    const fromEpics = manifest.milestones.find((x) => x.id === d)?.epics ?? [];
    const toEpics = m.epics ?? [];
    if (fromEpics.length && toEpics.length) {
      graph += `  ${fromEpics[fromEpics.length - 1]} -.-> ${toEpics[0]}\n`;
    }
  }
}
graph += "```\n";
writeFileSync(join(root, "docs/dependency-graph.md"), graph);

// --- release scorecard ---
let score = `# Release scorecard\n\n`;
score += `| Milestone | Exit criteria / gates | Status |\n`;
score += `|---|---|---|\n`;
for (const m of manifest.milestones) {
  const gates = (m.exit_criteria ?? []).join(", ") || "see quality_gates";
  const status = m.id === "M0" ? "in progress" : "not started";
  score += `| ${m.id} ${m.name} | ${gates} | ${status} |\n`;
}
score += `\n## Quality gates\n\n`;
score += `| Gate | Milestone | Description |\n|---|---|---|\n`;
for (const g of manifest.quality_gates ?? []) {
  score += `| ${g.id} | ${g.milestone} | ${g.description} |\n`;
}
writeFileSync(join(root, "docs/release-scorecard.md"), score);

// tickets by epic
const ticketsDir = join(root, "docs/tickets");
mkdirSync(ticketsDir, { recursive: true });
for (const e of manifest.epics) {
  const reqs = (e.requirements ?? []).map((id) => reqById[id]).filter(Boolean);
  let body = `# ${e.id}: ${e.title}\n\n`;
  body += `- **Milestone:** ${e.milestone}\n`;
  body += `- **Depends on:** ${(e.depends_on ?? []).join(", ") || "—"}\n`;
  body += `- **Packages:** ${(e.packages ?? []).join(", ") || "—"}\n\n`;
  body += `## Requirements\n\n`;
  for (const r of reqs) {
    body += `- [ ] **${r.id}** ${r.title} (${r.priority})\n`;
  }
  body += `\n## Acceptance\n\n`;
  body += `- Tests land with behavior\n`;
  body += `- Traceability row updated\n`;
  writeFileSync(join(ticketsDir, `${e.id}.md`), body);
}

console.log("Generated docs/traceability.md, dependency-graph.md, release-scorecard.md, tickets/");
