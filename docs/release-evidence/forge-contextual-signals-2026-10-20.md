# Contextual signal detail

Dense circuits now start with a readable overview. Signals remain real simulator observations; detail changes only their presentation.

| Before | After | Why |
| --- | --- | --- |
| Signals were a binary on/off choice. A nine-component GPU displayed dozens of port labels because density was measured only by a 32-component threshold. | Contextual is the default. Circuits with at most 8 components and 24 ports retain their full teaching explanation; denser designs reveal exact nearby values when a component or wire is selected. | Port density matters as much as component count. Learners can follow a small circuit, while larger machines retain a readable structure. |
| Reducing static labels risked also dropping the transport tracks that carry observed changes. | Label eligibility and transport remain separate. Quiet overview keeps wire colours, clock activity and bounded captured signal transport. | An overview should remain a live machine. |
| There was no explicit full observation choice once a large design required focus. | Signals offers Contextual, All available values and Hidden. All prioritizes the selected neighbourhood and visible parts before the existing annotation budgets. | Engineers can inspect more without losing the selected result behind offscreen ports. |
| Selection of a floor note could remove a small circuit's 3D teaching detail. | Non-component selections use the same no-selection policy in every view. | Moving notes should not change the circuit's explanation. |

The first-pixel lesson and half adder retain their complete explanation. Selecting a switch continues to explain its directly connected gates. Selecting a wire includes its endpoints. Unknown and partially unknown bits remain explicit; no second simulation is introduced.

In 3D, the existing 18px minimum glyph tile remains in force. The fitted GPU overview keeps engine, wire and clock activity; legible moving signal words appear after zooming in. Quiet observation limits simultaneous words to 12. Reduced motion continues to suppress movement without changing live static values.

The disclosure supports native radio-key navigation, Escape with focus returned, outside click and touch. It stays inside a 320px viewport above compact panels. Opening it in Workshop closes Factory/View/Menu first, and its trigger tooltip disappears while open. Existing explicit off preferences migrate to Hidden; enabled/detail settings remain separate from documents and edit history.

## Evidence

Native desktop 1440×900 and touch 800×1280 proofs passed from frozen product source:

- Identical paused GPU runtime, document, edit history and camera through Contextual/All in schematic, 2.5D and 3D.
- Exact selected shader output, derived from the actual engine.
- Continued ticking and captured signal movement at readable zoom.
- Legacy explicit off preference remains Hidden.
- 320px disclosure placement and hit testing above compact panels.
- Compact Workshop Factory→Signals coordination.
- A far-end gate in a paused 100-gate circuit keeps its actual X after selection is cleared in All mode; offscreen document entries do not consume its annotation budget.

Representative comparisons share the same paused state and camera within each view:

- [3D Contextual overview](images/forge-signal-detail-3d-contextual-1440x900.png)
- [3D All available values](images/forge-signal-detail-3d-all-1440x900.png)
- [3D selected shader](images/forge-signal-detail-3d-selected-1440x900.png)
- [2D Contextual overview](images/forge-signal-detail-2d-contextual-1440x900.png)
- [2D All available values](images/forge-signal-detail-2d-all-1440x900.png)
- [320px disclosure above compact panels](images/forge-signal-detail-320-overlay-1440x900.png)
- [Workshop disclosure](images/forge-signal-detail-workshop-popover-1440x900.png)
- [Far-end observation](images/forge-signal-detail-far-end-all-1440x900.png)
- [Touch 3D Contextual overview](images/forge-signal-detail-3d-contextual-800x1280-touch.png)
- [Touch 3D All available values](images/forge-signal-detail-3d-all-800x1280-touch.png)
- [Touch selected shader](images/forge-signal-detail-3d-selected-800x1280-touch.png)
- [Touch far-end observation](images/forge-signal-detail-far-end-all-800x1280-touch.png)

Regression coverage includes density/port budgets, actual first-pixel/half-adder projects, unknown bits in quiet 2D transport, selection priority, paused view eligibility, small note-only selections, preference migration, disclosure focus and Workshop coordination. Existing label/character/collision budgets remain enforced; All describes available values rather than promising unbounded overlapping annotations. Exact Inspector and Circuit navigator observations remain available.

The eight focused signal suites pass 99 tests, Forge typecheck passes, and repository `pnpm lint` passes. The existing physical-sleeve callout proof is also rerun against the new disclosure and Contextual selection policy. One final frame guard keeps All's paused camera invalidation out of Board preview, where logical annotations are intentionally absent.
