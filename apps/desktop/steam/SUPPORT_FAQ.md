> **Also in-app:** Home + Studio **Settings → Support** (collapsed by default — expand **Show answers**). Same short answers.
>
> Deep link in the web/desktop app: open Home with `#support` to expand the in-app FAQ.

# Signal Foundry — Support FAQ (Steam)

## Progress disappeared

Progress is **local-first** (this device), including **Living Device** spine state and sealed chips. There is no cloud save yet.

1. **Home → Backup & recovery → Download local backup…** (or Studio settings)
2. Includes missions, campaign, achievements, playtime, exam, Deck prefs
3. On the new machine: Settings → **Restore local backup…**
4. Desktop: do not delete app userData between sessions.

## Crash reports (desktop)

Electron writes:

`{userData}/crashes/crashes.jsonl`

- macOS typical: `~/Library/Application Support/Signal Foundry/crashes/crashes.jsonl`
- Windows typical: `%APPDATA%/Signal Foundry/crashes/crashes.jsonl`

Attach the last ~50 lines when filing a bug. Web builds keep a small ring buffer in `localStorage` key `circuit-studio.crashes.v1`.

## Softlock / empty board

1. Watch **Living Device** first — dark fabric usually means sim off or missing wires.
2. Esc → pause → Resume
3. If the board is empty on a seeded mission: **Restore seed** (stuck/rescue toast) or the mission **coach** (one-click textbook/CODE)
4. Still stuck? Home → **Start certification over** (or Studio **?** → Softlock escape)
   - Clears mission/campaign/exam (**including exam drafts + weak-domain handoff**)/onboarding/core-lab progress and the **live session**
   - Resumes the correct **MIT lab beat** on this device — not a skill skip
   - Export a backup first
5. Progress is local until you export a backup. Full wipe is last resort.

## Living Device / Demand Dial / Make Chip

- **Living Device** (studio corner) samples LEDs/Pixels/Outputs on your board.
- **Demand Dial** is optional pressure (resolution/refresh). Empty sockets can look starved — invitation to place more lamps, redesign, or Make Chip when you want width (not a fail timer / FOMO).
- **Make Chip** seals a working selection into a reusable chip, then **auto-arms stamp** so the next board click places instances when you want scale.
- Chip inventory (bottom-right when you have seals): click a chip to arm stamp.
- Hierarchy walls later invite seal/stamp width — factory growth on your pace, not a dead end.

## Hierarchy / flat-gate wall

- Hierarchy jobs ask for **sealed chips** (inventory and/or modules on the board) — MIT abstraction, not a rage timer.
- Flow: select a working Living Device slice → **Make Chip** → **stamp** when you want width → **Wire** ports until lamps light.
- Optional **Demand Dial** can look starved; that is an invitation to scale, not FOMO.
- In-app Support FAQ → hierarchy / factory for the same loop.

## Wrong mission stuck open

If Mission shows an old capsule after reset: hard-refresh once, or use Softlock escape again — session state is cleared with progress.

## Achievements

Local unlocks save immediately. Steamworks mapping lives in `achievements.map.json` — they sync when AppID + partner depot are live (`appid` is `0` until then).

## Controllers / Deck

- Enable **Deck layout** and **UI scale 130–150%** in Studio settings
- Steam Input: A Test · B Undo · Start Pause (see on-screen controller tip)

## Is this official MIT software?

No. Internal readiness language only — not MIT-affiliated or MIT credit.

## Stuck on Test structure

1. **Predict first** — lock Y for the first row (center coach or Mission → Predict), then **Test structure**.
2. Wrong rows light a fail wave on **Living Device** lamps — fix that pin, ask **Why** on the bad net; do not spam Run.
3. After 3 blocked Tests, **Stuck?** offers **Restore seed** / Open Mission.
4. Softlock escape (Studio **?** or Home) is last resort — keeps project files; re-enter via **Start certification**.
5. Deck: bottom hint shows controller mapping; Esc opens pause → **Keyboard & controller map**.

## Exam failed

Fail is a map: rebuild weak domains on Living Device labs. Delayed retrieval waits on purpose (MIT spacing), not FOMO.

It is a readiness badge, not a hard lock. Retry, practice weak domains, or return Home — **Living Device labs stay open**.
Exam is a readiness badge — architecture paths unlock from lab cert (17/17), not the exam.

## Path choice after certification

Clear all 17 cert capsules → **Choose your architecture path** toast.
**Continue · Boolean craft** is the MIT-default Stage 1 continue.

## Português (pt-BR)

See [`SUPPORT_FAQ.pt-BR.md`](./SUPPORT_FAQ.pt-BR.md) for the Brazilian Portuguese support FAQ.

## Steam Deck / controller

### Controls feel wrong or stick drift moves the canvas

Open **Settings → Keyboard / controller**, confirm Deck glyphs, and recalibrate in Steam Input if needed. Reduce UI scale if hit targets feel tight. Motion can be reduced via **Reduce motion**.

