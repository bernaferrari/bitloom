// A circuit word is always a bit pattern. Endianness only determines how
// we serialize that pattern to bytes, never its numerical value.
export function wordBytes(value: number, bits: number, little = false) {
  const n = Math.ceil(bits / 8);
  const word = value & (2 ** bits - 1);
  return Array.from({ length: n }, (_, i) => (word >>> (8 * (little ? i : n - i - 1))) & 255);
}

export function asciiBytes(bytes: number[]) {
  return bytes
    .map((b) =>
      b >= 32 && b < 127
        ? b === 92
          ? "\\\\"
          : String.fromCharCode(b)
        : "\\x" + b.toString(16).toUpperCase().padStart(2, "0"),
    )
    .join("");
}

export function decodeWord(v: number, u: number, bits: number, little = false, high=0,highU=0,z=0) {
  if(bits>32||z){
    bits=Math.min(64,bits);
    const word=BigInt.asUintN(bits,(BigInt(high)<<32n)|BigInt(v>>>0));
    const unknown=(BigInt(highU)<<32n)|BigInt(u>>>0);
    const binary=Array.from({length:bits},(_,i)=>{
      const bit=1n<<BigInt(bits-1-i);
      return BigInt(z)&bit?"Z":unknown&bit?"X":word&bit?"1":"0";
    }).join("");
    if(unknown||z)return {binary,known:false as const};
    const bytes=Array.from({length:Math.ceil(bits/8)},(_,i)=>Number((word>>BigInt(8*(little?i:Math.ceil(bits/8)-i-1)))&255n));
    const view=new DataView(new ArrayBuffer(8));
    view.setBigUint64(0,word);
    return {binary,known:true as const,unsigned:word.toString(),signed:BigInt.asIntN(bits,word).toString(),
      hex:"0x"+word.toString(16).toUpperCase().padStart(Math.ceil(bits/4),"0"),octal:"0o"+word.toString(8),float:bits===64?String(view.getFloat64(0)):null,ascii:asciiBytes(bytes),base64:btoa(String.fromCharCode(...bytes))};
  }
  bits = Math.max(1, Math.min(32, Math.trunc(bits) || 1));
  const mask = 2 ** bits - 1;
  const word = (v & mask) >>> 0;
  const unknown = u & mask;
  const binary = Array.from({ length: bits }, (_, i) => {
    const shift = bits - i - 1;
    return (unknown >>> shift) & 1 ? "X" : String((word >>> shift) & 1);
  }).join("");
  if (unknown) return { binary, known: false as const };
  const bytes = wordBytes(word, bits, little);
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, word);
  return {
    binary,
    known: true as const,
    unsigned: String(word),
    signed: String(word >= 2 ** (bits - 1) ? word - 2 ** bits : word),
    hex:
      "0x" +
      word
        .toString(16)
        .toUpperCase()
        .padStart(Math.ceil(bits / 4), "0"),
    octal: "0o" + word.toString(8),
    float:
      bits === 32 ? (Object.is(view.getFloat32(0), -0) ? "-0" : String(view.getFloat32(0))) : null,
    ascii: asciiBytes(bytes),
    base64: btoa(String.fromCharCode(...bytes)),
  };
}
