import { useMemo, useState } from "react";
import type { Locale } from "../i18n";
import { partGeom } from "../model/library";
import { pinName, pinValue } from "./Board";
import { inspect, type Check } from "./checks";
import { goalMet } from "./checks";
import { address, kits } from "./hardware";
import type { PathProject, Stage } from "./path";
import { Results } from "./Results";
import { language } from "./words";
import "./computerPath.css";

// Recreate the selected input or clock edge locally. Show actual drivers,
// including valid alternatives to a kit's reference wiring.
export default function InspectStage({
  project,
  id,
  check,
  locale,
}: {
  project: PathProject;
  id: Stage;
  check: Check;
  locale: Locale;
}) {
  const words = language(locale);
  const [index, setIndex] = useState(Math.max(check.first, 0));
  const engine = useMemo(() => inspect(project, id, index), [project, id, index]);
  const circuit = project.circuits[id]!;
  const { leads, circuit: fixed } = kits[id];
  const drivers = new Map(circuit.wires.map((wire) => [address(wire.to), wire.from]));
  const signals = [...leads, ...fixed.wires].map(({ to }) => {
    const key = address(to);
    const driver = drivers.get(key);
    const part = circuit.parts.find((item) => item.id === driver?.part);
    const pin = part && partGeom(part, project).pins.find((item) => item.id === driver?.pin);
    return {
      key,
      input: pinName(project, id, key),
      source: driver ? pinName(project, id, address(driver)) : undefined,
      value: part && pin ? pinValue(engine, part, pin) : "X",
    };
  });
  return (
    <div className="cs-inspect-stage">
      <Results
        check={
          id === "computer" && check.pass && !goalMet(project, id)
            ? { ...check, pass: false, diagnostic: words("pending") }
            : check
        }
        index={index}
        pick={setIndex}
        words={words}
        trace={() => setIndex(check.first)}
      />
      <div>
        <table>
          <caption aria-live="polite">
            {words("wireList")} · #{index + 1}
          </caption>
          <thead>
            <tr>
              <th scope="col">{words("in")}</th>
              <th scope="col">{words("listSource")}</th>
              <th scope="col">{words("live")}</th>
            </tr>
          </thead>
          <tbody>
            {signals.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.input}</th>
                <td>{row.source ?? words("disconnected")}</td>
                <td>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
