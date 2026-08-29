# Component catalog (P0 extract)

Authoritative long-term catalog targets 416 object types across Logisim families
and TTL. This file tracks the **P0** set for early milestones. Full expansion
follows `IMPLEMENTATION_MANIFEST.yaml` and independent datasheet fixtures.

## P0 components

| ID         | Family     | Milestone | Stateful | Notes               |
| ---------- | ---------- | --------- | -------- | ------------------- |
| C-WIRE     | wiring     | M1        | no       | Orthogonal segments |
| C-PIN      | wiring     | M1        | no       | Tunnel/pin endpoint |
| C-AND      | gates      | M1        | no       | 2+ inputs           |
| C-OR       | gates      | M1        | no       | 2+ inputs           |
| C-NOT      | gates      | M1        | no       | Inverter            |
| C-INPUT    | io         | M1        | yes      | Interactive pin     |
| C-OUTPUT   | io         | M1        | no       | Probe output        |
| C-LED      | io         | M2        | no       | Visual indicator    |
| C-CLOCK    | io         | M2        | yes      | Timed ticks         |
| C-REGISTER | sequential | M2        | yes      | Edge-triggered      |

## Test profile requirements (when implemented)

- Truth / state vectors
- Symbol snapshot
- Accessible name/description
- Logisim mapping fixture when claimed
- HDL equivalence when `hdl: true`

## TTL / standardized parts

Independent pinout and truth-table fixtures only. Do not paste copyrighted
datasheet prose or Logisim-evolution source.
