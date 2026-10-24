import { layoutLength } from "../../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { Bit, Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import { sfx } from "../../ui/sound";

const log2 = Math.log2;

/* ---------- Guess my number: information = halving ---------- */

export function InfoBits({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const N = 64;
  const [secret, setSecret] = useState(() => 1 + Math.floor(Math.random() * N));
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(N);
  const [asked, setAsked] = useState<{ q: number; ans: "higher" | "lower" | "yes" }[]>([]);
  const found = asked.some((a) => a.ans === "yes");
  const [wins, setWins] = useState(0);
  useSolveWhen(wins >= 1, onSolve, solved);

  const guess = (q: number) => {
    if (found || q < lo || q > hi) return;
    const ans = q === secret ? "yes" : q < secret ? "higher" : "lower";
    setAsked([...asked, { q, ans }]);
    if (ans === "higher") setLo(q + 1);
    else if (ans === "lower") setHi(q - 1);
    else {
      sfx(asked.length + 1 <= 6 ? "unlock" : "pass");
      if (asked.length + 1 <= 6) setWins(wins + 1);
    }
    if (ans !== "yes") sfx("click");
  };
  const reset = () => {
    setSecret(1 + Math.floor(Math.random() * N));
    setLo(1);
    setHi(N);
    setAsked([]);
  };
  const remaining = found ? 1 : hi - lo + 1;
  const bitsLeft = log2(remaining);
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "I picked a number from 1 to 64. Find it in 6 guesses or fewer.",
          "Escolhi um número de 1 a 64. Ache em 6 palpites ou menos.",
          "J’ai choisi un nombre de 1 à 64. Trouve-le en 6 essais ou moins.",
          "मैंने 1 से 64 के बीच एक नंबर चुना है। 6 या कम अंदाज़ों में ढूँढो।",
          "我從 1 到 64 之間選了一個數字。在 6 次以內猜中它。",
          "我在 1 到 64 之间选了一个数。在 6 次以内猜中它。",
        )}
        how={T(
          "Tap a number to guess. I'll say if mine is higher or lower.",
          "Toque num número para chutar. Eu digo se o meu é maior ou menor.",
          "Touche un nombre pour deviner. Je te dis si le mien est plus grand ou plus petit.",
          "अंदाज़ा लगाने के लिए किसी नंबर पर टैप करो। मैं बताऊँगा कि मेरा नंबर बड़ा है या छोटा।",
          "點一個數字來猜。我會告訴你我的數字比較大還是比較小。",
          "点一个数来猜。我会告诉你我的数更大还是更小。",
        )}
        done={solved}
      />
      <div className="numgrid">
        {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
          const out = n < lo || n > hi;
          const isSecret = found && n === secret;
          return (
            <button
              key={n}
              className={`ncell${out ? " out" : ""}${isSecret ? " hit" : ""}`}
              onClick={() => guess(n)}
              disabled={out || found}
            >
              {n}
            </button>
          );
        })}
      </div>
      <div className="w-row">
        <div className="readout">
          <b>{asked.length}</b>
          <span>{t(T("guesses", "palpites", "essais", "अंदाज़े", "猜測次數", "猜测次数"))}</span>
        </div>
        <div className="readout">
          <b>{remaining}</b>
          <span>
            {t(
              T(
                "numbers left",
                "números restantes",
                "nombres restants",
                "नंबर बचे",
                "剩下的數字",
                "剩下的数",
              ),
            )}
          </span>
        </div>
        <div className="readout">
          <b>{bitsLeft.toFixed(2)}</b>
          <span>
            {t(
              T(
                "bits left: yes/no questions still needed",
                "bits restantes: perguntas de sim/não que faltam",
                "bits restants : questions oui/non encore nécessaires",
                "बचे बिट: अभी कितने हाँ/ना सवाल चाहिए",
                "剩下的位元：還需要幾個是非題",
                "剩下的比特：还需要几个是非题",
              ),
            )}
          </span>
        </div>
        <div className="forge-layout-flex-1" />
        {asked.length > 0 && (
          <div className="trail">
            {asked.map((a, i) => (
              <span key={i} className={a.ans}>
                {a.q}
                {a.ans === "higher" ? "↑" : a.ans === "lower" ? "↓" : "✓"}
              </span>
            ))}
          </div>
        )}
      </div>
      {found && (
        <div className="w-row">
          <span className={asked.length <= 6 ? "good" : "meh"}>
            {asked.length <= 6
              ? t(
                  T(
                    "Found it! Tip: always pick the middle — each answer is then worth exactly 1 bit.",
                    "Achou! Dica: sempre escolha o meio — assim cada resposta vale exatamente 1 bit.",
                    "Trouvé ! Astuce : vise toujours le milieu — chaque réponse vaut alors exactement 1 bit.",
                    "मिल गया! टिप: हमेशा बीच वाला चुनो — तब हर जवाब ठीक 1 बिट का होता है।",
                    "猜中了！訣竅：每次都選中間——這樣每個回答剛好值 1 位元。",
                    "猜中了！诀窍：每次都选中间——这样每个回答正好值 1 比特。",
                  ),
                )
              : t(
                  T(
                    "Found it, but in more than 6. Try picking the middle of what's left.",
                    "Achou, mas com mais de 6. Tente escolher o meio do que sobrou.",
                    "Trouvé, mais en plus de 6. Vise le milieu de ce qui reste.",
                    "मिल गया, पर 6 से ज़्यादा में। बचे हुए नंबरों का बीच वाला चुनकर देखो।",
                    "猜中了，但超過 6 次。試著選剩下範圍的中間。",
                    "猜中了，但超过 6 次。试试每次选剩下范围的中间。",
                  ),
                )}
          </span>
          <button className="btn sm" onClick={reset}>
            {t(T("Play again", "Jogar de novo", "Rejouer", "फिर खेलो", "再玩一次", "再玩一次"))}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Entropy ---------- */

export function Entropy({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const syms = ["☀️", "🌧️", "⛅", "❄️"];
  const [w, setW] = useState([70, 20, 8, 2]);
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const p = w.map((x) => x / total);
  const H = p.reduce((s, x) => s + (x > 0 ? x * log2(1 / x) : 0), 0);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (stage === 0 && H >= 1.98) {
      setStage(1);
      sfx("pass");
    } else if (stage === 1 && H <= 0.5) setStage(2);
  }, [H, stage]);
  useSolveWhen(stage >= 2, onSolve, solved);
  return (
    <div className="forge-w">
      <Goal
        text={
          stage === 0
            ? T(
                "A town's weather report. Make it as surprising as possible (entropy ≈ 2 bits).",
                "A previsão do tempo de uma cidade. Deixe-a o mais surpreendente possível (entropia ≈ 2 bits).",
                "La météo d’une ville. Rends-la la plus surprenante possible (entropie ≈ 2 bits).",
                "एक शहर की मौसम रिपोर्ट। इसे जितना हो सके उतना चौंकाने वाला बनाओ (एंट्रॉपी ≈ 2 बिट)।",
                "一座小鎮的天氣預報。讓它盡可能出人意料（熵 ≈ 2 位元）。",
                "一座小镇的天气预报。让它尽可能出人意料（熵 ≈ 2 比特）。",
              )
            : T(
                "Now make it boring: entropy below 0.5 bits.",
                "Agora deixe-a chata: entropia abaixo de 0,5 bit.",
                "Maintenant rends-la ennuyeuse : entropie sous 0,5 bit.",
                "अब इसे बोरिंग बनाओ: एंट्रॉपी 0.5 बिट से कम।",
                "現在讓它變無聊：熵低於 0.5 位元。",
                "现在让它变无聊：熵低于 0.5 比特。",
              )
        }
        done={solved}
      />
      <div className="ent">
        {syms.map((s, i) => (
          <div key={i} className="ent-row">
            <span className="sym">{s}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={w[i]}
              onChange={(e) => setW(w.map((x, k) => (k === i ? Number(e.target.value) : x)))}
            />
            <span className="pct">{Math.round(p[i]! * 100)}%</span>
            <span className="info">{p[i]! > 0 ? `${log2(1 / p[i]!).toFixed(2)} bits` : "—"}</span>
          </div>
        ))}
      </div>
      <div className="meter">
        <div
          className={`meter-fill${true && `${(H / 2) * 100}%` != null ? " forge-layout-width" : ""}`}
          style={{ "--forge-layout-width": layoutLength(`${(H / 2) * 100}%`) } as CSSProperties}
        />
        <span>
          H = <b>{H.toFixed(3)}</b>{" "}
          {t(
            T(
              "bits per report",
              "bits por previsão",
              "bits par bulletin",
              "बिट प्रति रिपोर्ट",
              "位元／每則預報",
              "比特／每条预报",
            ),
          )}
        </span>
      </div>
      <p className="w-note">
        {t(
          T(
            "Rare weather is a big surprise (many bits). Common weather is barely news.",
            "Tempo raro é uma grande surpresa (muitos bits). Tempo comum quase não é notícia.",
            "Un temps rare est une grosse surprise (beaucoup de bits). Un temps courant n’est presque pas une nouvelle.",
            "कम होने वाला मौसम बड़ा सरप्राइज़ है (कई बिट)। आम मौसम तो खबर ही नहीं।",
            "罕見的天氣是大驚喜（很多位元）。常見的天氣幾乎不算新聞。",
            "罕见的天气是大惊喜（很多比特）。常见的天气几乎不算新闻。",
          ),
        )}
      </p>
    </div>
  );
}

/* ---------- Unsigned binary & hex ---------- */

export function Numbers({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const targets = useMemo(
    () => [13, 42, 200].map((x, i) => (i === 0 ? x : x + Math.floor(Math.random() * 7))),
    [],
  );
  const [bits, setBits] = useState(0);
  const [round, setRound] = useState(0);
  const target = targets[Math.min(round, targets.length - 1)]!;
  useEffect(() => {
    if (bits !== target || round >= targets.length) return;
    const id = setTimeout(() => {
      sfx("pass");
      setRound((r) => r + 1);
      setBits(0);
    }, 450);
    return () => clearTimeout(id);
  }, [bits, target, round, targets.length]);
  useSolveWhen(round >= targets.length, onSolve, solved);
  const hex = bits.toString(16).toUpperCase().padStart(2, "0");
  return (
    <div className="forge-w">
      <Goal
        text={
          round < targets.length
            ? T(
                `Flip bits to make ${target}`,
                `Mude os bits para formar ${target}`,
                `Bascule des bits pour former ${target}`,
                `${target} बनाने के लिए बिट पलटो`,
                `翻轉位元，拼出 ${target}`,
                `翻转比特，拼出 ${target}`,
              )
            : T(
                "Binary master!",
                "Mestre do binário!",
                "Maître du binaire !",
                "बाइनरी मास्टर!",
                "二進位大師！",
                "二进制大师！",
              )
        }
        how={T(
          "Tap a bit to flip it between 0 and 1. Each one adds the number under it.",
          "Toque num bit para trocar entre 0 e 1. Cada um soma o número embaixo dele.",
          "Touche un bit pour le basculer entre 0 et 1. Chacun ajoute le nombre sous lui.",
          "किसी बिट पर टैप करके उसे 0 और 1 के बीच बदलो। हर बिट अपने नीचे लिखा नंबर जोड़ता है।",
          "點一個位元，讓它在 0 和 1 之間切換。每個 1 都會加上它下面的數字。",
          "点一个比特，让它在 0 和 1 之间切换。每个 1 都会加上它下面的数。",
        )}
        done={solved}
        sub={`${Math.min(round, targets.length)}/${targets.length}`}
      />
      <div className="bitrow">
        {[7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
          <Bit
            key={i}
            v={(bits >> i) & 1}
            label={1 << i}
            size="lg"
            onClick={() => setBits(bits ^ (1 << i))}
          />
        ))}
      </div>
      <div className="w-row center">
        <div className={`bignum${bits === target ? " hit" : ""}`}>{bits}</div>
        <div className="readout">
          <b>0x{hex}</b>
          <span>{t(T("hex · base 16", "hex · base 16", "hex · base 16", "हेक्स · बेस 16", "十六進位", "十六进制"))}</span>
        </div>
        <div className="readout">
          <b className="mono">
            {(bits >> 4).toString(2).padStart(4, "0")} {(bits & 15).toString(2).padStart(4, "0")}
          </b>
          <span>
            {t(
              T(
                "each group of 4 bits (a nibble) → one hex digit",
                "cada grupo de 4 bits (um nibble) → um dígito hex",
                "chaque groupe de 4 bits (un quartet) → un chiffre hex",
                "4 बिट का हर समूह (निबल) → एक हेक्स अंक",
                "每 4 個位元（半位元組）→ 一個十六進位數字",
                "每 4 个比特（半字节）→ 一位十六进制数",
              ),
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Two's complement ---------- */

export function Twos({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [bits, setBits] = useState(5);
  const signed = bits & 0x80 ? bits - 256 : bits;
  const goals = [-1, -5, -128];
  const [round, setRound] = useState(0);
  const target = goals[Math.min(round, goals.length - 1)]!;
  useEffect(() => {
    if (signed !== target || round >= goals.length) return;
    const id = setTimeout(() => {
      sfx("pass");
      setRound((r) => r + 1);
    }, 450);
    return () => clearTimeout(id);
  }, [signed, target, round, goals.length]);
  useSolveWhen(round >= goals.length, onSolve, solved);
  const negate = () => setBits(((~bits & 0xff) + 1) & 0xff);
  return (
    <div className="forge-w">
      <Goal
        text={
          round < goals.length
            ? T(
                `Make the number ${target}`,
                `Forme o número ${target}`,
                `Forme le nombre ${target}`,
                `नंबर ${target} बनाओ`,
                `拼出數字 ${target}`,
                `拼出数字 ${target}`,
              )
            : T(
                "You can count below zero in binary!",
                "Você sabe contar abaixo de zero em binário!",
                "Tu sais compter sous zéro en binaire !",
                "तुम बाइनरी में ज़ीरो से नीचे गिन सकते हो!",
                "你會用二進位數到零以下了！",
                "你会用二进制数到零以下了！",
              )
        }
        how={T(
          "Tap bits to flip them. The left one is worth −128.",
          "Toque nos bits para trocá-los. O da esquerda vale −128.",
          "Touche les bits pour les basculer. Celui de gauche vaut −128.",
          "बिट पलटने के लिए उन पर टैप करो। सबसे बाएँ वाला −128 का है।",
          "點位元來翻轉它們。最左邊那個值 −128。",
          "点比特来翻转它们。最左边那个值 −128。",
        )}
        done={solved}
        sub={`${Math.min(round, goals.length)}/${goals.length}`}
      />
      <div className="bitrow">
        {[7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
          <Bit
            key={i}
            v={(bits >> i) & 1}
            label={i === 7 ? -128 : 1 << i}
            size="lg"
            tone={i === 7 ? "hint" : undefined}
            onClick={() => setBits(bits ^ (1 << i))}
          />
        ))}
      </div>
      <div className="w-row center">
        <div className={`bignum${signed === target ? " hit" : ""}`}>{signed}</div>
        <div className="readout">
          <b>{bits}</b>
          <span>
            {t(
              T(
                "same bits, unsigned",
                "mesmos bits, sem sinal",
                "mêmes bits, non signé",
                "वही बिट, अनसाइन्ड",
                "同樣的位元，無號數",
                "同样的比特，无符号数",
              ),
            )}
          </span>
        </div>
        <button className="btn" onClick={negate}>
          ±{" "}
          {t(
            T(
              "Negate: flip all, add 1",
              "Negar: inverter tudo, somar 1",
              "Opposé : tout inverser, +1",
              "उल्टा करो: सब पलटो, 1 जोड़ो",
              "取負：全部翻轉，再加 1",
              "取负：全部翻转，再加 1",
            ),
          )}
        </button>
      </div>
      <p className="w-note">
        {t(
          T(
            "The leftmost bit is worth −128 instead of +128. That's the whole trick.",
            "O bit mais à esquerda vale −128 em vez de +128. Esse é todo o truque.",
            "Le bit le plus à gauche vaut −128 au lieu de +128. C’est tout le secret.",
            "सबसे बाईं बिट की कीमत +128 नहीं, −128 है। बस यही पूरी ट्रिक है।",
            "最左邊的位元值 −128 而不是 +128。秘訣就這麼簡單。",
            "最左边的位值 −128 而不是 +128。诀窍就这么简单。",
          ),
        )}
      </p>
    </div>
  );
}

/* ---------- Huffman: build the tree yourself ---------- */

interface HNode {
  id: number;
  label: string;
  w: number;
  kids?: [HNode, HNode];
}

export function Huffman({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const MSG = "ABRACADABRA";
  const initial = useMemo(() => {
    const f = new Map<string, number>();
    for (const c of MSG) f.set(c, (f.get(c) ?? 0) + 1);
    return [...f].map(([label, w], id) => ({ id, label, w }) as HNode);
  }, []);
  const [forest, setForest] = useState<HNode[]>(initial);
  const [pick, setPick] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [nextId, setNextId] = useState(100);
  const done = forest.length === 1;
  useSolveWhen(done, onSolve, solved);

  const choose = (n: HNode) => {
    if (done) return;
    const sorted = [...forest].sort((a, b) => a.w - b.w);
    const smallestTwo = sorted.slice(0, 2).map((x) => x.w);
    const already = pick.map((id) => forest.find((x) => x.id === id)!.w);
    const allowed = [...smallestTwo];
    for (const w of already) allowed.splice(allowed.indexOf(w), 1);
    if (pick.includes(n.id)) {
      setPick(pick.filter((x) => x !== n.id));
      return;
    }
    if (!allowed.includes(n.w)) {
      setShake(n.id);
      sfx("fail");
      setTimeout(() => setShake(null), 400);
      return;
    }
    const np = [...pick, n.id];
    if (np.length === 2) {
      const [a, b] = np.map((id) => forest.find((x) => x.id === id)!) as [HNode, HNode];
      const merged: HNode = { id: nextId, label: a.label + b.label, w: a.w + b.w, kids: [a, b] };
      setNextId(nextId + 1);
      setForest([...forest.filter((x) => x.id !== a.id && x.id !== b.id), merged]);
      setPick([]);
      sfx("connect");
    } else {
      setPick(np);
      sfx("click");
    }
  };

  const codes = new Map<string, string>();
  const walk = (n: HNode, code: string) => {
    if (!n.kids) codes.set(n.label, code || "0");
    else {
      walk(n.kids[0], code + "0");
      walk(n.kids[1], code + "1");
    }
  };
  if (done) walk(forest[0]!, "");
  const avg = done
    ? initial.reduce((s, n) => s + n.w * codes.get(n.label)!.length, 0) / MSG.length
    : 0;
  const H = initial.reduce((s, n) => s + (n.w / MSG.length) * log2(MSG.length / n.w), 0);

  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Squeeze "${MSG}". Keep joining the two rarest piles until one tree is left.`,
          `Comprima "${MSG}". Junte sempre as duas pilhas mais raras até sobrar uma árvore.`,
          `Compresse "${MSG}". Réunis toujours les deux tas les plus rares jusqu’à n’avoir qu’un arbre.`,
          `"${MSG}" को छोटा करो। सबसे कम वाले दो ढेर जोड़ते रहो, जब तक एक ही पेड़ न बचे।`,
          `壓縮「${MSG}」。不斷合併最少見的兩堆，直到只剩一棵樹。`,
          `压缩“${MSG}”。不断合并最少见的两堆，直到只剩一棵树。`,
        )}
        done={solved}
      />
      <div className="forest">
        {[...forest]
          .sort((a, b) => a.w - b.w)
          .map((n) => (
            <TreeView
              key={n.id}
              node={n}
              picked={pick.includes(n.id)}
              shake={shake === n.id}
              onPick={() => choose(n)}
            />
          ))}
      </div>
      {done ? (
        <div className="w-row">
          <div className="codes">
            {initial.map((n) => (
              <span key={n.label}>
                <b>{n.label}</b> <code>{codes.get(n.label)}</code> <small>×{n.w}</small>
              </span>
            ))}
          </div>
          <div className="readout">
            <b>{avg.toFixed(2)}</b>
            <span>
              {t(
                T(
                  "bits/letter (was 3)",
                  "bits/letra (eram 3)",
                  "bits/lettre (avant 3)",
                  "बिट/अक्षर (पहले 3)",
                  "位元／字母（原本 3）",
                  "比特／字母（原来是 3）",
                ),
              )}
            </span>
          </div>
          <div className="readout">
            <b>{H.toFixed(2)}</b>
            <span>
              {t(
                T(
                  "entropy: the limit",
                  "entropia: o limite",
                  "entropie : la limite",
                  "एंट्रॉपी: सीमा",
                  "熵：極限",
                  "熵：极限",
                ),
              )}
            </span>
          </div>
        </div>
      ) : (
        <p className="w-note">
          {t(
            T(
              "Numbers are how often each letter appears. Tap the two smallest piles.",
              "Os números dizem quantas vezes cada letra aparece. Toque nas duas menores pilhas.",
              "Les nombres indiquent la fréquence de chaque lettre. Touche les deux plus petits tas.",
              "नंबर बताते हैं कि हर अक्षर कितनी बार आता है। दो सबसे छोटे ढेरों पर टैप करो।",
              "數字代表每個字母出現的次數。點選最小的兩堆。",
              "数字表示每个字母出现的次数。点一下最小的两堆。",
            ),
          )}
        </p>
      )}
    </div>
  );
}

function TreeView({
  node,
  picked,
  shake,
  onPick,
}: {
  node: HNode;
  picked: boolean;
  shake: boolean;
  onPick: () => void;
}) {
  // Lay out leaves left to right; internal nodes centred over children.
  const nodes: { x: number; y: number; n: HNode }[] = [];
  const edges: { x1: number; y1: number; x2: number; y2: number; bit: string }[] = [];
  let leaf = 0;
  const depthOf = (n: HNode): number =>
    n.kids ? 1 + Math.max(depthOf(n.kids[0]), depthOf(n.kids[1])) : 0;
  const D = depthOf(node);
  const place = (n: HNode, d: number): number => {
    let x: number;
    if (!n.kids) x = leaf++ * 34 + 17;
    else {
      const a = place(n.kids[0], d + 1);
      const b = place(n.kids[1], d + 1);
      x = (a + b) / 2;
      edges.push(
        { x1: x, y1: d * 38 + 16, x2: a, y2: (d + 1) * 38 + 16, bit: "0" },
        { x1: x, y1: d * 38 + 16, x2: b, y2: (d + 1) * 38 + 16, bit: "1" },
      );
    }
    nodes.push({ x, y: d * 38 + 16, n });
    return x;
  };
  place(node, 0);
  const W = Math.max(1, leaf) * 34;
  const H = (D + 1) * 38;
  return (
    <button className={`tree${picked ? " picked" : ""}${shake ? " shake" : ""}`} onClick={onPick}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {edges.map((e, i) => (
          <g key={i}>
            <line
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="var(--line-2)"
              strokeWidth={1.5}
            />
            <text
              x={(e.x1 + e.x2) / 2 + (e.bit === "0" ? -6 : 6)}
              y={(e.y1 + e.y2) / 2}
              className="edge-bit"
              textAnchor="middle"
            >
              {e.bit}
            </text>
          </g>
        ))}
        {nodes.map(({ x, y, n }) => (
          <g key={n.id} transform={`translate(${x} ${y})`}>
            <circle r={n.kids ? 11 : 14} className={n.kids ? "inner" : "leaf"} />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              className={n.kids ? "w-inner" : "w-leaf"}
            >
              {n.kids ? n.w : n.label}
            </text>
            {!n.kids && (
              <text y={22} textAnchor="middle" className="w-count">
                {n.w}
              </text>
            )}
          </g>
        ))}
      </svg>
      {node.kids && <span className="tree-w">{node.w}</span>}
    </button>
  );
}

/* ---------- Hamming(7,4): find the flipped bit ---------- */

function hammingEncode(d: number) {
  // positions 1..7: p1 p2 d1 p4 d2 d3 d4
  const d1 = (d >> 3) & 1,
    d2 = (d >> 2) & 1,
    d3 = (d >> 1) & 1,
    d4 = d & 1;
  const p1 = d1 ^ d2 ^ d4;
  const p2 = d1 ^ d3 ^ d4;
  const p4 = d2 ^ d3 ^ d4;
  return [p1, p2, d1, p4, d2, d3, d4];
}

export function Hamming({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const newRound = () => {
    const word = hammingEncode(Math.floor(Math.random() * 16));
    const flip = Math.floor(Math.random() * 7);
    word[flip] ^= 1;
    return { word, flip };
  };
  const [r, setR] = useState(newRound);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [fixed, setFixed] = useState(false);
  useSolveWhen(score >= 3, onSolve, solved);
  const w = r.word;
  const groups = [
    { name: "P1", pos: [0, 2, 4, 6], color: "var(--forge-hue-blue)" },
    { name: "P2", pos: [1, 2, 5, 6], color: "var(--forge-hue-pink)" },
    { name: "P4", pos: [3, 4, 5, 6], color: "var(--forge-pixel-yellow)" },
  ];
  const bad = groups.map((g) => g.pos.reduce((s, i) => s ^ w[i]!, 0) === 1);
  const syndrome = (bad[0] ? 1 : 0) + (bad[1] ? 2 : 0) + (bad[2] ? 4 : 0);
  const click = (i: number) => {
    if (fixed) return;
    if (i === r.flip) {
      const word = [...w];
      word[i] ^= 1;
      setR({ ...r, word });
      setFixed(true);
      setScore(score + 1);
      sfx("pass");
      setTimeout(() => {
        setR(newRound());
        setFixed(false);
      }, 1100);
    } else {
      setWrong(i);
      sfx("fail");
      setTimeout(() => setWrong(null), 500);
    }
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "A cosmic ray flipped one bit. Use the checks to find it and click to fix it.",
          "Um raio cósmico inverteu um bit. Use as verificações para achá-lo e clique para consertar.",
          "Un rayon cosmique a inversé un bit. Utilise les contrôles pour le trouver et clique pour le réparer.",
          "एक कॉस्मिक किरण ने एक बिट पलट दी। चेक्स से उसे ढूँढो और क्लिक करके ठीक करो।",
          "一道宇宙射線翻轉了一個位元。用檢查位找出它，點一下修好它。",
          "一道宇宙射线翻转了一个比特。用校验位找出它，点一下修好它。",
        )}
        done={solved}
        sub={`${Math.min(score, 3)}/3`}
      />
      <div className="bitrow">
        {w.map((b, i) => (
          <div key={i} className="hbit">
            <Bit
              v={b}
              onClick={() => click(i)}
              label={`#${i + 1}`}
              size="lg"
              tone={wrong === i ? "err" : fixed && i === r.flip ? "ok" : undefined}
            />
            <div className="dots">
              {groups.map((g) =>
                g.pos.includes(i) ? (
                  <i
                    key={g.name}
                    className={`${true && g.color != null ? " forge-layout-background" : ""}`}
                    style={{ "--forge-layout-background": g.color } as CSSProperties}
                  />
                ) : (
                  <i key={g.name} className="empty" />
                ),
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="w-row">
        {groups.map((g, k) => (
          <div
            key={g.name}
            className={`${`check${bad[k] && !fixed ? " bad" : ""}`}${true && g.color != null ? " forge-layout-border-color" : ""}`}
            style={{ "--forge-layout-border-color": g.color } as CSSProperties}
          >
            <b
              className={`${true && g.color != null ? " forge-layout-color" : ""}`}
              style={{ "--forge-layout-color": g.color } as CSSProperties}
            >
              {g.name}
            </b>{" "}
            {bad[k] && !fixed
              ? t(T("odd ✕", "ímpar ✕", "impair ✕", "विषम ✕", "奇數 ✕", "奇数 ✕"))
              : t(T("even ✓", "par ✓", "pair ✓", "सम ✓", "偶數 ✓", "偶数 ✓"))}
          </div>
        ))}
        <div className="readout">
          <b>{fixed ? "—" : syndrome}</b>
          <span>
            {t(
              T(
                "failing checks add up to the bad position",
                "as verificações que falham somam a posição errada",
                "les contrôles en échec donnent la position fautive",
                "फेल हुए चेक्स जोड़ने पर गलत जगह मिलती है",
                "失敗的檢查加起來就是出錯的位置",
                "没通过的校验加起来就是出错的位置",
              ),
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

export { Slider };
