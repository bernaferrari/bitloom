import { useLabText } from "./labText";
import {ValueOrigin} from "./ValueOrigin";
import { useState, useSyncExternalStore } from "react";
import type { Part } from "../model/types";
import { partGeom } from "../model/library";
import { observedPinValue } from "../render/signalPresentation";
import { decodeWord } from "../render/word";
import { editor, engine, setProp } from "../state/editor";
import { useStore } from "../state/store";
import "./wordInspector.css";

export function WordInspector({ part, source }: { part: Part; source?: string }) {
  const { say } = useLabText();
  const project = useStore(editor, (s) => s.project);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [chosen, choose] = useState("");
  const [little, setLittle] = useState(false);
  const pins = partGeom(part, project).pins.filter((p) =>
    source !== undefined ? p.dir === "out" && p.id === source : p.width > 1,
  );
  const key = (p: (typeof pins)[number]) => p.dir + ":" + p.id;
  const pin = pins.find((p) => key(p) === chosen) ?? pins.find((p) => p.dir === "out") ?? pins[0];
  if (!pin) return null;
  const bank = part.kind === "const" && part.props.display === "bank" && !source && !part.locked;
  const { v, u,high,highU,z } = observedPinValue(engine, part.id, pin);
  const bits = pin.width;
  const net=engine.netAt(part.id,pin.id,pin.dir);
  const word = decodeWord(v, u, bits, little, high,highU,z);
  const groups = word.binary.match(/.{1,4}(?=(?:.{4})*$)/g);
  return (
    <section data-word="" aria-label={say("Live signal")}>
      <header>
        <strong>{say(bits === 32 ? "{bits}-bit word" : "{bits}-bit signal", { bits })}</strong>
        {pins.length > 1 && (
          <select value={key(pin)} aria-label={say("Signal pin")} onChange={(e) => choose(e.target.value)}>
            {pins.map((p) => (
              <option key={key(p)} value={key(p)}>
                {p.dir === "out" ? say("Out") : say("In")} · {p.label || p.id}
              </option>
            ))}
          </select>
        )}
      </header>
      <div
        data-binary=""
        aria-label={say("Binary {n}", { n: word.binary })}
        title={say("Binary · most significant bit first")}
      >
        {bank ? Array.from(word.binary, (bit, i) => {
              const index = bits - 1 - i;
              return (
                <button
                  key={index}
                  type="button"
                  aria-label={say("Bit {index} · {n}", { index, n: 2 ** index })}
                  aria-pressed={bit === "1"}
                  onClick={() => setProp(part.id, "value", (v ^ (1 << index)) >>> 0)}
                >
                  {bit}
                </button>
              );
            }) : groups?.map((group, i) => <code key={i}>{group}</code>)}
      </div>
      <ValueOrigin key={net} net={net}/>
      {!word.known ? (
        <p>{engine.z[net] ? say("Z means no driver is enabled. Check the enable pins.") : part.kind==="shared" ? say("X marks conflicting or unknown signals. Check ERR and each driver.") : say("X marks an unknown bit. Check the driver before reading this value.")}</p>
      ) : bits === 1 ? (
        <p>{v ? say("High") : say("Low")}</p>
      ) : (
        <>
          <dl>
            <dt>{say("Hex")}</dt>
            <dd>{word.hex}</dd>
            <dt>{say("Unsigned")}</dt>
            <dd>{word.unsigned}</dd>
            <dt>{say("Signed")}</dt>
            <dd>{word.signed}</dd>
            <dt>{say("Octal")}</dt>
            <dd>{word.octal}</dd>
            {word.float !== null && (
              <>
                <dt>{say("Float{n}", { n: bits })}</dt>
                <dd title={word.float}>
                  {word.float.length > 14 ? Number(word.float).toPrecision(9) : word.float}
                </dd>
              </>
            )}
          </dl>
          <header>
            <strong>{say("Bytes")}</strong>
            {bits > 8 && (
              <select
                aria-label={say("Byte order")}
                value={little ? "le" : "be"}
                onChange={(e) => setLittle(e.target.value === "le")}
              >
                <option value="be">{say("Big-endian")}</option>
                <option value="le">{say("Little-endian")}</option>
              </select>
            )}
          </header>
          <dl>
            <dt>ASCII</dt>
            <dd>{word.ascii}</dd>
            <dt>Base64</dt>
            <dd>{word.base64}</dd>
          </dl>
          {bits % 8 !== 0 && <p>High bits padded with zeros to {Math.ceil(bits / 8) * 8} bits.</p>}
        </>
      )}
    </section>
  );
}
