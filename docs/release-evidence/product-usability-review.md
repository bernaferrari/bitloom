# Product usability review and repair

Reviewed locally on 2026-10-04. Signal Foundry already has a shared circuit model across Play, Studio, and Classroom, collaborative editing, reusable chips, and an authored learning campaign. This pass followed ordinary user tasks: discover a part, build and understand a circuit, recover from failure, continue saved work, and share something useful. The table records concrete repairs, including the broader polish requested during the review.

## Repaired findings

| Before | After | Why |
| --- | --- | --- |
| Home's circuit picture was passive. | Input A immediately toggles inverter output Y, with keyboard support and an announced explanation. | A first click teaches a real idea and rewards curiosity. |
| Recent limits and duplicate names concealed saved work. | View all and search expose every project; Continue names its destination. | People can find and trust their own work. |
| Launching offered no clear pending state; retry could change the chosen experience. | Launch actions lock during creation and retry preserves the choice. | Double clicks and slow devices do not create confusing outcomes. |
| The New project command could leave the old project open after SPA navigation. | A router-aware, one-time request opens a new blank Studio. | The command does what its name promises. |
| Lazy routes could briefly show a blank screen. | A readable loading state remains visible. | People know navigation is progressing. |
| Welcome and technical crash text competed with explicit help/recovery requests. | Direct destinations bypass welcome; crash details start collapsed. | Recovery is reachable without deciphering an error dump. |
| Empty part searches ended in text only. | Clear search, result counts, and retained input focus make another attempt easy. | Discovery always offers a useful next action. |
| Arrow-key selection could point into a collapsed part category. | Keyboard navigation opens the category, scrolls to the result, and explains the part. | The selected result is visible and understandable. |
| Searching NOT selected a label whose description contained “annotation.” | Search ranks exact names and part IDs ahead of descriptive matches, with accent-insensitive locale matching. | Enter selects the part a person actually asked for. |
| Composition Enter could accidentally choose a part; drag cancellation was incomplete. | IME composition is respected and Escape cancels a palette drag. | Text entry and cancellation behave as expected. |
| Shift marquee discarded previous selection. | Marquee selection is additive with Shift. | Familiar design-tool habits transfer to this canvas. |
| Select/Hand shortcuts could flip parts; help disagreed with Rotate. | V selects, H pans, Shift+V/H flips, R rotates, and Cmd/Ctrl+Enter tests. | Discoverable shortcuts have stable meanings. |
| Native controls lost keys to canvas/global handlers. | Consumed, repeated, and composition events are respected. | Forms and the canvas do not compete for the same keystroke. |
| Copies lost code, bus metadata, labels, or endpoints. | Clipboard clones retain metadata and remap component connections. | Reusing a design preserves its behavior. |
| Switching sheets discarded the clipboard. | A project-owned clipboard survives sheet changes and maps to the destination layer. | Multi-sheet composition works without a detour. |
| Branch copies lost junction connectivity. | Junction and wire IDs remap together. | Copying a network preserves its branches. |
| Moving connected objects could bypass the command writer. | Connected moves form one document command and undo atomically. | Undo restores a coherent circuit. |
| Junctions could land off bent wires or leave attached routes behind. | Placement and movement follow routed segments, pins, and neighboring junctions. | The visible dot and electrical connection agree. |
| Switching sheets or reloading inside the 250ms debounce lost fresh edits. | Teardown checkpoints and pending-write coordination retain edits and intentional deletions. | Leaving a sheet does not discard work. |
| Fresh Yjs root maps could hide a saved document during hydration. | Saved updates hydrate an uninitialized document before binding replacement. | Reopening restores the authoritative document. |
| Unsampled outputs resembled known zero; packed values were cut short. | A dash distinguishes unsampled values; X/Z and complete bus values remain visible. | The circuit teaches accurate signal states. |
| Rotated code labels and dynamic module hit areas disagreed with the drawing. | Rotation, geometry, port labels, and selection bounds agree. | What people see is what they can select and connect. |
| A changed circuit could retain an earlier successful test. | Current check state overrides stale session results. | Feedback describes the circuit in front of the learner. |
| Success retained failure advice; completed lessons could replay as Next. | Passed checks remove failure guidance and Next excludes completed lessons. | Progress feels coherent and earned. |
| A single lesson search result was not reliably actionable. | Localized, accent-insensitive results expose the same lesson actions as browsing. | Searching shortens the route to learning. |
| Ordinary stuck help foregrounded destructive recovery. | One primary help action leads; restart options are disclosed separately. | Learners can try a hint before losing progress. |
| Play's raised-demand phase named a goal without exposing its action. | The phase cue opens and focuses Raise demand. | The next challenge is discoverable without fabricating completion. |
| Play's next-action helper could cover the Parts toolbar and tablet zoom controls. | The helper occupies its own vertical band above the controls; browser hit tests check the actual buttons. | Guidance remains useful without blocking the tools needed to follow it. |
| Free building showed mission tests and unrelated factory unlocks. | Studio uses free-build guidance and relevant tools. | Professionals and experimenters receive useful context. |
| Share led with text/clipboard actions and hid image export. | A circuit image and downloadable editable JSON lead the quick actions. | Sharing produces an artifact another person can use. |
| Text and system shares included an inaccessible local project URL. | They share a named circuit summary; collaboration invites remain separate. | Recipients are not sent a broken link. |
| Clipboard rejection escaped without feedback; repeated clicks raced timers. | Copying has pending state, failure/retry feedback, cleanup, and announced success. | Copied means the operation actually completed. |
| Editable files dropped rotation, code, input values, layers, endpoints, buses, and junctions. | Save/open retains complete circuit metadata and one-step undo. | A portable file behaves like the saved circuit. |
| The starter circuit relied on point-only wire inference. | The seed assigns real component IDs and explicit port endpoints in one undoable command. | New learners begin with connections that remain explicit through editing and export. |
| Damaged JSON or duplicate IDs could replace and collapse live work. | File structure, metadata, IDs, references, and layers are validated before replacement. | Invalid imports preserve current work. |
| Viewer imports and delayed choosers could mutate the wrong document. | Permissions, binding identity, and disposal are checked before choosing and before replacement. | Read-only access and sheet changes remain reliable. |
| Missing linked modules were silently skipped on import. | Missing dependencies reject replacement with a full-backup recovery direction. | A partial circuit is not presented as a successful import. |
| Desktop cancellation/failure still reported Saved; rejected Classroom imports reported Opened. | Only successful operations report success and record exports. | Feedback can be trusted. |
| Browser file-picker cancellation/read errors left promises hanging. | Cancel resolves; read/open failures reject into recovery; temporary inputs are cleaned up. | File operations always finish. |
| A browser user could download editable JSON without a visible way to reopen it. | More export formats includes Open editable circuit; the native chooser replaces the circuit in one undoable operation. | Sharing has a complete save, reopen, and recover loop. |
| Opening Share on a tablet scrolled the entire workspace sideways. | The full-width header and right panel remain within the workspace with the canvas beside them. | Focusing a tool does not displace the board. |
| Clearing a position field moved a part to zero; fractions and locks were mishandled. | Blank/invalid edits restore the prior position, Escape cancels, fractions persist, and locked coordinates disable. | Property editing is precise and reversible. |
| Layer visibility used obscure state text and small targets. | Eye icons, action labels, pressed state, and larger targets expose visibility clearly. | Layers become easier to inspect and control. |
| Debugging silently stopped after eight diagnostics. | Diagnostics expand and retain locate actions. | Every reported issue is reachable. |
| Watch/breakpoint actions lacked signal-specific state; empty debugging offered little direction. | Controls name their signal and state; empty guidance explains Run/Step. | Debugging becomes an understandable investigation. |
| Waveforms called unrecorded samples X and hid display limits. | Unrecorded samples show a dash; both sample and signal limits are disclosed. | History distinguishes missing evidence from unknown logic. |
| Version history lacked useful empty guidance and clear comparison state. | Named/automatic kinds, localized dates, comparison state, safe Enter save, and expandable diffs clarify history. | Saving and comparing versions supports real iteration. |
| Settings groups mixed privacy, language, and destructive data actions. | Group names match their contents; backup restore has a keyboard button, pending state, and inline feedback. | People can locate settings and recover confidently. |
| Help ignored answer text and accents; results had no clear/reset path. | Full-answer search, counted announcements, clear/Escape, and relevant next links improve help. | A user's own words can lead to an answer. |
| Router hash changes could miss Recovery or a return to Projects. | Destinations follow router state and move focus consistently. | Visible navigation lands where it promises. |
| Learning promised continuing an assignment in modes that reject assignment-bound projects. | Copy accurately describes saved evidence and links to Projects. | Expectations match the current product. |
| Unknown assignment links opened unrelated practice; malformed stored domains could crash Quiz. | An unavailable-assignment state offers recovery and stored shapes are checked. | Students do not start the wrong task accidentally. |
| Classroom disabled Submit without explaining missing evidence. | Readiness names the next test/explanation step and presents the appropriate primary action. | Students understand how to finish. |
| Test/save failures escaped; submitted explanations remained editable. | Failures preserve drafts and offer recovery; results receive focus, attempts are guarded, and submitted evidence is read-only. | Assessment state and saved evidence remain coherent. |
| Analytics could throw on invalid dates and leave blank panels. | Safe dates, empty guidance, and refresh/clear feedback keep the page useful. | Even sparse or damaged local data has a readable outcome. |
| Low-contrast text, missing tokens, and undersized targets reduced readability. | Semantic text, repaired card/caption tokens, and 44px coarse-pointer controls improve legibility and touch use. | The same product accommodates different eyes and input devices. |
| Unused imports, decorative CSS, test scanning, and old floating-toolbar overrides inflated assets. | Unused and redundant material is removed while existing file, dependency, and bundle limits remain enforced. | Polish stays compatible with the project's delivery constraints. |

