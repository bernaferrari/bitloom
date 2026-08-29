# Plan 005 editor shell baseline

Captured from the production build with Playwright on 2026-08-10. The source
screenshots are the `test-failed-1.png` artifacts under
`apps/web/test-results/viewport-accessibility-*`. The capture-only test change
was reverted after the artifacts were written.

## Evidence

| Before                                                                                                                                 | After target                                                                                               | Why                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Fixed 248 px and 300 px rails leave 892 px at 1440, 732 px at 1280, and only 476 px at 1024.                                           | Responsive rails with a full-bleed canvas and overlay drawers below the desktop breakpoint.                | The circuit, not panel chrome, is the primary work surface.            |
| At 800 x 1280 both rails and the floating toolbar overlap; the usable canvas is effectively absent and the rightmost 252 px are blank. | Canvas remains visible at every supported viewport; one dismissible drawer is shown at a time.             | Portrait tablet is currently unusable for placement or wiring.         |
| The desktop dot grid occupies only part of the nominal center column, leaving a large black region at its right edge.                  | Canvas and renderer bounds track the full center column after every rail change.                           | Misframing makes pan, zoom, and component coordinates feel unreliable. |
| Toolbar status, right-panel tabs, and bottom coach surfaces clip or cover one another as width decreases.                              | Stable toolbar tracks, overflow-safe labels, and reserved overlay zones.                                   | Controls must not obscure the document or each other.                  |
| Frequent 9-11 px labels, 27-34 px controls, and sub-16 px inputs.                                                                      | 12 px minimum normal copy, 40 px compact desktop controls, 44 px coarse-pointer targets, and 16 px inputs. | Current text and targets are difficult to scan and operate on touch.   |
| Near-black/slate surfaces with cyan carrying most state, plus low-contrast muted text.                                                 | Neutral OKLCH surfaces with distinct blue action, teal success, amber warning, and red danger roles.       | Semantic state should not depend on one hue or faint contrast.         |
| Empty-state instruction, coach, toolbar, and inspector compete for attention.                                                          | Quiet shell hierarchy: document first, commands second, contextual guidance last.                          | Repeated guidance increases density without helping expert workflows.  |

## Viewport findings

- **1440 x 900:** the board is visible, but its grid ends well before the right
  inspector. The centered toolbar and status content truncate, while the coach
  surface overlays the lower board.
- **1024 x 768:** fixed rails consume over half the width. Toolbar controls and
  right tabs crowd, and the empty-state copy dominates the narrow board.
- **1280 x 800:** the board receives 732 px nominally, but only about 522 px of
  grid is visible before an unstructured black region.
- **800 x 1280:** fixed panels and toolbar occupy the same space. The board has
  no meaningful visible interaction area and the coach overlaps the palette.

## Canvas sanity

The desktop captures contain a nonblank dot grid and board empty state, so the
renderer boots. The grid-to-center-column ratio is visibly wrong at 1440 and
1280, and the board is occluded at 800 portrait. Plan 005 adds an executable
pixel/bounds assertion so future captures verify that the canvas is nonblank and
fills its declared board surface instead of relying only on visual inspection.

The pre-redesign Axe viewport matrix passed 4/4 viewports. That establishes a
semantic baseline, but it does not cover the visual hierarchy, target-size, or
responsive-layout failures above.
