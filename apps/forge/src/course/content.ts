import type { ComponentType } from "react";
import type { WidgetProps } from "./kit";
import { registerWidgets } from "./registry";
import { TOPICS, type Section } from "./syllabus";

/** A topic module fills in one syllabus topic with hands-on sections and their widgets. */
export interface TopicContent {
  /** Matches a Topic.id in syllabus.ts (e.g. "memory", "vm", "os"). */
  id: string;
  sections: Section[];
  widgets: Record<string, ComponentType<WidgetProps>>;
}

/** Merge topic modules into the syllabus: their topics become playable. */
export function installTopics(modules: TopicContent[][]) {
  for (const list of modules)
    for (const c of list) {
      const topic = TOPICS.find((t) => t.id === c.id);
      if (!topic) throw new Error(`Unknown topic ${c.id}`);
      registerWidgets(c.widgets);
      topic.sections = c.sections;
      topic.status = "ready";
    }
}
