/** Small conventional gate symbols complement the written operation; connector geometry stays in world space. */
export function drawLogicGlyph(
  ctx: CanvasRenderingContext2D,
  typeId: string,
  x: number,
  y: number,
  size: number,
): void {
  const inverted = ["C-NOT", "C-NAND", "C-NOR", "C-XNOR"].includes(typeId);
  const and = typeId === "C-AND" || typeId === "C-NAND";
  const not = typeId === "C-NOT";
  const xor = typeId === "C-XOR" || typeId === "C-XNOR";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (not) {
    ctx.moveTo(1, 1);
    ctx.lineTo(14, 7);
    ctx.lineTo(1, 13);
    ctx.closePath();
  } else if (and) {
    ctx.moveTo(2, 1);
    ctx.lineTo(8, 1);
    ctx.bezierCurveTo(18, 1, 18, 13, 8, 13);
    ctx.lineTo(2, 13);
    ctx.closePath();
  } else {
    ctx.moveTo(2, 1);
    ctx.quadraticCurveTo(10, 0, 16, 7);
    ctx.quadraticCurveTo(10, 14, 2, 13);
    ctx.quadraticCurveTo(8, 7, 2, 1);
    ctx.closePath();
  }
  ctx.stroke();
  if (xor) {
    ctx.beginPath();
    ctx.moveTo(-1, 1);
    ctx.quadraticCurveTo(5, 7, -1, 13);
    ctx.stroke();
  }
  if (inverted) {
    ctx.beginPath();
    ctx.arc(18, 7, 1.8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
