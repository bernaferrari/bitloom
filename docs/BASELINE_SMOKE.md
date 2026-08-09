# Baseline smoke test

Run this after dependency changes or baseline repairs.

## Automated gates

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm --filter @signal-foundry/web build
git diff --check
```

## Browser smoke

1. Start the app with `pnpm dev -- --host 127.0.0.1` and open the printed URL.
2. On Home, open a blank canvas and confirm Circuit Studio renders without an error boundary.
3. Select a gate in Parts, place it on the canvas, and connect compatible pins with the wire tool.
4. Run the simulator and confirm the status reports a settled result and pin values update.
5. Move or place a part, use Undo, and confirm the previous board state returns.
6. Save the project, reload the page, reopen it, and confirm the saved parts and wires remain.
7. Open Share/Export and verify JSON and HDL export actions produce non-empty output.

The smoke passes only when the browser console has no uncaught exceptions and every step above completes without losing the project.

## Dependency migration notes

- TypeScript 7.0 uses the workspace's exact optional-property contracts; production typechecks exclude test-only source contracts.
- Vite 8 builds the web app, while Electron Vite 5 uses its newest compatible Vite 7 peer.
- Vitest 4 runs web contracts in the Node environment with four workers and a 10-second per-test timeout.
- Electron 43 uses the shared async file-dialog helpers and avoids `Promise.withResolvers` in the desktop target.
