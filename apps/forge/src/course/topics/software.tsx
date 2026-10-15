import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import type { TopicContent } from "../content";
import { Goal, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import { BetaLab } from "../../beta/BetaLab";
import {
  OPS,
  OP_BY_NAME,
  decode,
  disassemble,
  encodeOp,
  encodeOpc,
  fieldsOf,
} from "../../beta/isa";
import { assemble } from "../../beta/asm";
import { Beta } from "../../beta/sim";
import { compile } from "../../beta/compiler";
import { sfx } from "../../ui/sound";
import { puzzle } from "./puzzles";
import "./software.css";

const lab = (id: string) =>
  function PuzzleWidget(p: WidgetProps) {
    return <BetaLab puzzle={puzzle(id)} {...p} />;
  };

/* ---------- L09: encode an instruction bit by bit ---------- */

const ENCODE_ROUNDS = [
  { asm: "ADDC(R1, 5, R2)", word: encodeOpc(0x30, 2, 1, 5) },
  { asm: "ADD(R3, R4, R5)", word: encodeOp(0x20, 5, 3, 4) },
  { asm: "LD(R2, 8, R1)", word: encodeOpc(0x18, 1, 2, 8) },
];

const FIELD_COLORS: Record<string, string> = {
  opcode: "var(--accent)",
  rc: "var(--sig-high)",
  ra: "var(--forge-hue-blue)",
  rb: "var(--forge-hue-pink)",
  literal: "var(--forge-hue-amber)",
  unused: "var(--part-stroke)",
};

function Encode({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [word, setWord] = useState(0);
  const target = ENCODE_ROUNDS[Math.min(round, ENCODE_ROUNDS.length - 1)]!;
  const fmt = OP_BY_NAME.get(target.asm.split("(")[0]!)!.format;
  const fields = fieldsOf(fmt === "op" ? encodeOp(0x20, 0, 0, 0) : encodeOpc(0x30, 0, 0, 0));
  const hit = word === target.word;
  useEffect(() => {
    if (!hit || round >= ENCODE_ROUNDS.length) return;
    sfx("pass");
    const id = setTimeout(() => {
      setRound((r) => r + 1);
      setWord(0);
    }, 900);
    return () => clearTimeout(id);
  }, [hit, round]);
  useSolveWhen(round >= ENCODE_ROUNDS.length, onSolve, solved);
  const [showTable, setShowTable] = useState(false);
  return (
    <div className="forge-w">
      <Goal
        text={
          round < ENCODE_ROUNDS.length
            ? T(
                `Build the 32 bits of  ${target.asm}`,
                `Monte os 32 bits de  ${target.asm}`,
                `Construis les 32 bits de  ${target.asm}`,
              )
            : T(
                "You speak machine code!",
                "Você fala código de máquina!",
                "Tu parles le langage machine !",
              )
        }
        done={solved}
        sub={`${Math.min(round, 3)}/3`}
      />
      <div className="sw-word">
        {fields.map((f) => (
          <div
            key={f.name}
            className={`sw-field${true && FIELD_COLORS[f.name] != null ? " forge-layout-border-color" : ""}`}
            style={{ "--forge-layout-border-color": FIELD_COLORS[f.name] } as CSSProperties}
          >
            <div
              className={`sw-fname${true && FIELD_COLORS[f.name] != null ? " forge-layout-color" : ""}`}
              style={{ "--forge-layout-color": FIELD_COLORS[f.name] } as CSSProperties}
            >
              {f.name}{" "}
              <span>
                ={" "}
                {f.name === "literal"
                  ? ((word & 0xffff) << 16) >> 16
                  : (word >>> f.lo) & ((1 << (f.hi - f.lo + 1)) - 1)}
              </span>
            </div>
            <div className="sw-bits">
              {Array.from({ length: f.hi - f.lo + 1 }, (_, k) => f.hi - k).map((bit) => {
                const on = (word >>> bit) & 1;
                return (
                  <button
                    key={bit}
                    className={`${`sw-bit${on ? " on" : ""}`}${true && on && FIELD_COLORS[f.name] != null ? " forge-layout-background" : ""}${true && on && FIELD_COLORS[f.name] != null ? " forge-layout-border-color" : ""}`}
                    style={
                      on
                        ? ({
                            "--forge-layout-background": FIELD_COLORS[f.name],
                            "--forge-layout-border-color": FIELD_COLORS[f.name],
                          } as CSSProperties)
                        : undefined
                    }
                    onClick={() => setWord((word ^ (1 << bit)) >>> 0)}
                    disabled={f.name === "unused"}
                    title={`bit ${bit}`}
                  >
                    {on}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="w-row">
        <div className="readout">
          <b>0x{word.toString(16).toUpperCase().padStart(8, "0")}</b>
          <span>{t(T("your word", "sua palavra", "ton mot"))}</span>
        </div>
        <div className={`readout${hit ? " forge-accent" : ""}`}>
          <b className="sw-dis">{decode(word).op ? disassemble(word) : "—"}</b>
          <span>{t(T("what the Beta reads", "o que o Beta lê", "ce que lit le Beta"))}</span>
        </div>
        <button className="btn sm ghost" onClick={() => setShowTable(!showTable)}>
          {t(T("Opcode table", "Tabela de opcodes", "Table des opcodes"))} {showTable ? "▴" : "▾"}
        </button>
      </div>
      {showTable && (
        <div className="sw-optable">
          {OPS.map((o) => (
            <span key={o.name} title={o.desc}>
              <b>{o.name}</b> <code>{o.opcode.toString(2).padStart(6, "0")}</code>
            </span>
          ))}
        </div>
      )}
      <p className="w-note">
        {t(
          T(
            "Registers are just numbers: R5 is 00101. Tap bits to set each colored field.",
            "Registradores são só números: R5 é 00101. Toque nos bits para preencher cada campo colorido.",
            "Les registres ne sont que des nombres : R5 vaut 00101. Touche les bits pour remplir chaque champ coloré.",
          ),
        )}
      </p>
    </div>
  );
}

/* ---------- L09: decode ---------- */

const DECODE_WORDS = [
  encodeOp(0x21, 3, 1, 2),
  encodeOpc(0x31, 29, 29, 4),
  encodeOpc(0x18, 0, 29, -4),
  encodeOpc(0x3c, 6, 6, 2),
];

function shuffleOptions(word: number) {
  const right = disassemble(word);
  const d = decode(word);
  const set = (op: number, rc: number, ra: number, rbOrLit: number) =>
    d.op?.format === "op" ? encodeOp(op, rc, ra, rbOrLit) : encodeOpc(op, rc, ra, rbOrLit);
  const other =
    d.op?.format === "op" || d.op?.format === "opc"
      ? d.opcode ^ 1
      : d.opcode === 0x18
        ? 0x19
        : d.opcode;
  const second = d.op?.format === "op" ? d.rb : d.lit;
  const candidates = [
    set(other, d.rc, d.ra, second), // a sibling operation
    set(d.opcode, (d.rc + 1) % 31, d.ra, second), // wrong destination
    d.op?.format === "op"
      ? set(d.opcode, d.rc, d.rb, d.ra)
      : set(d.opcode, d.rc, d.ra, -second || 1), // swapped / wrong constant
    set(d.opcode ^ 0x10, d.rc, d.ra, second & 31), // register vs constant form
  ].map((w) => disassemble(w >>> 0));
  const opts = [right, ...candidates.filter((x, i, a) => x !== right && a.indexOf(x) === i)].slice(
    0,
    4,
  );
  // stable pseudo-shuffle so the answer isn't always first
  return opts
    .map((o, i) => ({ o, k: (i * 7 + word) % 11 }))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.o);
}

function Decode({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [bad, setBad] = useState<string | null>(null);
  const word = DECODE_WORDS[Math.min(round, DECODE_WORDS.length - 1)]!;
  const options = useMemo(() => shuffleOptions(word), [word]);
  useSolveWhen(round >= DECODE_WORDS.length, onSolve, solved);
  const pick = (o: string) => {
    if (round >= DECODE_WORDS.length) return;
    if (o === disassemble(word)) {
      sfx("pass");
      setRound(round + 1);
    } else {
      sfx("fail");
      setBad(o);
      setTimeout(() => setBad(null), 500);
    }
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "You're the instruction decoder. What does this word mean?",
          "Você é o decodificador de instruções. O que esta palavra significa?",
          "Tu es le décodeur d’instructions. Que signifie ce mot ?",
        )}
        done={solved}
        sub={`${Math.min(round, DECODE_WORDS.length)}/${DECODE_WORDS.length}`}
      />
      <div className="sw-word">
        {fieldsOf(word).map((f) => (
          <div
            key={f.name}
            className={`sw-field${true && FIELD_COLORS[f.name] != null ? " forge-layout-border-color" : ""}`}
            style={{ "--forge-layout-border-color": FIELD_COLORS[f.name] } as CSSProperties}
          >
            <div
              className={`sw-fname${true && FIELD_COLORS[f.name] != null ? " forge-layout-color" : ""}`}
              style={{ "--forge-layout-color": FIELD_COLORS[f.name] } as CSSProperties}
            >
              {f.name}
            </div>
            <div className="sw-bits">
              {Array.from({ length: f.hi - f.lo + 1 }, (_, k) => f.hi - k).map((bit) => (
                <span
                  key={bit}
                  className={`${`sw-bit ro${(word >>> bit) & 1 ? " on" : ""}`}${true && (word >>> bit) & 1 && FIELD_COLORS[f.name] != null ? " forge-layout-background" : ""}${true && (word >>> bit) & 1 && FIELD_COLORS[f.name] != null ? " forge-layout-border-color" : ""}`}
                  style={
                    (word >>> bit) & 1
                      ? ({
                          "--forge-layout-background": FIELD_COLORS[f.name],
                          "--forge-layout-border-color": FIELD_COLORS[f.name],
                        } as CSSProperties)
                      : undefined
                  }
                >
                  {(word >>> bit) & 1}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="readout">
        <b>0x{word.toString(16).toUpperCase().padStart(8, "0")}</b>
        <span>hex</span>
      </div>
      <div className="sw-options">
        {options.map((o) => (
          <button key={o} className={`sw-option${bad === o ? " bad" : ""}`} onClick={() => pick(o)}>
            {o}
          </button>
        ))}
      </div>
      <p className="w-note">
        {t(
          T(
            "Tip: the top 6 bits pick the operation. 1100xx… are the 'C' (constant) versions.",
            "Dica: os 6 bits do topo escolhem a operação. 1100xx… são as versões 'C' (constante).",
            "Astuce : les 6 bits du haut choisissent l’opération. 1100xx… sont les versions « C » (constante).",
          ),
        )}
      </p>
    </div>
  );
}

/* ---------- L09: predict the result ---------- */

const PREDICT = [
  { asm: "ADD(R1, R2, R3)", reg: 3 },
  { asm: "SHLC(R1, 2, R4)", reg: 4 },
  { asm: "CMPLT(R2, R1, R5)", reg: 5 },
  { asm: "SUB(R2, R1, R6)", reg: 6 },
  { asm: "ANDC(R1, 3, R7)", reg: 7 },
];
const START = { 1: 6, 2: -3 };

function Predict({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<"ok" | "bad" | null>(null);
  const q = PREDICT[Math.min(round, PREDICT.length - 1)]!;
  const answer = useMemo(() => {
    const b = new Beta();
    b.load(assemble(`${q.asm}\nHALT()`));
    b.regs[1] = START[1];
    b.regs[2] = START[2];
    b.run();
    return b.regs[q.reg]!;
  }, [q]);
  useSolveWhen(round >= PREDICT.length, onSolve, solved);
  const check = () => {
    if (Number(guess) === answer) {
      setFeedback("ok");
      sfx("pass");
      setTimeout(() => {
        setRound((r) => r + 1);
        setGuess("");
        setFeedback(null);
      }, 900);
    } else {
      setFeedback("bad");
      sfx("fail");
    }
  };
  const op = OP_BY_NAME.get(q.asm.split("(")[0]!)!;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Be the CPU: R1 = 6 and R2 = −3. What ends up in the destination register?",
          "Seja a CPU: R1 = 6 e R2 = −3. O que fica no registrador de destino?",
          "Sois le processeur : R1 = 6 et R2 = −3. Que contient le registre destination ?",
        )}
        done={solved}
        sub={`${Math.min(round, PREDICT.length)}/${PREDICT.length}`}
      />
      {round < PREDICT.length && (
        <>
          <div className="sw-instr">
            <span className="mono">{q.asm}</span>
            <small>{op.desc}</small>
          </div>
          <div className="w-row center">
            <span className="mono sw-reg">R{q.reg} =</span>
            <input
              className="field sw-guess"
              inputMode="numeric"
              value={guess}
              autoFocus
              onChange={(e) => {
                setGuess(e.target.value);
                setFeedback(null);
              }}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") check();
              }}
            />
            <button className="btn primary" onClick={check} disabled={!guess.trim()}>
              {t(T("Execute", "Executar", "Exécuter"))}
            </button>
          </div>
          {feedback === "bad" && (
            <p className="bad-text forge-layout-margin-0 forge-layout-text-align-center">
              {t(
                T(
                  "Not quite — remember SHL by 2 multiplies by 4, and CMP gives 1 or 0.",
                  "Quase — lembre que SHL por 2 multiplica por 4, e CMP dá 1 ou 0.",
                  "Pas tout à fait — SHL de 2 multiplie par 4, et CMP donne 1 ou 0.",
                ),
              )}
            </p>
          )}
          {feedback === "ok" && (
            <p className="good forge-layout-margin-0 forge-layout-text-align-center">
              ✓ R{q.reg} = {answer}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- L11: compiler explorer ---------- */

const SAMPLE = `n = 5;
result = 1;
// make result = n! (5 × 4 × 3 × 2 × 1 = 120)
`;

function CompilerExplorer({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [src, setSrc] = useState(SAMPLE);
  const [mode, setMode] = useState<"naive" | "registers">("naive");
  const [hover, setHover] = useState(0);
  const c = useMemo(() => compile(src, mode), [src, mode]);
  const run = useMemo(() => {
    if (c.error) return null;
    const p = assemble(c.asm);
    if (p.errors.length) return null;
    const b = new Beta();
    b.load(p);
    b.run(200000);
    const vals: Record<string, number> = {};
    for (const v of c.vars) {
      const h = c.home[v]!;
      vals[v] = h.reg !== undefined ? b.regs[h.reg]! : b.read(p.symbols.get(h.label!)!);
    }
    return { vals, cycles: b.cycles, size: p.instructions, error: b.error };
  }, [c]);
  const ok = !!run && !run.error && run.vals.result === 120 && /\bwhile\b/.test(src);
  useSolveWhen(ok, onSolve, solved);
  const srcLines = src.split("\n");
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Write a loop that makes  result = 120  (that's 5!). Watch each line of your code become instructions.",
          "Escreva um laço que faça  result = 120  (isso é 5!). Veja cada linha virar instruções.",
          "Écris une boucle qui donne  result = 120  (c’est 5 !). Regarde chaque ligne devenir des instructions.",
        )}
        done={solved}
      />
      <div className="sw-cx">
        <div className="sw-cx-src">
          <div className="sw-cx-head">
            {t(T("Your code (mini C)", "Seu código (mini C)", "Ton code (mini C)"))}
          </div>
          <div className="sw-cx-lines">
            {srcLines.map((l, i) => (
              <div
                key={i}
                className={hover === i + 1 ? "hot" : ""}
                onMouseEnter={() => setHover(i + 1)}
              >
                <span>{i + 1}</span>
                {l || " "}
              </div>
            ))}
          </div>
          <textarea
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            spellCheck={false}
            rows={8}
            className="field"
          />
          <p className="w-note">
            {t(
              T(
                "You can use: x = expr;  while (cond) { … }  if (cond) { … } else { … }  with + − * / % == != < <= > >=",
                "Você pode usar: x = expr;  while (cond) { … }  if (cond) { … } else { … }  com + − * / % == != < <= > >=",
                "Tu peux utiliser : x = expr;  while (cond) { … }  if (cond) { … } else { … }  avec + − * / % == != < <= > >=",
              ),
            )}
          </p>
        </div>
        <div className="sw-cx-asm">
          <div className="sw-cx-head">
            Beta
            <div className="seg">
              <button className={mode === "naive" ? "on" : ""} onClick={() => setMode("naive")}>
                {t(T("Naive", "Ingênuo", "Naïf"))}
              </button>
              <button
                className={mode === "registers" ? "on" : ""}
                onClick={() => setMode("registers")}
              >
                {t(T("Optimised", "Otimizado", "Optimisé"))}
              </button>
            </div>
          </div>
          {c.error ? (
            <div className="bl-errors">
              <div>
                <b>
                  {t(T("Line", "Linha", "Ligne"))} {c.error.line}
                </b>{" "}
                {c.error.message}
              </div>
            </div>
          ) : (
            <pre className="sw-cx-out">
              {c.asm.split("\n").map((l, i) => (
                <div
                  key={i}
                  className={`${`${c.origin[i] && c.origin[i] === hover ? "hot" : ""}${l.endsWith(":") ? " lbl" : ""}`}${!!c.origin[i] ? " forge-layout-source-border" : ""}`}
                  style={{ "--forge-source-hue": (c.origin[i]! * 67) % 360 } as CSSProperties}
                  onMouseEnter={() => setHover(c.origin[i] ?? 0)}
                >
                  {l || " "}
                </div>
              ))}
            </pre>
          )}
          {run && (
            <div className="w-row">
              {Object.entries(run.vals).map(([k, v]) => (
                <div
                  key={k}
                  className={`readout${k === "result" && v === 120 ? " forge-accent" : ""}`}
                >
                  <b>{v}</b>
                  <span>{k}</span>
                </div>
              ))}
              <div className="readout">
                <b>{run.cycles}</b>
                <span>{t(T("cycles", "ciclos", "cycles"))}</span>
              </div>
              {run.error && <span className="bad-text">{run.error}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Content ---------- */

export const content: TopicContent[] = [
  {
    id: "isa",
    widgets: { "isa-encode": Encode, "isa-decode": Decode, "isa-predict": Predict },
    sections: [
      {
        id: "encode",
        title: {
          en: "Instructions are just numbers",
          pt: "Instruções são só números",
          fr: "Les instructions ne sont que des nombres",
        },
        widget: "isa-encode",
        simple: {
          en: "A program is a list of numbers. Each 32-bit number is split into boxes: one box says what to do (add? load?), the others say which registers or what constant to use.",
          pt: "Um programa é uma lista de números. Cada número de 32 bits é dividido em caixas: uma diz o que fazer (somar? carregar?), as outras dizem quais registradores ou qual constante usar.",
        },
        deeper: {
          en: "The Beta is a load/store RISC: ALU operations only touch registers, and memory is reached only with LD/ST. Fixed 32-bit instructions with fields in fixed positions make decoding a few wires and a ROM — no sequential parsing — which is what makes single-cycle and pipelined implementations simple. The 16-bit literal is sign-extended, trading constant range for a uniform format.",
          pt: "O Beta é um RISC load/store: operações da ULA só mexem em registradores, e a memória só é acessada com LD/ST. Instruções fixas de 32 bits com campos em posições fixas tornam a decodificação alguns fios e uma ROM — sem análise sequencial — o que simplifica implementações de ciclo único e em pipeline. O literal de 16 bits é estendido com sinal, trocando alcance por um formato uniforme.",
        },
      },
      {
        id: "decode",
        title: {
          en: "Reading machine code",
          pt: "Lendo código de máquina",
          fr: "Lire le code machine",
        },
        widget: "isa-decode",
        simple: {
          en: "The CPU reads the top bits to know which job it's doing, then uses the other boxes as register numbers. You just did exactly what the CPU's decoder does!",
          pt: "A CPU lê os bits do topo para saber qual tarefa fazer e depois usa as outras caixas como números de registradores. Você fez exatamente o que o decodificador da CPU faz!",
        },
        deeper: {
          en: "Opcode bit patterns are chosen so related operations share prefixes: 10xxxx are register-register ALU ops and 11xxxx their constant twins, so a single opcode bit selects the second ALU operand (BSEL). Good encodings make control logic small — a recurring theme in ISA design.",
          pt: "Os padrões de opcode são escolhidos para operações parecidas compartilharem prefixos: 10xxxx são operações ULA registrador-registrador e 11xxxx suas versões com constante, então um só bit escolhe o segundo operando da ULA (BSEL). Boas codificações deixam a lógica de controle pequena — um tema recorrente no projeto de ISAs.",
        },
      },
      {
        id: "predict",
        title: { en: "Be the CPU", pt: "Seja a CPU", fr: "Sois le processeur" },
        widget: "isa-predict",
        simple: {
          en: "Every instruction is a tiny, exact rule. If you can follow the rules by hand, you understand exactly what a computer does — it just does it billions of times per second.",
          pt: "Cada instrução é uma regra pequena e exata. Se você consegue seguir as regras à mão, entende exatamente o que um computador faz — ele só faz isso bilhões de vezes por segundo.",
        },
        deeper: {
          en: "The ISA defines architectural state (PC, registers, memory) and how each instruction transforms it. Everything else — pipelines, caches, out-of-order execution — is implementation, and must preserve this sequential semantics. That contract is why the same binary runs on very different chips.",
          pt: "A ISA define o estado arquitetural (PC, registradores, memória) e como cada instrução o transforma. Todo o resto — pipelines, caches, execução fora de ordem — é implementação e precisa preservar essa semântica sequencial. Esse contrato é o motivo de o mesmo binário rodar em chips muito diferentes.",
        },
      },
    ],
  },
  {
    id: "asm",
    widgets: {
      "asm-first": lab("asm-first"),
      "asm-add": lab("asm-add"),
      "asm-sum": lab("asm-sum"),
      "asm-mul": lab("asm-mul"),
      "asm-max": lab("asm-max"),
    },
    sections: [
      {
        id: "first",
        title: { en: "Hello, Beta", pt: "Olá, Beta", fr: "Bonjour, Beta" },
        widget: "asm-first",
        simple: {
          en: "Assembly is the computer's own language with friendly names instead of bits. The assembler turns each line into one 32-bit instruction.",
          pt: "Assembly é a língua do próprio computador com nomes amigáveis no lugar dos bits. O montador transforma cada linha em uma instrução de 32 bits.",
        },
        deeper: {
          en: "CMOVE(42, R0) is a macro for ADDC(R31, 42, R0): R31 always reads 0. Macros and symbolic labels are the assembler's job; the hardware only ever sees the encoded words. Step through it and watch the PC advance by 4 bytes per instruction.",
          pt: "CMOVE(42, R0) é uma macro para ADDC(R31, 42, R0): R31 sempre vale 0. Macros e rótulos simbólicos são trabalho do montador; o hardware só vê as palavras codificadas. Execute passo a passo e veja o PC avançar 4 bytes por instrução.",
        },
      },
      {
        id: "add",
        title: { en: "Doing arithmetic", pt: "Fazendo contas", fr: "Faire des calculs" },
        widget: "asm-add",
        simple: {
          en: "Registers are the CPU's hands: it can only add numbers it's holding. ADD takes two registers and puts the answer in a third.",
          pt: "Registradores são as mãos da CPU: ela só soma números que está segurando. ADD pega dois registradores e coloca a resposta num terceiro.",
        },
        deeper: {
          en: "Three-address ALU instructions (Rc ← Ra op Rb) let compilers avoid needless copies. The tests run your program several times with different starting registers — that's how real hardware is verified too: by many test vectors, not by one example.",
          pt: "Instruções de três endereços (Rc ← Ra op Rb) evitam cópias desnecessárias. Os testes rodam seu programa várias vezes com registradores iniciais diferentes — é assim que hardware real também é verificado: com muitos vetores de teste, não com um exemplo.",
        },
      },
      {
        id: "loops",
        title: {
          en: "Loops: jumping back",
          pt: "Laços: pulando para trás",
          fr: "Boucles : sauter en arrière",
        },
        widget: "asm-sum",
        simple: {
          en: "A loop is just a jump backwards. Count down, and jump back while the count isn't zero.",
          pt: "Um laço é só um pulo para trás. Conte para baixo e pule de volta enquanto a contagem não é zero.",
        },
        deeper: {
          en: "BEQ/BNE compute PC+4+4·offset, so loops are position-independent. Each iteration costs a branch; unrolling trades code size for fewer branches. Spot the closed form N(N+1)/2 and you'll beat par — algorithms beat micro-optimisation.",
          pt: "BEQ/BNE calculam PC+4+4·deslocamento, então laços independem da posição. Cada iteração custa um desvio; desenrolar troca tamanho de código por menos desvios. Perceba a fórmula N(N+1)/2 e você bate a meta — algoritmos vencem micro-otimização.",
        },
      },
      {
        id: "mul",
        title: {
          en: "Multiplying with only adding",
          pt: "Multiplicar só somando",
          fr: "Multiplier en additionnant",
        },
        widget: "asm-mul",
        simple: {
          en: "Multiplying is just adding many times. Early computers had no multiply instruction — programmers did exactly this.",
          pt: "Multiplicar é só somar várias vezes. Os primeiros computadores não tinham multiplicação — programadores faziam exatamente isso.",
        },
        deeper: {
          en: "Repeated addition is O(value); shift-and-add is O(bits): for each bit of R2, add R1·2ⁱ if set. Hardware multipliers do the same in parallel with adder trees (Wallace/Dadda), trading area for one-cycle latency.",
          pt: "Somar repetidamente é O(valor); deslocar-e-somar é O(bits): para cada bit de R2, some R1·2ⁱ se estiver ligado. Multiplicadores em hardware fazem o mesmo em paralelo com árvores de somadores (Wallace/Dadda), trocando área por latência de um ciclo.",
        },
      },
      {
        id: "arrays",
        title: { en: "Arrays and memory", pt: "Vetores e memória", fr: "Tableaux et mémoire" },
        widget: "asm-max",
        simple: {
          en: "Memory is a long street of numbered boxes, 4 bytes each. To walk through a list, keep an address in a register and add 4 to it each step.",
          pt: "A memória é uma rua longa de caixas numeradas, de 4 bytes cada. Para percorrer uma lista, guarde um endereço num registrador e some 4 a cada passo.",
        },
        deeper: {
          en: "LD(Ra, offset, Rc) computes the effective address Ra + sext(offset): base+displacement addressing covers arrays (pointer increment), structs (constant offsets) and stack frames (BP-relative). Byte addressing with word-aligned loads is why indices are scaled by 4.",
          pt: "LD(Ra, deslocamento, Rc) calcula o endereço efetivo Ra + sext(deslocamento): base+deslocamento cobre vetores (incremento de ponteiro), structs (deslocamentos constantes) e quadros de pilha (relativos a BP). Endereçamento por byte com acessos alinhados é por que índices são multiplicados por 4.",
        },
      },
    ],
  },
  {
    id: "compilers",
    widgets: { "cx-explorer": CompilerExplorer, "cx-beat": lab("beat-compiler") },
    sections: [
      {
        id: "explorer",
        title: {
          en: "From code to instructions",
          pt: "Do código às instruções",
          fr: "Du code aux instructions",
        },
        widget: "cx-explorer",
        simple: {
          en: "A compiler is a translator: it turns lines like  x = x + 1;  into a few Beta instructions. Hover a line to see which instructions it became.",
          pt: "Um compilador é um tradutor: transforma linhas como  x = x + 1;  em algumas instruções Beta. Passe o mouse numa linha para ver em quais instruções ela virou.",
        },
        deeper: {
          en: "The compiler parses source into a syntax tree, then walks it: expressions become register computations (here using a stack of temporaries R1..R9), assignments become ST, conditions become CMP + BF, and while-loops become a test at the top with a branch back. Switch to 'Optimised' to see register allocation remove the loads and stores.",
          pt: "O compilador analisa o código numa árvore sintática e a percorre: expressões viram contas em registradores (aqui com uma pilha de temporários R1..R9), atribuições viram ST, condições viram CMP + BF e laços while viram um teste no topo com desvio de volta. Mude para 'Otimizado' para ver a alocação de registradores remover loads e stores.",
        },
      },
      {
        id: "beat",
        title: { en: "Beat the compiler", pt: "Vença o compilador", fr: "Bats le compilateur" },
        widget: "cx-beat",
        simple: {
          en: "Computers are fast, but a careless translation wastes time. Keeping numbers in registers instead of memory makes programs several times faster.",
          pt: "Computadores são rápidos, mas uma tradução descuidada desperdiça tempo. Manter números em registradores em vez da memória deixa programas várias vezes mais rápidos.",
        },
        deeper: {
          en: "Optimising compilers do register allocation (graph colouring), common-subexpression elimination, strength reduction (n*n via adds in a loop) and loop-invariant code motion. Your hand version is what -O2 aims for; the naive compiler is roughly -O0.",
          pt: "Compiladores otimizadores fazem alocação de registradores (coloração de grafos), eliminação de subexpressões comuns, redução de força (n*n com somas num laço) e movimentação de código invariante. Sua versão à mão é o que o -O2 busca; o compilador ingênuo é mais ou menos o -O0.",
        },
      },
    ],
  },
  {
    id: "stacks",
    widgets: { "stk-square": lab("proc-square"), "stk-fact": lab("proc-fact") },
    sections: [
      {
        id: "call",
        title: {
          en: "Calling a procedure",
          pt: "Chamando um procedimento",
          fr: "Appeler une procédure",
        },
        widget: "stk-square",
        simple: {
          en: "A procedure is a mini-program you can reuse. You leave the input on a pile (the stack), jump there, and it jumps back with the answer — like leaving a note for a friend and waiting for their reply.",
          pt: "Um procedimento é um miniprograma reutilizável. Você deixa a entrada numa pilha, pula até ele, e ele volta com a resposta — como deixar um bilhete para um amigo e esperar a resposta.",
        },
        deeper: {
          en: "The 6.004 convention: the caller pushes arguments in reverse order and CALLs (LP ← return address); the callee saves LP and BP, sets BP = SP, and finds argument k at BP − 12 − 4k; the result returns in R0; callee-saved registers are restored; the caller deallocates arguments. A shared convention is what lets separately compiled code interoperate.",
          pt: "A convenção do 6.004: quem chama empilha os argumentos em ordem inversa e faz CALL (LP ← endereço de retorno); quem é chamado salva LP e BP, faz BP = SP e acha o argumento k em BP − 12 − 4k; o resultado volta em R0; registradores salvos são restaurados; quem chamou desaloca os argumentos. Uma convenção comum é o que permite que código compilado separadamente conviva.",
        },
      },
      {
        id: "recursion",
        title: { en: "Recursion and the stack", pt: "Recursão e a pilha", fr: "Récursion et pile" },
        widget: "stk-fact",
        simple: {
          en: "A procedure can call itself! Each call gets its own fresh space on the stack, so they don't mix up their numbers. Step through and watch the stack grow, then unwind.",
          pt: "Um procedimento pode chamar a si mesmo! Cada chamada ganha seu próprio espaço na pilha, então os números não se misturam. Execute passo a passo e veja a pilha crescer e depois desfazer.",
        },
        deeper: {
          en: "Each activation record holds arguments, the saved LP/BP linkage, and locals; BP chains frames into a linked list (what debuggers walk for a backtrace). Recursion depth costs O(n) stack — tail calls can reuse the frame. Stack overflow is simply SP running into other data.",
          pt: "Cada registro de ativação guarda argumentos, os LP/BP salvos e variáveis locais; BP encadeia os quadros numa lista ligada (o que depuradores percorrem num backtrace). A profundidade da recursão custa pilha O(n) — chamadas de cauda podem reaproveitar o quadro. Estouro de pilha é só o SP invadindo outros dados.",
        },
      },
    ],
  },
];