## Validation

The following checks passed against the repaired interaction, learning, rendering, and persistence paths:

- Full `pnpm lint`, including Oxlint, TypeScript, content schema, dependency direction, file-size, and bundle gates. Existing limits were retained.
- Production web build: 173 KiB initial JavaScript, 231 KiB core editor against its 300 KiB budget, and 44 KiB CSS, measured with gzip.
- Production Chromium: 33 passing checks at 1440×900 and touch-emulated 800×1280, plus one passing containment check at 1024×768. Seventeen viewport-specific cases were intentionally skipped. Coverage includes keyboard building, pointer wiring and cancellation, Classroom submission, campaign progression and all three ownership choices, immediate reload, empty-circuit persistence, cross-sheet copy and undo, theme persistence, and JSON download → native chooser reopen → undo → redo. Axe scans report no serious or critical violations in Home, part discovery, sharing, and version history in the selected flows.
- Rendered component regressions: 107 tests across 25 files. After the final sharing and search changes, their affected subset was rechecked: 16 tests across three files.
- Final circuit, palette, export, clipboard, and design-rail models: 64 tests across 11 files. Additional focused geometry/session, renderer, and learning suites also passed.
- `git diff --check`.

Screenshots below are production Chromium captures, visually inspected at desktop and tablet sizes. These are scoped behavioral checks, not a claim that every historical repository test was run.