### I cannot click small buttons with the trackpad

Enable **Deck UI scale** (larger tap targets) in Settings. Primary lab actions also map to controller shortcuts listed in the pause overlay.

## Progress & softlocks

### My lab progress vanished after an update

Progress is local-first. Use **Home → Backup** to export before major updates. If a capsule is stuck, **Settings → Softlock recovery** resets the active lab without wiping the whole campaign (confirm dialog explains scope).

### Exam draft will not clear / I am stuck on a failed form

From the exam screen choose **Retry** or wipe the draft via the softlock recovery path documented above. Exams are readiness badges — they do not softlock the lab path.

## Performance & crashes

### Studio is slow after a long session

Turn on **Perf mode**, hide unused floors, and clear the board of huge comment stacks. File a crash report from Analytics if the app restarts; offline queues flush when Steam is back.

### Where do crash logs live?

Desktop builds write `{userData}/crashes/crashes.jsonl`. The Analytics page can show recent entries without uploading unless you opt in later.

## Language

### How do I switch to Portuguese?

Settings → Language → **pt-BR**. UI chrome, coach toasts, quizzes, and this FAQ have pt-BR coverage; report any remaining English-only string.

## MIT loop (how the product teaches)

1. **Place** parts (I/O first) → **Wire** pin-to-pin
2. **Predict** when the mission locks Test
3. **Test structure** — fail chips show which outputs broke
4. **Explain** on blueprint/static tracks (words, not only netlists)
5. **Budget / hierarchy** — correct and cheap on Living Device; Make Chip / stamp when you want width (optional Demand Dial, not FOMO)

Glossary is lookup only — it does not replace predicting a row.

## BUILD / RUN / EXPLAIN

- **BUILD** — assemble spine wires / living scaffold
- **RUN** — Core lab program expect (not “you designed a CPU”)
- **EXPLAIN** — Mission notes / static cert

Track badges appear on relevant labs. Path choice after cert is a depth track, not a permanent lock.

pt-BR UI uses **MONTAR / RODAR / EXPLICAR** for the same three tracks (see `SUPPORT_FAQ.pt-BR.md`).

## Free play feels empty

**Living Device still enforces physics** after the spine — pick a path, electives, or import Logisim.

Sandbox is intentional. Physics and budgets still apply. Start **Gate-1 → First light** for the MIT loop, or use **Continue lab** when a stage path is waiting.

## Share / cloud

Exports (PNG/SVG/Git) leave this device. There is **no silent Steam Cloud** until partner cloud is wired. Prefer **Download local backup** before switching PCs.

## Mute / Deck comfort

Studio settings: **Deck layout**, **UI scale 130–150%**, **Mute** clear chime, **Reduce motion**. Controller tip shows once per profile on first pad connect.

## AI assist

AI is optional and off on hardline/exam. Typed tools on a sandbox proposal only; Accept/Reject before Living Device apply. Prefer Predict → Test → Why first.

## Logisim import

Share → Import Logisim (.circ/.xml). Sandboxed parse; objects classified Exact/Equivalent/Approximated/Opaque/Unsupported. Test on Living Device after import. Export is best-effort.

## MIT specialty depth (electives)

### Is this official MIT software on Living Device?

Law: public 6.1910-style topics on original boards — not MIT-affiliated problem sets. No. Not MIT problem sets. Signal Foundry aligns with public 6.1910-style topics on Living Device labs — combinational laws (De Morgan, Karnaugh/minterm covers), CMOS atoms, static-1 and dynamic hazards/glitches, noise margins (Vih/Vil) and fanout, pull-up/open-drain/tri-state drive, Gray codes for async interfaces, two-flop synchronizers against metastability, sequential timing (setup/hold, contamination, clk-to-q), Mealy vs Moore FSMs, one-hot safety, hierarchy/Make Chip, pipeline hazards priced in CPI, branch predictors as control-hazard depth, and Predict → Test honesty — not a copy of MIT problem sets or original boards. Fail maps name domains to re-lab; transfer quizzes check depth later. Softlock escape and Support FAQ stay available. Four-state 0/1 drive, X=fight, Z=silence.

### Exam failed on Living Device?

Law: exam readiness is rebuild path, not a gate wall. It is a readiness badge, not a hard lock — readiness, not a permanent wall. Closed-book / offline on purpose when the board asks. Retry, practice weak domains, rebuild named Living Device labs from the fail map, or return Home — Living Device labs stay open. Weak-domain handoff offers a living primary plus specialty electives (static-1, dynamic hazard, tri-state, open-drain, Mealy/Moore, branch-predict) when those laws match the miss. Lab cert 17/17 unlocks architecture paths; Held-out quizzes stay offline mastery checks, not crash. Delayed Predict and backup still apply. Predict → Test structure still runs on lamps; blueprint desks stay closed-tool oral depth. Support FAQ · factory for optional Demand Dial pressure; softlock if fabric goes dark.

