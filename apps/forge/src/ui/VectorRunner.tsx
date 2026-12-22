import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { circuitPins } from "../grading/pins";
import { grade } from "../grading/grade";
import { specFromLogisimVectors } from "../grading/logisimVectors";
import type { Project } from "../model/types";
import { wordText } from "../render/wordSignal";
import { editor, engine } from "../state/editor";

export function VectorRunner({ project, close }: { project: Project; close: () => void }) {
  const upload = useRef<HTMLInputElement>(null);
  const [fileName, setName] = useState("");
  const circuit = project.circuits[editor.get().active]!;
  const { inputs, outputs } = circuitPins(circuit);
  const pins = [...inputs, ...outputs];
  const template = pins.map((p) => p.label + (p.width > 1 ? "[" + p.width + "]" : "")).join(" ");
  const [text, edit] = useState(template ? template + "\n" : "");
  const [result, report] = useState("");
  const [passed, setPassed] = useState(false);
  function capture() {
    const header = text
      .split(/\r?\n/)
      .map((s) => s.split("#")[0]!.trim())
      .find(Boolean);
    setPassed(false);
    if (header && header.replace(/\s+/g, " ") !== template) {
      report(
        "Use the original pin order to capture a row. Save your current tests before clearing the header.",
      );
      return;
    }
    const values: string[] = [];
    for (const { part, width, dir, label } of pins) {
      const net =
        dir === "in" ? engine.netAt(part.id, "o", "out") : engine.netAt(part.id, "i", "in");
      if (net < 0 || engine.u[net] || engine.highUnknown[net]) {
        if (net >= 0 && width <= 32 && engine.z[net] === 2 ** width - 1) {
          values.push("<float>");
          continue;
        }
        report("Cannot capture " + label + ". Connect the pin and resolve any unknown bits first.");
        return;
      }
      values.push(
        wordText(
          { ...engine.value(net, width), high: engine.high[net] },
          width,
          width === 1 ? "bin" : "hex",
        ),
      );
    }
    const prior = header ? text.trimEnd() : template;
    const lines = [...prior.split(/\r?\n/), values.join(" ")].map((s) => s.trim().split(/\s+/));
    if (lines.every((row) => row.length === pins.length) && !prior.includes("#")) {
      const widths = pins.map((_, i) => lines.reduce((n, row) => Math.max(n, row[i]!.length), 0));
      edit(
        lines
          .map((row) =>
            row
              .map((cell, i) => cell.padEnd(widths[i]!))
              .join("  ")
              .trimEnd(),
          )
          .join("\n") + "\n",
      );
    } else edit(prior + "\n" + values.join(" ") + "\n");
    report("");
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = circuit.name + "-vectors.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const canRun = outputs.length > 0;
  function run() {
    setPassed(false);
    try {
      if (text.length > 200000) throw Error("Use a vector file below 200,000 characters.");
      const spec = specFromLogisimVectors(text);
      const result = grade(project, { ...spec, circuit: circuit.id, limits: { maxMs: 2000 } });
      const test = result.tests[0]!;
      setPassed(test.passed);
      report([test.message, ...test.details.filter((d) => d !== test.message)].join("\n"));
    } catch (error) {
      report(error instanceof Error ? error.message : "Could not read these vectors.");
    }
  }
  return createPortal(
    <dialog
      data-package-editor=""
      data-vector-runner=""
      aria-label="Test vectors"
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onCancel={close}
      onKeyDown={(e) => {
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canRun && text.trim()) {
          e.preventDefault();
          run();
        }
      }}
    >
      <header>
        <strong>Test vectors · {circuit.name}</strong>
        <button type="button" aria-label="Close test vectors" className="icon-btn" onClick={close}>
          ×
        </button>
      </header>
      <p>
        {canRun
          ? "Run on a separate copy. Enter one row per test. Use 0x for hex, 0d for decimal and X to ignore an output."
          : "Open a sheet with named output pins to run tests."}
      </p>
      <div data-vector-actions="">
        <button className="btn" type="button" onClick={capture} disabled={!canRun}>
          Capture live row
        </button>
        <button className="btn" type="button" onClick={download} disabled={!text.trim()}>
          Save .txt
        </button>
      </div>
      <textarea
        wrap="off"
        className="field"
        value={text}
        onChange={(e) => {
          edit(e.target.value);
          report("");
        }}
        aria-label="Logisim vectors"
        spellCheck={false}
        rows={9}
      />
      <details>
        <summary>Clocked tests and floating pins</summary>
        <p>
          Add &lt;set&gt; and &lt;seq&gt; to the header. Set numbers identify independent runs.
          Sequence steps start at 1. Drive CLK low then high to latch data. Use &lt;float&gt; for a
          released pin and &lt;DC&gt; to ignore an output.
        </p>
        <pre>{"D CLK Q <set> <seq>\n1 0 <DC> 1 1\n1 1 1 1 2"}</pre>
      </details>
      {result && (
        <pre role="status" data-passed={passed}>
          {result}
        </pre>
      )}
      <footer>
        <button type="button" className="btn" onClick={() => upload.current?.click()}>
          Open file…
        </button>
        <span data-vector-file="" title={fileName}>
          {fileName}
        </span>
        <input
          hidden
          ref={upload}
          type="file"
          aria-label="Load vector file"
          accept=".txt,.vec,.tsv,text/plain"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = "";
            if (file.size > 200000) {
              setPassed(false);
              report("Choose a file under 200 KB.");
              return;
            }
            try {
              edit(await file.text());
              setName(file.name);
              report("");
            } catch {
              setPassed(false);
              report("Could not read this file.");
            }
          }}
        />
        <button
          type="button"
          className="btn primary"
          title="Run tests (⌘ or Ctrl + Enter)"
          disabled={!canRun || !text.trim()}
          onClick={run}
        >
          Run tests
        </button>
      </footer>
    </dialog>,
    document.body,
  );
}
