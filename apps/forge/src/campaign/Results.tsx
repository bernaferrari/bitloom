import { I } from "../ui/icons";
import { instruction, type Check } from "./checks";
import type { Words } from "./words";

export function Results({
  check,
  index,
  pick,
  words,
  trace,
}: {
  check: Check;
  index: number;
  pick(n: number): void;
  words: Words;
  trace(): void;
}) {
  const { rows, first, right } = check;
  const fails = rows[first]?.mismatch;
  const sequence = rows[0]?.instruction !== undefined;
  const perPage = sequence ? 9 : 8;
  const start = Math.floor(index / perPage) * perPage;
  const failedCase =
    fails &&
    (sequence
      ? "#" + (first + 1)
      : Object.entries(rows[first]!.set)
          .map(([key, v]) => key + "=" + v)
          .join(" "));
  return (
    <section className="cs-path-checks">
      <header>
        <h2>{words("checks")}</h2>
        <strong data-pass={check.pass}>
          {right} / {rows.length}
        </strong>
      </header>
      {check.pass ? (
        <p role="status" data-passed="">
          <I.check size={16} aria-hidden />
          {words("passed")}
        </p>
      ) : fails ? (
        <button
          className="cs-path-failure"
          onClick={trace}
          aria-label={[
            words("trace"),
            failedCase,
            fails.label,
            words("live"),
            fails.actual,
            words("target"),
            fails.expected,
          ].join(" ")}
        >
          <span>
            {failedCase} · {fails.label} <del>{fails.actual}</del> → <b>{fails.expected}</b>
          </span>
          <span>
            {words("trace")} <I.route size={14} aria-hidden />
          </span>
        </button>
      ) : (
        <p>
          {check.diagnostic === "budget" ? words("limit") : (check.diagnostic ?? words("wire"))}
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th scope="col">{sequence ? words("execute") : Object.keys(rows[0]!.set).join(" ")}</th>
            <th scope="col">{words("target")}</th>
            <th scope="col">{words("live")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(start, start + perPage).map((r, i) => {
            const n = i + start;
            const target = Object.values(r.expect).join(" ");
            const got = Object.keys(r.expect)
              .map((key) => r.got[key] ?? "X")
              .join(" ");
            return (
              <tr key={n} data-selected={n === index || undefined} onClick={() => pick(n)}>
                <th scope="row">
                  <button
                    aria-pressed={n === index}
                    aria-label={[
                      "#" + (n + 1),
                      sequence
                        ? r.executed === undefined
                          ? "—"
                          : instruction(r.executed)
                        : Object.entries(r.set)
                            .map(([name, value]) => name + "=" + value)
                            .join(" "),
                      words("target"),
                      ...Object.entries(r.expect).map(([name, value]) => name + "=" + value),
                      words("live"),
                      ...Object.keys(r.expect).map((name) => name + "=" + (r.got[name] ?? "X")),
                    ].join(" ")}
                  >
                    {sequence
                      ? `${n + 1} · ${r.executed === undefined ? "—" : instruction(r.executed)}`
                      : Object.values(r.set).join(" ")}
                  </button>
                </th>
                <td>{target}</td>
                <td data-pass={r.pass}>
                  {got} {r.pass ? "✓" : "×"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <footer>
        <span>{Object.keys(rows[0]!.expect).join(" · ")}</span>
        {rows.length > perPage && (
          <>
            <button
              aria-label={words("back")}
              disabled={!start}
              onClick={() => pick(start - perPage)}
            >
              <I.arrowLeft />
            </button>
            <span>
              {start + 1}–{Math.min(start + perPage, rows.length)}
            </span>
            <button
              aria-label={words("more")}
              disabled={start + perPage >= rows.length}
              onClick={() => pick(start + perPage)}
            >
              <I.arrowRight />
            </button>
          </>
        )}
      </footer>
    </section>
  );
}
