# Teaching and collaborating with Forge

Forge runs locally without an account. Connected classroom and live room features require the servers below; they do not imply a hosted service is available.

## Classroom

Run `pnpm --filter @signal-foundry/forge-server dev`. The default HTTP port is 8787. Set `FORGE_DATA_DIR` to a durable directory, and set `FORGE_CORS_ORIGINS` to your editor origin. For a production build use `pnpm --filter @signal-foundry/forge-server build`, then its `start` script. The build includes the same classroom grader used by the browser.

Build the editor with `VITE_FORGE_API` set to the server's HTTP base URL. For local testing, `localStorage["forge:api"]` overrides it; reload after changing the address.

Open **For teachers**. Make a reference circuit using named switches/numbers and lights/probes, create a class, then create an assignment from the board. The starter keeps the locked inputs and outputs; it removes the implementation. Reference tests exhaust combinations up to eight total input bits, then use deterministic samples. Use the CLI grader for sequential tests.

Students open the assignment link, enter a display name, open the starter, build, return to the assignment and submit the current board. The server recomputes the grade; it does not trust the browser's score. Teachers can open submission copies and download CSV. A deployment explicitly configured without a grader marks submissions unverified.

Teacher keys are bearer credentials stored in that browser. Back up the key privately. Student identity is tied to browser storage; use display-name aliases where appropriate. Submitted names and circuits are stored on the configured server. Clearing browser storage does not delete records on the server.

## Headless grading and Gradescope

Run `pnpm --filter @signal-foundry/forge-grader grade --submission board.forge.json --tests tests.json`. Forge files, share links saved in a text file, and supported Logisim `.circ` files use the same simulator. Incomplete imports fail grading with an explanation. Tests can use Forge JSON specifications or Logisim vector text. The grader does not fetch submission URLs or execute student code.

See `apps/forge-grader/gradescope/README.md` for test format, packaging, result visibility, and the autograder template. Validate both a correct and incorrect submission before using it for assessment.

## Live rooms

Run the separate collaboration server with distinct random `COLLAB_SECRET` and `COLLAB_IDENTITY_SECRET` values of at least 32 characters, `COLLAB_ALLOW_GUEST_IDENTITY=true`, an explicit `COLLAB_ALLOWED_ORIGINS` list, and a durable `COLLAB_DATA_DIR`. Its default port is 1234. Use `pnpm --filter @signal-foundry/collab-server dev` during development; its build/start scripts serve production bundles.

In the editor, open **Live room**, supply the server HTTP and WebSocket addresses, and start a room. The owner creates viewer or editor invite links. People join with a display name. Viewers can navigate and follow; document edits require editor permission. Changes merge per document field, and Undo affects the local person's tracked edits. Comments are attached to real part identifiers. Cursors and follow-camera currently target the schematic view.

Room links are bearer credentials. Treat edit links as edit access, and use view links for demonstrations. Invite expiry and server-side membership checks apply independently of the client UI. Use HTTPS/WSS outside local development. Redis-specific tests require a Redis test service; the file-backed single-server path is tested without Redis.

## Logisim interchange

Use **Open file** for `.circ` or `.forge.json`, review the import report, then open the converted board. The report distinguishes supported mappings from components or appearances that could not be interpreted safely. Forge uses its own geometry and routing. It is not a lossless XML editor. **Project → Export Logisim .circ** refuses unsupported output rather than dropping components.

Inspect input/output widths and test the imported behavior before distributing coursework. The importer resolves source connectivity before changing geometry, including same-circuit tunnel labels; wire crossings without an endpoint remain independent.
