import { SpecError, type GradeSpec, type PinDecl, type Row } from "./types";
import { ValueError, parseValue } from "./values";

/*
 * Logisim-evolution's test vector format (Simulate → Test Vector):
 *
 *   # a full adder
 *   A B Cin  S Cout
 *   0 0 0    0 0
 *   1 1 1    1 1
 *   x 0 0    x 0      ← x: don't care
 *
 * The first line that isn't a comment names the pins, each with an optional width (`Sum[4]`; default
 * 1). Every later line is one row. Values are binary unless prefixed (0x hex, 0o octal, 0d decimal).
 * Which pins are inputs comes from the circuit, as in Logisim. Rows run in order on one machine
 * without a reset in between, so toggling a clock input (CLK 0, then 1) steps sequential circuits.
 */

export interface VectorTable {
  pins: PinDecl[];
  rows: Row[];
}

const HEADER = /^([^\s[\]#]+)(?:\[(\d+)\])?$/;

export function parseLogisimVectors(text: string, firstLine = 1): VectorTable {
  let pins: PinDecl[] | null = null;
  const rows: Row[] = [];
  const columns=new Map<number,string>();
  const lines = text.split(/\r?\n/);
  lines.forEach((raw, index) => {
    const line = firstLine + index;
    const content = raw.replace(/#.*$/, "").trim();
    if (!content) return;
    const tokens = content.split(/\s+/);
    if (!pins) {
      const seen = new Set<string>();
      pins = tokens.filter((token,i)=>{
        const column=token.toLowerCase();
        if(column!=="<set>"&&column!=="<seq>")return true;
        if([...columns.values()].includes(column))throw new SpecError("Duplicate "+column,line);
        columns.set(i,column);
        return false;
      }).map((token) => {
        const m = HEADER.exec(token);
        if (!m) throw new SpecError(`"${token}" is not a pin name (write Name or Name[width])`, line);
        const name = m[1]!;
        if (name.startsWith("<")) throw new SpecError(`special column "${name}" is not supported; use a Forge JSON spec for sequential tests`, line);
        if (seen.has(name)) throw new SpecError(`pin "${name}" appears twice in the header`, line);
        seen.add(name);
        const width = m[2] === undefined ? 1 : Number(m[2]);
        if (width < 1 || width > 64) throw new SpecError(`pin "${name}" has width ${width}; widths are 1 to 64`, line);
        return { name, width };
      });
      if(!pins.length)throw new SpecError("The header needs at least one pin",line);
      return;
    }
    const header: PinDecl[] = pins;
    const meta:Partial<Row>={};
    if(columns.size){
      meta.sequence=0;meta.setId=0;
      for(const [index,column] of columns){
        const raw=tokens[index]??"";
        if(!/^\d+$/.test(raw)||!Number.isSafeInteger(Number(raw)))throw new SpecError("Expected a nonnegative integer in "+column,line);
        if(column==="<seq>")meta.sequence=Number(raw);else meta.setId=Number(raw);
      }
    }
    if (tokens.length !== header.length+columns.size) {
      throw new SpecError(`row has ${tokens.length} value${tokens.length === 1 ? "" : "s"}, but the header names ${header.length} pins`, line);
    }
    const values: Row["values"] = {};
    tokens.filter((_,i)=>!columns.has(i)).forEach((token, i) => {
      const pin = header[i]!;
      try {
        if (!/^<(float|dc)>$/i.test(token))parseValue(token, pin.width ?? 1);
      } catch (error) {
        if (error instanceof ValueError) throw new SpecError(`${pin.name}: ${error.message}`, line);
        throw error;
      }
      values[pin.name] = /^<dc>$/i.test(token) ? "x" : token;
    });
    rows.push({ values, line,...meta });
  });
  if (!pins) throw new SpecError("the test vector file has no header line");
  if (!rows.length) throw new SpecError("the test vector file has a header but no rows");
  if(columns.size)rows.sort((a,b)=>a.setId!-b.setId!||a.sequence!-b.sequence!);
  return { pins, rows };
}

/** A Logisim test vector file as a one-test spec. */
export function specFromLogisimVectors(text: string, opts: { name?: string; points?: number } = {}): GradeSpec {
  const table = parseLogisimVectors(text);
  return {
    tests: [{ name: opts.name ?? "Test vectors", points: opts.points ?? table.rows.length, partial: true, pins: table.pins, rows: table.rows }],
  };
}