- [Desktop Home](images/product-usability-home.png)
- [Tablet Home](images/product-usability-home-tablet.png)
- [Studio starter](images/product-usability-studio.png)
- [Desktop sharing](images/product-usability-share.png)
- [Tablet sharing](images/product-usability-share-tablet.png)
- [Play inverter challenge](images/product-usability-play.png)
- [Tablet Play challenge](images/product-usability-play-tablet.png)

## Remaining product gaps

These are substantive boundaries, not claims that this pass can establish through code changes alone:

- No recorded external novice, educator, professional, or gamer study establishes ease of use, learning efficacy, or enjoyment. The existing [study protocol](editor-factory-study-protocol.md) and [validation kit](external-validation-kit.md) provide a concrete next step.
- Logisim compatibility remains a [classified subset](logisim-supported-subset.md); full import/export and simulation parity are not established.
- The existing [claim matrix](CLAIM_MATRIX.md) correctly rejects Figma/Logisim parity and unmeasured engagement claims. Automated task success does not establish an award-winning product.
- Steam distribution still requires the AppID, signing, physical Deck sessions, and stranger sessions listed in the [release gaps](steam-gap-list.md).
- Existing source-copy tests contain legacy expectations for removed "Law:" wording. This pass runs behavioral and rendered regressions, not a claim that every historical repository test is green. Content validation also reports 45 existing warnings (10 dangling curriculum references and 35 duplicate quiz IDs), without blocking schema errors.

Existing unrelated working-tree changes were preserved. Browser touch checks use emulation; physical touch hardware and assistive-technology sessions remain unverified.
