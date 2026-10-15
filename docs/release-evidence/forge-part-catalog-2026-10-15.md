# Component discovery refinement — 2026-10-15

The parts palette now uses compact rows with a part preview, a full wrapping name, and a short description. Browsing retains familiar category sections, with saved chips first. A single native category selector defaults to All; a category-scoped empty search offers an explicit way to search every category without losing the query.

Sidebar and QuickAdd share token-based, accent-insensitive search and exact-match ranking. Typed sidebar searches display one ranked Results list, so OR remains ahead of incidental matches in other categories. Chip mnemonics and symbolic glyphs are searchable. Nonblank punctuation queries do not fall back to unrelated suggestions.

QuickAdd shows every typed-query match rather than silently stopping at twelve. Arrow keys reach every result, while Home/End retain native caret and text-selection behavior. Sidebar Enter starts placement and focuses the held part, allowing Escape to cancel immediately. Opening a chip remains separate from placing it, with a visible 44px action and a restrained 14px icon.

## Verification

- 18 focused catalog and keyboard tests passed in two files.
- Forge TypeScript check passed.
- Scoped Oxlint passed after the shared CSS registry was regenerated.
- Native Chromium journeys passed at 1440×900, 1024×768, and 800×1280 touch in 16.5 seconds.
- Each native journey placed a real OR gate, cancelled and restarted placement, navigated all 30 matches for “in,” checked native Shift+Home text selection, placed a Switch from QuickAdd while Memory remained selected in the sidebar, saved the actual circuit as a chip, and opened its definition through the separate action.
- Nine Axe scans passed with zero violations: initial catalog, open QuickAdd, and saved-chip catalog at each viewport, using WCAG 2 A/AA and 2.1 AA tags.
- No page runtime errors were recorded. All disposable native browser contexts were closed.

## Screenshots

- [Compact catalog, desktop](images/forge-part-catalog-1440x900.png)
- [Exact OR search, 1024px](images/forge-part-catalog-search-1024x768.png)
- [All QuickAdd matches remain reachable, touch](images/forge-part-quick-add-800x1280-touch.png)
- [Long chip name and separate edit action, touch](images/forge-part-catalog-chip-800x1280-touch.png)

Equivalent catalog, search, QuickAdd, and saved-chip images are retained for all three viewport sizes. At short desktop heights, the complete I/O category still extends below the initial fold; category filtering and sticky search remain available while scrolling.
