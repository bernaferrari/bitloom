export function Tile({
  bits,
  probe,
  active,
  peers,
}: {
  bits: (number | "X")[];
  probe?: number;
  active?: boolean[];
  peers?: boolean[];
}) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      {bits.map((v, i) => (
        <rect
          key={i}
          x={(i % 8) * 10 + 0.5}
          y={Math.floor(i / 8) * 10 + 0.5}
          width="9"
          height="9"
          rx="1.25"
          fill={v === "X" ? "var(--probe)" : v ? "currentColor" : "var(--unlit)"}
          stroke={peers?.[i] ? "#fff" : active?.[i] ? "var(--live)" : undefined}
          opacity={peers && !peers[i] ? 0.34 : 1}
          strokeWidth={active?.[i] ? 1.2 : undefined}
        />
      ))}
      {probe !== undefined && (
        <rect
          x={(probe % 8) * 10 + 0.8}
          y={Math.floor(probe / 8) * 10 + 0.8}
          width={8.4}
          height={8.4}
          rx="1.25"
          stroke="var(--probe)"
          strokeWidth="2.3"
          fill="none"
        />
      )}
    </svg>
  );
}
