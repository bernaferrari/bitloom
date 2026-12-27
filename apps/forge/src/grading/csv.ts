// A quoted CSV string can still be interpreted as a spreadsheet formula.
export function csvCell(value: string | number | undefined) {
  if (typeof value === "number") return String(value);
  const raw = value ?? "";
  const safe = /^[\s\p{Cc}\p{Cf}]*[=+@\-＝＋－＠]|^[\t\n\r]/u.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}
