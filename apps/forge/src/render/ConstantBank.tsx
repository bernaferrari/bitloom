import { bankColors, constantBankLayout } from "./constantBankLayout";

// Bits read in the same order as the binary word in the inspector.
export function ConstantBank({
  width,
  height,
  bits,
  value,
  field,
  selected,
}: {
  width: number;
  height: number;
  bits: number;
  value: number;
  field: unknown;
  selected?: boolean;
}) {
  const { title, digits, switches, pitch } = constantBankLayout(width, bits, value, field);
  return (
    <g data-constant-bank="" data-const-value={value}>
      <rect
        width={width}
        height={height}
        rx={5}
        fill="var(--part-bg)"
        stroke={selected ? "var(--accent)" : "var(--part-stroke)"}
        strokeWidth={selected ? 1.8 : 1.1}
      />
      <g fontFamily="var(--font)" fontWeight={650} dominantBaseline="central">
        <text x={7} y={12} fontSize={12} fill="var(--text-2)">
          {title}
        </text>
        <text
          x={width - 7}
          y={12}
          textAnchor="end"
          fontSize={15}
          fontFamily="var(--mono)"
          fill="var(--text)"
        >
          {digits}
        </text>
      </g>
      <rect x={4} y={23} width={width - 8} height={height - 27} rx={2.8} fill={`var(--bank-base, ${bankColors.base})`} />
      <rect x={4} y={22} width={width - 8} height={height - 28} rx={2.8} fill={`var(--bank-face, ${bankColors.face})`} />
      {switches.map(({ bit, on, x, y, w }) => {
        return (
          <g key={bit} transform={`translate(${x} ${y})`} data-bank-bit={bit} data-bit-value={on}>
            <rect
              x={-w / 2}
              width={w}
              height={24}
              rx={2}
              fill={`var(--bank-recess, ${bankColors.recess})`}
              stroke={`var(--bank-rim, ${bankColors.rim})`}
              strokeWidth={0.65}
            />
            <text
              x={0}
              y={on ? 18 : 6}
              fill={bankColors.rocker}
              fontFamily="var(--mono)"
              fontWeight={600}
              fontSize={8}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {on}
            </text>
            <g transform={`translate(0 ${on ? 1 : 12})`}>
              <rect x={-w / 2 + 0.8} width={w - 1.6} height={11} rx={1.3} fill={bankColors.shadow} />
              <rect x={-w / 2 + 0.8} width={w - 1.6} height={9} rx={1.3} fill={bankColors.rocker} />
              <path d={`M${-w / 2 + 2} 4.5h${w - 4}`} stroke={bankColors.groove} strokeWidth={1.3} />
            </g>
            <rect x={-pitch / 2} y={-3} width={pitch} height={30} fill="transparent" />
          </g>
        );
      })}
    </g>
  );
}
