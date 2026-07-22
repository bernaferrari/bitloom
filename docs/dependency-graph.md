# Epic dependency graph

```mermaid
flowchart TD
  subgraph M0["M0 Foundation"]
    E-001["E-001: Repository bootstrap and tooling"]
    E-002["E-002: Authoritative docs and manifest validation"]
    E-003["E-003: Core identity and schema types"]
    E-004["E-004: Deterministic project model codec"]
    E-005["E-005: Web application smoke shell"]
    E-006["E-006: Electron desktop smoke shell"]
  end
  subgraph M1["M1 Editor Core"]
    E-010["E-010: Yjs project document"]
    E-011["E-011: Canvas renderer scene graph"]
    E-012["E-012: Place wire select tools"]
    E-013["E-013: P0 component palette"]
  end
  subgraph M2["M2 Simulator"]
    E-020["E-020: Rust four-state simulator core"]
    E-021["E-021: WASM bindings and worker"]
    E-022["E-022: Live probe and run controls"]
  end
  subgraph M3["M3 Collaboration"]
    E-030["E-030: Multiplayer awareness and sync"]
    E-031["E-031: Offline IndexedDB persistence"]
  end
  subgraph M4["M4 History and Git"]
    E-040["E-040: Per-user undo and versions"]
    E-041["E-041: Deterministic Git export"]
  end
  subgraph M5["M5 Components P0"]
    E-050["E-050: Core gates wiring IO library"]
  end
  subgraph M6["M6 HDL and Generators"]
    E-060["E-060: Starlark generators and VHDL structural"]
  end
  subgraph M7["M7 AI Agents"]
    E-070["E-070: AgentRuntime and proposal workflow"]
  end
  subgraph M8["M8 Logisim Compatibility"]
    E-080["E-080: Logisim import export program"]
  end
  subgraph M9["M9 Polish and Parity"]
    E-090["E-090: Accessibility performance parity gates"]
  end
  E-003 --> E-004
  E-004 --> E-005
  E-005 --> E-006
  E-004 --> E-010
  E-005 --> E-011
  E-010 --> E-012
  E-011 --> E-012
  E-012 --> E-013
  E-003 --> E-020
  E-020 --> E-021
  E-021 --> E-022
  E-012 --> E-022
  E-010 --> E-030
  E-010 --> E-031
  E-010 --> E-040
  E-004 --> E-041
  E-022 --> E-050
  E-020 --> E-060
  E-030 --> E-070
  E-040 --> E-070
  E-050 --> E-080
  E-070 --> E-090
  E-080 --> E-090
  E-006 -.-> E-010
  E-013 -.-> E-020
  E-013 -.-> E-030
  E-013 -.-> E-040
  E-022 -.-> E-050
  E-022 -.-> E-060
  E-031 -.-> E-070
  E-041 -.-> E-070
  E-050 -.-> E-080
  E-070 -.-> E-090
  E-080 -.-> E-090
```