### Spine done — now what on Living Device?

Law: empty endgame is elective depth, not a credits roll. Teaching spine done is not the end — electives, architecture, free play, and Make Chip stamps stay open. Spine clear opens the factory — not a credits wall. First light physics still run; optional scale and Logic craft / Ring of three stay honest on lamps. Specialty desks stay valid closed-tool depth: tri-state/open-drain buses, noise/fanout margins, static-1/static-0/dynamic hazards, Mealy/Moore output timing, and branch-predict control-hazard CPI. Living Device factory still runs; Demand Dial is optional pressure / optional scale, not a fail timer. Fail map weak domains hand off a living primary plus specialty electives — rebuild on lamps. Download Backup from Settings before OS wipes. Support FAQ · hierarchy for seal-once stamp-width.

### What are Living Device, Demand Dial, and Make Chip?

Law: factory is fabric + optional scale — lamps still decide. Living Device shows your board lamps as a display fabric. Demand Dial is optional pressure (empty sockets can look starved — invitation to scale, not a FOMO timer). Make Chip seals a working region into a stampable chip — seal once when the law held, then stamp width. Four-state 0/1/X/Z honesty still shows on stamped instances; fight→X and silence→Z stay visible on sealed pins (X=fight). pMOS/nMOS guts stay inspectable inside seals when you Open chip guts. Specialty electives (hazards, tri-state/open-drain, Mealy/Moore, branch-predict) stay valid closed-tool depth before you fold hierarchy. Support FAQ · hierarchy / empty endgame.

### Hierarchy or flat-gate wall on Living Device?

Law: hierarchy is seal-once stamp-width — lamps still decide. That is MIT abstraction pressure, not a fail timer. Select a working slice → Make Chip → stamp instances when you want width; place sealed chips on the board if the flat gate wall is the pain. Double-click / Open chip guts to edit; Test structure still runs on Living Device lamps. Ownership frontier: seal once when the law held, then stamp width — do not re-seal every instance. X/Z and four-state still show on stamped instances — fight or silence stays honest; tri-state/open-drain bus slices keep fight/float honesty after seal. Predict → Test before seal; hazard and Mealy/Moore electives stay valid closed-tool depth before you fold. Support FAQ · factory for Demand Dial optional pressure; softlock if fabric goes dark.

### Stuck on Test structure on Living Device?

Law: Predict → Test → Why on lamps — one honest row. Predict first — lock the first row, then Test structure. Fail toasts name the MIT coach (mission) and Why on the miss. One failing row is enough to learn; one honest row beats a wall of vectors. Over-budget width is a Make Chip invitation, not a softlock — Why still opens on the miss. Four-state: 0/1 drive, X=fight, Z=silence. Glitch/hazard and static-1 momentary hazards show on Living Device lamps when the law breaks; Gray async coding and one-hot illegal codes matter on sequential labs. Two-flop metastab still applies. Support FAQ · softlock if fabric goes dark; hierarchy for seal/stamp after a working slice.

### What happens after the Gate-1 exam on Living Device?

Law: path choice is depth, not a wall. Pick an architecture path (or logic craft). It deepens Living Device labs — De Morgan, K-maps, mux, one-hot FSMs, single-cycle CPI≈1, datapath, cache AMAT, valid/ready handshake — path is depth, not a wall, and not a fail timer. After Gate-1 cert you can climb boolean → sequential → width → structure → RV → p1, or stay in Logic craft. Electives unlock with each stage: static/dynamic hazards, tri-state/open-drain buses, Mealy/Moore, branch-predict — closed-tool dark desks, still lamp law. Electives (Ring of three) and free play still run physics on lamps. ISA skin changes the lab lens, not the honesty engine. Make Chip / stamp still wants Predict → Test before seal. Sealed chips stay when you switch paths. Optional Demand Dial is pressure, not a fail timer.

### Is AI allowed on Living Device labs?

Law: agent proposes — you accept on lamps. AI assist is optional and off on hardline / exam paths. When enabled, the agent only uses typed tools on a sandbox proposal — never raw project JSON under normal operation. AI drafts; sealed law stays yours. Agent proposes; you accept on lamps after Predict → Test. Reject keeps Living Device unchanged. Typed tools, isolated proposal, explicit Accept. Hardline and exam modes keep the agent off so closed-tool honesty holds — including specialty desks (hazards, tri-state, Mealy/Moore, branch-predict). Support FAQ · exam for closed-tool; testStructure for Predict → Why.

### Specialty elective achievements

Law: achievements mirror mastery. Glitch sense (static/dynamic hazards), Bus discipline (tri-state/open-drain/noise-fanout), and Control hazard sense (branch-predict), and Output timing (Mealy/Moore) unlock locally on Living Device — grey is curriculum left, not a paywall. AppID 0 never wipes sealed laws.
