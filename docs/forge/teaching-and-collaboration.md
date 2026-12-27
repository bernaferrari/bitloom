# Teaching and collaborating with Forge

Forge runs locally without an account. Connected classroom and live room features require the servers below; they do not imply a hosted service is available.

## Build one computer across nine activities

Open **Learn** for the [guided computer lab](computer-path.md). Students reuse their own circuits and finish by running a program. To review the work on another machine, open **Teach → Review computer work** and select the student’s exported file. For connected courses, see [assessment, identity and replay](assessment.md).

## A half-adder activity without a server

Open **Teach → Share half-adder challenge → Preview as student** in the browser version. The preview contains two switches, two lights and four expected rows. There are no solution gates or wires. Copy the challenge link from **Teach** for the class. Opening the preview leaves Recents alone. **Start challenge** makes an editable copy.

1. Ask students to predict Sum and Carry for A = 1 and B = 1 before wiring.
2. Open **Goal table**. Click a row or focus its first cell and press Enter to set both switches. A crossed-out value is the observed value. The next value is the target. An X means the signal is unknown.
3. Ask students to build the circuit, check all four rows and explain why Carry and Sum differ when both inputs are high. For a transfer question, ask what a third input for carry-in would change.

For another combinational circuit, use **Share → Start empty for students**. A challenge link includes the goal and locked pins. An ordinary circuit link includes the implementation. Check the preview before distributing the link. Challenges allow eight input bits in total and up to 16 outputs of 1–32 bits each. The encoded link must also fit the link size limit. Use files for the standalone local HTML build. Challenge links do not collect submissions.

## Classroom

Run `pnpm --filter @signal-foundry/forge-server dev`. The default HTTP port is 8787. Set `FORGE_DATA_DIR` to a durable directory, and set `FORGE_CORS_ORIGINS` to your editor origin. For a production build use `pnpm --filter @signal-foundry/forge-server build`, then its `start` script. The build includes the same classroom grader used by the browser.

Build the editor with `VITE_FORGE_API` set to the server's HTTP base URL. For local testing, `localStorage["forge:api"]` overrides it; reload after changing the address.

Open **For teachers**. Make a reference circuit using named switches/numbers and lights/probes, create a class, then create an assignment from the board. The starter keeps the locked inputs and outputs; it removes the implementation. Each input and output can be 1–32 bits wide. Reference tests exhaust combinations up to eight total input bits. Larger inputs use a deterministic sample of up to 64 distinct rows. Include boundary cases in the reference checks and use the CLI grader for sequential tests.

Students open the assignment link, enter a display name, open the starter, build, return to the assignment and submit the current board. The server recomputes the grade; it does not trust the browser's score. Teachers can open submission copies and download CSV. A deployment explicitly configured without a grader marks submissions unverified.

Students can return to the assignment and use **Open latest submission** on the same browser. Teachers can withhold scores and use **Release scores** later. Select **Keep tests on the server** to withhold the vectors and per-test verdicts from students. Public assignments still allow local checks. Use **Download replay** on a verified result to review it offline. Once a submission exists, create a new assignment to change the tests, locked parts or starter. The server still accepts title, instructions, due date and score visibility changes. This rule applies to future edits in the single-process file-backed server. Review earlier results if a rubric was changed after students submitted.

In independent deployments, teacher keys are bearer credentials stored in that browser. Back up the key privately using **Teacher key backup**. To move to a fresh browser connected to the same server, paste the backup key and choose **Restore classes**. Student identity is tied to browser storage; use display-name aliases where appropriate. Submitted names and circuits are stored on the configured server. Clearing browser storage does not delete records on the server.

See [Classroom assessment](assessment.md) for custom vectors, reproducible results, key replacement, scheduled deletion and the optional school identity gateway.

## Headless grading and Gradescope

Run `pnpm --filter @signal-foundry/forge-grader grade --submission board.forge.json --tests tests.json`. Forge files, share links saved in a text file, and supported Logisim `.circ` files use the same simulator. Incomplete imports fail grading with an explanation. Tests can use Forge JSON specifications or Logisim vector text. The grader does not fetch submission URLs or execute student code.

See `apps/forge-grader/gradescope/README.md` for test format, packaging, result visibility, and the autograder template. Validate both a correct and incorrect submission before using it for assessment.

## Live rooms

Run the separate collaboration server with distinct random `COLLAB_SECRET` and `COLLAB_IDENTITY_SECRET` values of at least 32 characters, `COLLAB_ALLOW_GUEST_IDENTITY=true`, an explicit `COLLAB_ALLOWED_ORIGINS` list, and a durable `COLLAB_DATA_DIR`. Its default port is 1234. Use `pnpm --filter @signal-foundry/collab-server dev` during development; its build/start scripts serve production bundles.

In the editor, open **Live room**, supply the server HTTP and WebSocket addresses, and start a room. The owner creates viewer or editor invite links. People join with a display name. Viewers can navigate and follow; document edits require editor permission. Changes merge per document field, and Undo affects the local person's tracked edits. Comments are attached to real part identifiers. Cursors and follow-camera currently target the schematic view.

Room links are bearer credentials. Treat edit links as edit access, and use view links for demonstrations. Invite expiry and server-side membership checks apply independently of the client UI. Use HTTPS/WSS outside local development. Redis-specific tests require a Redis test service; the file-backed single-server path is tested without Redis.

## Logisim interchange

Use **Open file** for `.circ` or `.forge.json`, review the import report, then open the converted board. The report distinguishes supported mappings from components or appearances that could not be interpreted safely. Forge uses its own geometry and routing. It is not a lossless XML editor. **More → Export Logisim .circ** refuses unsupported output rather than dropping components.

Inspect input/output widths and test the imported behavior before distributing coursework. The importer resolves source connectivity before changing geometry, including same-circuit tunnel labels; wire crossings without an endpoint remain independent.
