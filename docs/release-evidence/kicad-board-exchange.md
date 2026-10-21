# Saved-board KiCad exchange

This milestone adds an editable native KiCad handoff to the physical board workspace. It does not establish full EDA parity, schematic exchange, import, or fabrication readiness. The [electronics progression](../product/seamless-electronics.md) defines the identity bridges needed to grow from digital behavior into electrical devices, packages, boards, and chip design.

On 2026-10-21 the reference gate gained Forge's explicit NAND package prototype. The [seven-fixture report](forge-refinement-native-reference.json) covers that addition; the results below retain the original six-fixture milestone. See the [Forge refinement evidence](forge-refinement-2026-10-21.md) for package mapping and its limits.

## Delivered behavior

Board → KiCad export → Download KiCad ZIP produces three files with one basename: `.kicad_pcb`, `.kicad_pro`, and `.kicad_dru`. Extract them together and open the project. The browser packages them locally; no external service receives the design.

The adapter transfers physical outline, ordered stackup thicknesses and material names, numbered pad geometry, top/bottom package transforms, named net ownership, segmented tracks, track locks, and through/blind/buried via spans. Project and custom-rule companions preserve the source clearance, copper-edge clearance, and minimum track width. Stable opaque UUIDs make repeat downloads reproducible. A source board property retains original identifiers, logical pin bindings, and measured body envelopes without inventing schematic or package-model associations.

Only the saved board is exported. Active placement and routing previews have a visible exclusion notice. Downloads create no document changes or history entries; read-only project access can still export. Success notes are collapsed, and failed-export details open automatically. Keyboard activation, focus restoration, failure, and retry are exercised.

Unsupported source fields, pad spans, copper-layer counts, conflicting net names, malformed Unicode, and dimensions beyond representable precision/range block file creation with diagnostics. Transformed copper extents and summed thickness are checked as well as individual source values. Existing physical check failures remain visible and exportable for further editing.

## Independent reference

Reference engine: official KiCad **10.0.6**, universal macOS release. The downloaded DMG's SHA-256 is `ef4dcd4278c46d3efcd28c8db273d5957d68efda028f6bf79b4811fc5302dc68`, matching the official Homebrew cask metadata. The notarized app was copied into an ignored local validation directory; it was not installed into Applications. Both the CLI and its bundled `pcbnew` Python API report 10.0.6.

