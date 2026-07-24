> **Also in-app:** Home + Studio **Settings → Support** (collapsed by default — expand **Show answers**). Same short answers.
>
> Deep link in the web/desktop app: open Home with `#support` to expand the in-app FAQ.

# Signal Foundry — Support FAQ (Steam)

## Progress disappeared
Progress is **local-first** (this device), including **Living Device** spine state and sealed chips. There is no cloud save yet.

1. **Home → Backup & recovery → Download local backup…** (or Studio settings)
2. Includes missions, campaign, achievements, playtime, exam, Deck prefs
2. On the new machine: Settings → **Restore local backup…**
3. Desktop: do not delete app userData between sessions.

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

