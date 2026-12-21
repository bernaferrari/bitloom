import { useMemo, useState } from "react";
import type { Locale } from "../i18n";
import type { BuildRoute } from "../game/buildProjects";
import { addByte, price } from "../game/labGrants";
import { editor } from "../state/editor";
import { I } from "./icons";

const copy = {
  en: [
    "Lab credits",
    "8-bit expansion",
    "Automatic tester",
    "Logic analyzer",
    "Earn one credit for each new exercise or circuit you solve.",
    "Start a lesson",
    "Install",
    "Installed",
    "Chain 4-bit adders to calculate up to 255 + 255.",
    "Check every input pair and see which sums produce a carry.",
    "Inspect R0 and OUT on every clock cycle.",
    "Couldn’t save the upgrade.",
    "Carry",
    "checks",
    "Lab credit",
  ],
  pt: [
    "Créditos de laboratório",
    "Expansão de 8 bits",
    "Teste automático",
    "Analisador lógico",
    "Ganhe um crédito por exercício ou circuito novo resolvido.",
    "Começar uma aula",
    "Instalar",
    "Instalado",
    "Ligue somadores de 4 bits para calcular até 255 + 255.",
    "Teste todas as entradas e veja as somas com vai-um.",
    "Veja R0 e OUT a cada ciclo de clock.",
    "Não foi possível salvar.",
    "Vai-um",
    "testes",
    "Crédito de laboratório",
  ],
  fr: [
    "Crédits de labo",
    "Extension 8 bits",
    "Test automatique",
    "Analyseur logique",
    "Chaque nouvel exercice ou circuit résolu rapporte un crédit.",
    "Suivre un cours",
    "Installer",
    "Installé",
    "Relie des additionneurs 4 bits pour calculer jusqu’à 255 + 255.",
    "Teste chaque paire et repère les retenues.",
    "Observe R0 et OUT à chaque cycle.",
    "Échec de sauvegarde.",
    "Retenue",
    "tests",
    "Crédit de labo",
  ],
  hi: [
    "लैब क्रेडिट",
    "8-बिट विस्तार",
    "स्वचालित परीक्षण",
    "लॉजिक एनालाइज़र",
    "हर नया अभ्यास या सर्किट हल करने पर एक क्रेडिट मिलता है।",
    "पाठ शुरू करो",
    "लगाओ",
    "लग गया",
    "4-बिट ऐडर जोड़कर 255 + 255 तक जोड़ो।",
    "हर इनपुट जोड़ी जाँचो और कैरी देखो।",
    "हर चक्र में R0 और OUT देखो।",
    "अपग्रेड सेव नहीं हुआ।",
    "कैरी",
    "जाँच",
    "लैब क्रेडिट",
  ],
  "zh-CN": [
    "实验积分",
    "8 位扩展",
    "自动测试仪",
    "逻辑分析仪",
    "每完成一个新练习或电路可获得一分。",
    "开始课程",
    "安装",
    "已安装",
    "串联 4 位加法器，最多可算 255 + 255。",
    "测试所有输入组合，观察哪些和会进位。",
    "查看每个时钟周期的 R0 和 OUT。",
    "无法保存升级。",
    "进位",
    "项测试",
    "实验积分",
  ],
  "zh-TW": [
    "實驗積分",
    "8 位元擴充",
    "自動測試儀",
    "邏輯分析儀",
    "每完成一個新練習或電路可獲得一分。",
    "開始課程",
    "安裝",
    "已安裝",
    "串聯 4 位元加法器，最多可算 255 + 255。",
    "測試所有輸入組合，觀察哪些和會進位。",
    "查看每個時脈週期的 R0 和 OUT。",
    "無法儲存升級。",
    "進位",
    "項測試",
    "實驗積分",
  ],
} as const;
export const creditLabel = (locale: Locale) => copy[locale][14];
export function LabTool({
  locale,
  route,
  balance,
  owned,
  install,
}: {
  locale: Locale;
  route: BuildRoute;
  balance: number;
  owned: boolean;
  install: () => boolean;
}) {
  const c = copy[locale];
  const [failed, setFailed] = useState(false);
  const n = { sum: 1, speed: 2, cpu: 3 }[route];
  return (
    <details data-lab-tool="" data-ready={!owned && balance>=price[route]}>
      <summary>
        <span>{c[n]}</span>
        <b>{owned ? "✓" : price[route] + " ◆"}</b>
        <I.chevronDown size={16} />
      </summary>
      <p>{c[n + 7]}</p>
      <p>
        {c[0]} · <b>{balance} ◆</b>
      </p>
      {!owned && balance < price[route] && <p>{c[4]}</p>}
      {owned ? (
        <strong role="status">✓ {c[7]}</strong>
      ) : balance >= price[route] ? (
        <button
          type="button"
          data-install=""
          onClick={() => setFailed(!install())}
        >
          {c[6]} · {price[route]} ◆
        </button>
      ) : (
        <button
          type="button"
          onClick={() =>
            editor.set({
              screen: "course",
              fromCourse: false,
              machineMode: undefined,
            })
          }
        >
          {c[5]} <I.arrowRight size={16} />
        </button>
      )}
      {failed && <p role="alert">{c[11]}</p>}
    </details>
  );
}
export function ByteAdder({
  locale,
  add,
}: {
  locale: Locale;
  add: (a: number, b: number) => number;
}) {
  const [a, setA] = useState("255"),
    [b, setB] = useState("1");
  const { carry, value } = addByte(add, Number(a), Number(b));
  const operand = (name: string, v: string, set: (s: string) => void) => (
    <input
      type="number"
      min={0}
      max={255}
      aria-label={name + " · 0–255"}
      value={v}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "" || (/^\d+$/.test(raw) && Number(raw) <= 255)) set(raw);
      }}
      onBlur={() => set(String(Number(v)))}
    />
  );
  return (
    <div data-byte="">
      <small>{copy[locale][1]}</small>
      <div>
        {operand("A", a, setA)} + {operand("B", b, setB)} ={" "}
        <output>{value}</output>
      </div>
      <div>
        <strong>{value >> 8}</strong>
        {((value >> 4) & 15).toString(2).padStart(4, "0")}{" "}
        <span>← {carry} ←</span> {(value & 15).toString(2).padStart(4, "0")}
      </div>
      <small>
        {copy[locale][12]} · {carry}
      </small>
    </div>
  );
}
export function Sweep({
  add,
  locale,
}: {
  add: (a: number, b: number) => number;
  locale: Locale;
}) {
  const rows = useMemo(() => Array.from({ length: 256 }, (_, i) => add(i >> 4, i & 15)), [add]);
  const good = rows.filter((v, i) => v === (i >> 4) + (i & 15)).length;
  return (
    <div data-sweep="">
      <svg
        viewBox="0 0 160 160"
        role="img"
        aria-label={"A × B · 0–15 · " + good + "/256"}
      >
        {rows.map((v, i) => (
          <rect
            key={i}
            x={(i % 16) * 10}
            y={(i >> 4) * 10}
            width="8"
            height="8"
            rx="2"
            fill={
              v !== (i >> 4) + (i & 15)
                ? "#ff738c"
                : v >= 16
                  ? "#ffcf71"
                  : "#69f3cd"
            }
          >
            <title>{(i >> 4) + " + " + (i & 15) + " = " + v}</title>
          </rect>
        ))}
      </svg>
      <div>
        {good} / 256 {copy[locale][13]}
        <br />A ↓ · B →<br />
        <strong>
          {copy[locale][12]} · {rows.filter((v) => v >= 16).length}
        </strong>
      </div>
    </div>
  );
}
