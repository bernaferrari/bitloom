import type { Locale } from "../i18n";
import type { Project } from "../model/types";

export const PATH_ID = "p_computer_path";
export const stages = [
  "not",
  "and",
  "half",
  "full",
  "word",
  "alu",
  "cpu",
  "pipeline",
  "computer",
] as const;
export type Stage = (typeof stages)[number];
export const isStage = (id?: string): id is Stage => stages.some((key) => key === id);
export type Feedback = {
  target: Stage | "processor" | "forwarding";
  comment: string;
  response: string;
};
export type Journal = {
  version: 1;
  current: Stage;
  prediction?: string;
  observed?: boolean;
  identified?: boolean;
  explanation?: string;
  halfExplanation?: string;
  flag?: string;
  program: string;
  finished?: boolean;
  hints: Partial<Record<Stage, number>>;
  processor?: import("./wide").ProcessorLab;
  inProcessor?: boolean;
  inForwarding?: boolean;
  feedback?: Feedback;
};
export type PathProject = Project & { computerPath: Journal };
export function isPathProject(project: Project | null): project is PathProject {
  return (
    project?.id === PATH_ID &&
    project.computerPath?.version === 1 &&
    isStage(project.main) &&
    !!project.circuits[project.main]
  );
}
export function pathStage(project: Project | null) {
  const journal = project?.computerPath;
  return journal?.version === 1 && isStage(journal.current) ? journal.current : "not";
}

const labels: Record<Locale, string[]> = {
  en: [
    "NOT gate",
    "AND gate",
    "Half adder",
    "Full adder",
    "4-bit adder",
    "ALU",
    "CPU",
    "Pipeline",
    "Computer",
  ],
  pt: [
    "Porta NÃO",
    "Porta E",
    "Meio somador",
    "Somador completo",
    "Somador de 4 bits",
    "ULA",
    "CPU",
    "Pipeline",
    "Computador",
  ],
  fr: [
    "Porte NON",
    "Porte ET",
    "Demi-additionneur",
    "Additionneur complet",
    "Additionneur 4 bits",
    "UAL",
    "CPU",
    "Pipeline",
    "Ordinateur",
  ],
  hi: ["NOT गेट", "AND गेट", "हाफ ऐडर", "फुल ऐडर", "4-बिट ऐडर", "ALU", "CPU", "पाइपलाइन", "कंप्यूटर"],
  "zh-CN": [
    "非门",
    "与门",
    "半加器",
    "全加器",
    "4 位加法器",
    "算术逻辑单元",
    "处理器",
    "流水线",
    "计算机",
  ],
  "zh-TW": [
    "反相閘",
    "及閘",
    "半加器",
    "全加器",
    "4 位元加法器",
    "算術邏輯單元",
    "處理器",
    "管線",
    "電腦",
  ],
};
export const stageName = (id: Stage, locale: Locale = "en") => labels[locale][stages.indexOf(id)]!;
export const pathAction = (locale: Locale, resume: boolean) =>
  ({
    en: ["Build a computer", "Continue your computer"],
    pt: ["Monte um computador", "Continue seu computador"],
    fr: ["Construire un ordinateur", "Reprendre votre ordinateur"],
    hi: ["कंप्यूटर बनाएँ", "अपना कंप्यूटर जारी रखें"],
    "zh-CN": ["搭建计算机", "继续搭建计算机"],
    "zh-TW": ["組裝電腦", "繼續組裝電腦"],
  })[locale][resume ? 1 : 0]!;
