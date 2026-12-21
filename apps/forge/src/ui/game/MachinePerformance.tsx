import { useMemo, useState } from "react";
import { type Locale } from "../../i18n";
import type { Level } from "../../game/levels";
import type { Project } from "../../model/types";
import { cost, memoryBits, referenceCost } from "../../game/designCost";
import { formatPs } from "../../sim/timing";
import { scoreKind } from "../../game/score";

const labels = {
  en: [
    "Compare circuit performance",
    "Yours",
    "Reference",
    "Basic gates",
    "Logic steps",
    "Est. delay",
    "Par counts basic gates only.",
    "Par counts logic steps on the longest path.",
    "Par multiplies gates by logic steps. Each factor has a minimum of 1.",
    "ROM and RAM capacity is counted separately.",
  ],
  pt: [
    "Comparar desempenho",
    "Seu",
    "Modelo",
    "Portas básicas",
    "Etapas lógicas",
    "Atraso est.",
    "A meta conta apenas portas básicas.",
    "A meta conta etapas no caminho mais longo.",
    "A meta multiplica portas por etapas. Cada fator vale pelo menos 1.",
    "A capacidade da ROM e da RAM é medida à parte.",
  ],
  fr: [
    "Comparer les performances",
    "Toi",
    "Modèle",
    "Portes simples",
    "Étapes",
    "Délai estimé",
    "Seules les portes simples comptent.",
    "On compte les étapes du chemin le plus long.",
    "On multiplie les portes par les étapes. Chaque facteur vaut au moins 1.",
    "La capacité ROM et RAM est comptée à part.",
  ],
  hi: [
    "प्रदर्शन की तुलना",
    "तुम्हारा",
    "उदाहरण",
    "बेसिक गेट",
    "लॉजिक चरण",
    "अनुमानित देरी",
    "लक्ष्य में सिर्फ़ बेसिक गेट गिने जाते हैं।",
    "सबसे लंबे पथ के चरण गिने जाते हैं।",
    "स्कोर गेट और चरणों का गुणनफल है। दोनों का न्यूनतम मान 1 है।",
    "ROM और RAM की क्षमता अलग गिनी जाती है।",
  ],
  "zh-CN": [
    "比较电路性能",
    "你的",
    "参考",
    "基本门",
    "逻辑级数",
    "预计延迟",
    "目标只计算基本门。",
    "目标按最长路径的逻辑级数计算。",
    "目标为门数乘以逻辑级数，每个因子最小为 1。",
    "ROM 和 RAM 容量单独计算。",
  ],
  "zh-TW": [
    "比較電路效能",
    "你的",
    "參考",
    "基本閘",
    "邏輯級數",
    "預估延遲",
    "目標只計算基本閘。",
    "目標依最長路徑的邏輯級數計算。",
    "目標為閘數乘以邏輯級數，每個因子最小為 1。",
    "ROM 和 RAM 容量另計。",
  ],
} as const;
export function MachinePerformance({
  project,
  locale,
  level,
}: {
  project: Project;
  level: Level;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const w = labels[locale],
    kind = scoreKind(level);
  const bits = useMemo(() => memoryBits(project), [project]);
  const mine = useMemo(() => (open ? cost(level, project) : undefined), [open, project, level]);
  const ref = useMemo(() => (open ? referenceCost(level) : undefined), [open, level]);
  return (
    <details data-performance="" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {w[0]}
        {bits > 0 && <span>ROM + RAM · {bits.toLocaleString(locale)} bit</span>}
      </summary>
      {mine && (
        <>
          <table>
            <thead>
              <tr>
                <th scope="col" />
                <th scope="col">{w[1]}</th>
                {ref && <th scope="col">{w[2]}</th>}
              </tr>
            </thead>
            <tbody>
              {kind === "area×delay" && (
                <tr data-scored="">
                  <th scope="row">×</th>
                  <td>{mine.score}</td>
                  {ref && <td>{ref.score}</td>}
                </tr>
              )}
              <tr data-scored={kind === "gates" ? "" : undefined}>
                <th scope="row">{w[3]}</th>
                <td>{mine.gates}</td>
                {ref && <td>{ref.gates}</td>}
              </tr>
              <tr data-scored={kind === "delay" ? "" : undefined}>
                <th scope="row">{w[4]}</th>
                <td>{mine.steps}</td>
                {ref && <td>{ref.steps}</td>}
              </tr>
              <tr>
                <th scope="row">{w[5]}</th>
                <td>{formatPs(mine.ps)}</td>
                {ref && <td>{formatPs(ref.ps)}</td>}
              </tr>
              {(bits > 0 || !!ref?.memory) && (
                <tr>
                  <th scope="row">ROM + RAM</th>
                  <td>{bits} bit</td>
                  {ref && <td>{ref.memory} bit</td>}
                </tr>
              )}
            </tbody>
          </table>
          <p>
            {w[kind === "gates" ? 6 : kind === "delay" ? 7 : 8]}{" "}
            {(bits > 0 || !!ref?.memory) && w[9]}
          </p>
        </>
      )}
    </details>
  );
}
