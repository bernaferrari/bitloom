import { isPlayable } from "./pixelRun";
const tiles = ".@#*01";
export function packCartridge(board: readonly string[]) {
  if (!isPlayable(board)) return undefined;
  return Array.from(board.join(""), (c) => tiles.indexOf(c)).join("");
}
export function unpackCartridge(code?: string) {
  if (!code || !/^\d{45}$/.test(code) || /[^0-5]/.test(code)) return;
  const board = Array.from(code, (n) => tiles[Number(n)])
    .join("")
    .match(/.{9}/g);
  return board && isPlayable(board) ? board : undefined;
}
