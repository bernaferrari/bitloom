> **Also in-app:** Home + Studio **Settings → Support** (collapsed by default — expand **Show answers**). The same practical answers are available there.
>
> Deep link in the web/desktop app: open Home with `#support` to expand the in-app FAQ.

# Signal Foundry — Support FAQ (Steam)

## How do Play, Studio, and Classroom fit together?

They use the same project and the same simulator truth:

- **Play** is the open-ended factory. Build a board, run a workload, raise optional Demand, and scale a working slice with Make Chip when you want to.
- **Studio** is the design and debugging workbench. Predict before Test, inspect signals, open chip guts, and organize your projects.
- **Classroom** is the guided route. Work through an assignment, use feedback to improve the same project, and submit when the circuit is ready.

## Progress disappeared

Progress is **local-first** (this device and browser profile). There is no cloud save yet.

1. **Home → Backup & recovery → Download local backup…** (or use Studio settings).
2. Move the JSON backup to the new machine.
3. Open Settings → **Restore local backup…**.
4. On desktop, do not delete the app's `userData` directory between sessions.

Project files and local progress remain on the device until you export or remove them. Export a backup before changing machines or browsers.

## Board empty or stuck

1. Check that simulation is running and wires are connected; a dark Living Device usually means the simulator is off or a connection is missing.
2. Press Esc → pause → Resume.
3. On a seeded Classroom mission, choose **Restore seed** or open the mission coach.
4. If the active board still cannot recover, use **Softlock recovery** from Home or Studio Settings. Export a backup first; the recovery dialog explains its scope and keeps saved project files.

## A structure test will not pass

Make one prediction, run the test, and inspect the first mismatched row. Use **Why** to trace the signal, fix the circuit, and test again. In Classroom, use the feedback to rebuild the named weak area before submitting the assignment again.

## Factory tools and reusable chips

Living Device shows the board's real lamps, signals, and outputs. Demand is optional pressure, not a timer. Select a tested region, choose **Make Chip**, and place instances where you need them. Open chip guts any time to inspect or edit the source; Test remains the source of truth.

## Steam Deck controls

- Enable **Deck comfort** or **Deck layout** in Settings for larger targets.
- Map Test, Undo, and Pause in Steam Input; the pause overlay shows the current controller map.
- Reduce UI scale if controls feel crowded, and enable **Reduce motion** for comfort.

## Crash reports and recovery

Electron writes desktop crash reports to:

`{userData}/crashes/crashes.jsonl`

- macOS typical: `~/Library/Application Support/Signal Foundry/crashes/crashes.jsonl`
- Windows typical: `%APPDATA%/Signal Foundry/crashes/crashes.jsonl`

Attach the last ~50 lines when filing a bug, after removing personal data. Web builds keep a small local ring buffer in `localStorage` under `circuit-studio.crashes.v1`.

## Achievements

Achievements are recorded locally from your work. Steam synchronization requires a live AppID and partner depot; the current development mapping uses `appid: 0` until those are available. Achievements do not restrict projects or practice.

## Is this affiliated with MIT?

No. Signal Foundry is an independent project that uses public digital-design ideas. It is not MIT software, coursework, problem sets, or an endorsement.

## How do I switch to Portuguese?

Open Settings → Language → **Português (Brasil)**. Your projects and local progress stay unchanged.

## Performance feels slow

Turn on **Perf mode**, hide unused floors, and clear very large comment stacks. If the app restarts, save a crash report before reopening the project; offline queues remain local until the connection returns.

## Can I share projects or use cloud sync?

PNG, SVG, and Git exports leave this device. There is **no silent Steam Cloud** until cloud support is wired. Prefer **Download local backup** before switching PCs, and share the exported project or backup intentionally.

## Can I use AI assistance?

Yes, when the current experience allows it. AI proposes isolated changes; review them, then Predict and Test before accepting anything. Rejecting a proposal leaves the project unchanged.

## Can I import a Logisim circuit?

Yes. Use Share → **Import Logisim** with a `.circ` or `.xml` file. The secure parser reports each object as Exact, Equivalent, Approximated, Opaque, or Unsupported. Review that report and test the imported circuit before editing; this is a classified compatibility layer, not a promise of full Logisim-evolution parity, and unsupported data is not silently discarded.

## Still need help?

Include the platform (Deck, desktop, or web), build, language, what you tried, and the smallest project or reproduction that shows the problem. If the app crashed, include the relevant `crashes.jsonl` lines after removing personal data.

See [`SUPPORT_FAQ.pt-BR.md`](./SUPPORT_FAQ.pt-BR.md) for the Brazilian Portuguese FAQ.