The exporter uses KiCad 9 board syntax, version `20241229`. Actual compatibility evidence is against 10.0.6; KiCad 9 runtime compatibility is not independently verified. The [native file specification](https://dev-docs.kicad.org/en/file-formats/sexpr-pcb/) documents geometry and identities. The [CLI documentation](https://docs.kicad.org/10.0/en/cli/cli.html#pcb-drc) distinguishes successful checking with violations (exit 5) from command/parser errors.

The optional reference gate is reproducible with a supplied KiCad CLI and Python interpreter containing `pcbnew`:

```sh
bun run scripts/check-kicad-board-exchange.mts \
  --cli /path/to/kicad-cli \
  --python /path/to/python-with-pcbnew \
  --out .local/kicad-board-reference
```

No download, installation, DRC suppression, or security changes are performed by this script. Invoking it with only `--out` generates fixtures for inspection.

All six fixtures passed the complete CLI/native API gate: 25 device instances, 30 pads, 23 route segments, and 12 vias across the fixtures. Native world coordinates and geometry use a 0.000002 mm comparison tolerance; angles use 0.0000001°. The checker computes expected pad transforms independently from source coordinates and also verifies the editor's derived geometry. Native object APIs check pads, tracks, vias, nets, outline, package transforms, source metadata, and loaded project minima. KiCad 10's SWIG stackup descriptor is opaque, so material/thickness/order are checked in KiCad's own normalized `SaveBoard` output.

| Native fixture | Observed result |
| --- | --- |
| Crossing | 4 pads, 4 segments, 2 through vias; 0 reported violations and 0 unconnected items |
| Asymmetric bottom packages | 10 SMD pads across 0°, 90°, 180°, 270°, and 37.125°; positions, orientations, layer membership and escaped Unicode preserved; 0 reported violations/unconnected items |
| Four-layer spans | 8 segments, a through via, two blind spans and one buried span preserve layer membership, widths, drills and locks; deliberately incomplete copper retains drill/dangling findings and 10 unconnected items |
| Missing underpass | 1 unconnected item and 2 dangling vias detected |
| Same-layer short | 1 crossing error and 2 dangling vias detected |
| Independently tightened rule companion | Changing only `.kicad_dru` to a 0.6 mm width minimum produces 4 width violations; original source/project minimum remains 0.25 mm |

The isolated default KiCad settings list five ignored checks: missing courtyard, track endpoint centering on vias, tuning profiles, footprint filters, and footprint type mismatch. The gate records these; it does not disable them or interpret zero reported violations as manufacturing sign-off. Native footprint attributes remain unassigned, while each SMD/PTH pad type is explicitly verified.

The [retained native reference report](./kicad-native-reference.json) contains results, engine versions, ignored checks, and SHA-256 hashes of each exported fixture file. Paths are relative to the workspace. Raw reports remain at `.local/kicad-validation/reference-fixtures/report.json` and `native-geometry.json`; individual folders contain native DRC and normalized board readback. These are regenerated by the reference gate. Stale, malformed, incomplete, and mismatched native evidence cannot yield a full pass; using one engine produces a partial result.

## Browser and repository verification

- `pnpm build` and required `pnpm lint` pass. Gzip budgets remain within their limits: initial 167 KiB, core editor 245/300 KiB, CSS 44 KiB. No CSS or budget exceptions were added for exchange.
- Project-model tests: 69 pass, including 30 new export cases. ZIP tests: 3 pass, including an independent Python-generated golden archive, CRC verification, path checks, and size limits.
- Rendered workspace/inspector/exchange tests: 15 pass, including five exchange cases covering read-only access, click-time snapshots, failure, retry, and focus. The final notes disclosure opens errors and stays collapsed on success.
- Browser export workflow: 3/3 pass at 1440×900, 1024×768, and 800×1280 with touch. Python's standard ZIP reader independently validates actual downloads and their CRCs. Saved snapshots, exclusion of placement and route previews, applied edits, unchanged copper, circuit preservation, and undo are verified. Axe reports zero workspace violations; captured runtime errors are empty.
- The existing physical routing, placement, and intentional schematic crossing workflows pass all 9 cases across the same sizes. Those unchanged workflows were not repeated after the final export-only refinements.

Logs: `.local/kicad-build-final.log`, `.local/kicad-lint-final.log`, `.local/kicad-export-package-tests.log`, `.local/kicad-zip-final.log`, `.local/kicad-board-exchange-ui-rendered.log`, `.local/kicad-native-export-final.log`, and `.local/kicad-native.log` (the initial export-test timestamp assertion failure is superseded by the final export run).

![Saved-board export with an excluded placement preview](./images/kicad-board-export.png)

[Touch portrait view](./images/kicad-board-export-portrait.png). The reviewed in-app tab remains open on the orthographic crossing with physical layers exploded and compact export notes.

## Scope limits

Source boards currently lack solder mask/paste, courtyards, verified package library/model associations, electrical material properties, copper pours, and schematic provenance. Generic pad geometry is embedded without naming a nonexistent library. KiCad's unmodeled material defaults require verification before electrical/manufacturing analysis. Original logical bindings are metadata, not a generated KiCad schematic. These limitations remain available under Export notes.

Passing this reference establishes the supported geometry, connection, and rule handoff. A clean crossing example is not sign-off for arbitrary boards or proof of professional-scale performance. Analog/breadboard models, catalog-based realization, bidirectional exchange, and process-aware integrated-circuit design still need their own implementations and verification.
