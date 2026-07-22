export type Logic = "0" | "1" | "X" | "Z";

export function and2(a: Logic, b: Logic): Logic {
  if (a === "0" || b === "0") return "0";
  if (a === "1" && b === "1") return "1";
  return "X";
}

export function or2(a: Logic, b: Logic): Logic {
  if (a === "1" || b === "1") return "1";
  if (a === "0" && b === "0") return "0";
  return "X";
}

export function not1(a: Logic): Logic {
  if (a === "0") return "1";
  if (a === "1") return "0";
  return "X";
}

export function xor2(a: Logic, b: Logic): Logic {
  if ((a === "0" && b === "0") || (a === "1" && b === "1")) return "0";
  if ((a === "0" && b === "1") || (a === "1" && b === "0")) return "1";
  return "X";
}

export function xnor2(a: Logic, b: Logic): Logic {
  return not1(xor2(a, b));
}

export function resolveDrivers(drivers: readonly Logic[]): Logic {
  if (drivers.length === 0) return "Z";
  let saw0 = false;
  let saw1 = false;
  let sawX = false;
  let sawDriven = false;
  for (const d of drivers) {
    if (d === "Z") continue;
    sawDriven = true;
    if (d === "0") saw0 = true;
    else if (d === "1") saw1 = true;
    else sawX = true;
  }
  if (!sawDriven) return "Z";
  // Strong contention
  if (saw0 && saw1) return "X";
  // Strong value wins over weak X (probes / un-evaluated drivers)
  if (saw1) return "1";
  if (saw0) return "0";
  if (sawX) return "X";
  return "Z";
}
