# Test Inventory

The web test suite is split by the kind of contract it protects:

| Class               | Runner               | Purpose                                                                           |
| ------------------- | -------------------- | --------------------------------------------------------------------------------- |
| Domain unit         | Vitest, Node         | Pure circuit, simulation, import/export, curriculum, and persistence behavior     |
| Rendered UI         | Vitest, jsdom        | Solid component behavior and accessibility without implementation-text assertions |
| Browser workflow    | Playwright, Chromium | User-visible editor workflows, screenshots, reduced motion, and axe checks        |
| Static package/docs | Vitest, Node         | Package manifests, generated artifacts, and documentation contracts only          |

UI implementation files are not a supported assertion surface. `pnpm lint` rejects tests that use
`readFile` or `readFileSync` to inspect `.tsx`, `.jsx`, `.css`, or `.html` files.

## Source-contract migration

Before the migration, 839 of 1,657 web test files read UI implementation text. The AST migration used
these rules:

1. A declaration was classified as UI-source-dependent when it contained a UI file extension or read
   a value derived from such a path.
2. Source dependency propagated through local variables and helper functions.
3. Only dependent statements were removed from a mixed test callback. Runtime imports, simulator
   assertions, curriculum checks, translation checks, and persistence assertions remained.
4. A test case was removed only when every statement depended on UI source text.
5. A file was deleted only when no `it` or `test` case remained.
6. Static package and documentation contracts remain Node tests; UI composition is covered by rendered
   tests and Playwright workflows instead of regex or keyword checks.

## Evidence snapshot

The 2026-09-03 product-vision verification run recorded 3,280 unit tests across 1,783 files,
176 rendered tests across 69 files, and six critical Play/Classroom/handoff browser workflows.
The 9-case home visual suite also passed at its three active viewports (with three intentionally
skipped project entries). Lint, typecheck, file/import/bundle budgets, and the production build
were green.

The UI source-reader baseline remains zero: UI behavior is covered through rendered tests and
Playwright workflows, while static tests are limited to package/documentation contracts.
