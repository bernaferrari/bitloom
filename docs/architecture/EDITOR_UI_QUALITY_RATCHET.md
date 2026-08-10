# Editor UI quality ratchet

The August 2026 audit found 537 `text-[8px]` through `text-[11px]` declarations in visible
application surfaces. The highest concentrations were LabCoachDock (132), MissionPanel (62),
CurriculumSpine (33), StudioSettingsPanel (27), and AssessmentPanel (26). It also found 15 negative
letter-spacing declarations and one `transition-all`.

The migration raises visible application copy to at least 12px, removes negative tracking, replaces
the unconstrained transition, and establishes coarse-pointer targets and 16px form controls. The
`check-editor-ui-quality.mjs` lint gate parses production TS/TSX strings and CSS so new violations fail
CI. Canvas labels are intentionally outside this normal-copy rule and require separate zoom-aware
legibility tests.

Viewport E2E checks cover 1440x900, 1024x768, 800x1280, and 1280x800. Coarse-pointer checks verify
44px controls and 16px input text without changing compact desktop geometry.
