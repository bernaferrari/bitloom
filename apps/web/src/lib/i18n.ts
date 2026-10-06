/**
 * Minimal localization foundation for Steam multi-language readiness.
 * English + pt-BR ship; additional locales drop in without UI rewrites.
 */
import { taskCopy } from "./presentationCopy";
import { playerBrand } from "./brand";

export type LocaleId = "en" | "pt-BR";

const en = {
  "home.scoreMachineEntry": "Build a score machine",
  "home.scoreMachineCouldNotOpen": "Could not open machine",
  "home.scoreMachineOpening": "Opening machine…",
  "home.scoreMachineUnavailable":
    "This machine could not be opened. Refresh Projects to find your saved work.",
  "home.scoreMachineEntryHint":
    "Know gates already? Build a counter, give it a display, then add pause and reset.",
  "home.scoreMachineProject": "Score machine",
  "home.scoreMachineContinue": "Continue machine journey",
  "home.scoreMachineProgress": "{done}/{total} builds tested",
  "play.scoreMachine.title": "Score Machine",
  "play.scoreMachine.summary": "{stage}/{total} · {goal}",
  "play.scoreMachine.purpose":
    "Build a counter, turn it into a visible score, then add pause and reset.",
  "play.scoreMachine.current": "Current build",
  "play.scoreMachine.passing": "Passing now",
  "play.scoreMachine.tested": "Tested build",
  "play.scoreMachine.saved": "Saved build",
  "play.scoreMachine.ahead": "Ahead",
  "play.scoreMachine.revisit": "Revisit build",
  "play.scoreMachine.open": "Open build",
  "play.scoreMachine.revisitLabel": "Open {stage}: {name}",
  "play.scoreMachine.savedAs": "Saved as {name}",
  "play.scoreMachine.next": "Next: {goal}",
  "play.scoreMachine.complete":
    "All three builds tested. Revisit any build and keep experimenting.",
  "play.scoreMachine.checkAgain": "You tested this build before. Check again after changes.",
  "play.scoreMachine.saveFailed":
    "Your circuit passed, but its journey checkpoint could not be saved. Retry the test after freeing storage.",
  "play.scoreMachine.takeaway.counter":
    "Your counter advances once per rising edge and wraps F back to 0.",
  "play.scoreMachine.takeaway.display":
    "The same four bits now have a readable face. Next, make the score pause and reset.",
  "play.scoreMachine.takeaway.controls":
    "Your score holds while paused. Reset wins on the next rising edge.",
  "hud.cpiHelp": "Cycles per instruction — lower is better",
  "hud.ipcHelp": "Instructions per cycle — higher is better",
  "hud.overBudget": "Over budget",
  "hud.passed": "Test passed",
  "hud.untested": "Not tested",
  "hud.empty": "Start building",
  "hud.nextEmpty":
    "Place an input, a gate, and an output. Connect their ports to build a signal path.",
  "hud.nextTest": "Connect your components, then run a test to check the outputs.",
  "hud.nextBudget": "Reduce the highlighted gate, area, or delay cost, then test again.",
  "hud.nextFailed":
    "{passed} of {total} cases passed. Inspect the failing outputs and their connections, then test again.",
  "hud.nextPassed": "All test cases passed. Keep experimenting or move to the next challenge.",
  "hud.nextHierarchy":
    "The outputs match. Package the required logic into a reusable chip to complete this build.",
  "hud.nextCmos":
    "The outputs match. Complete the required CMOS implementation to finish this build.",
  "canvas.startTitle": "Build a signal path",
  "canvas.startBody":
    "Choose an input, a gate, and an output from Parts. Connect their ports, then run the circuit.",
  "canvas.liveSignals": "Live signals",
  "canvas.noSignals": "No signals yet. Connect an input to start observing values.",
  "canvas.signal": "Signal {n}",
  "canvas.low": "Low",
  "canvas.high": "High",
  "canvas.unknown": "Unknown",
  "canvas.floating": "Floating",
  "canvas.toggleInput": "Click an input to toggle its value.",
  "canvas.activeLayer": "Active layer",
  "canvas.fit": "Fit circuit or selection",
  "canvas.suggested": "Suggested",
  "agent.logAccepted": "Accepted {n} parts + {w} wires (undoable).",
  "agent.logRejectedN": "Rejected {n} ghost parts.",
  "agent.logRejected": "Rejected.",

  "common.close": "Close",
  "common.save": "Save",
  "common.next": "Next",
  "common.help": "Help",
  "chrome.mobileCode": "Code · Living Device",
  "insp.code": "Code · Living Device",
  "insp.function": "Function · Living Device",
  "insp.layer": "Layer · Living Device",
  "insp.position": "Position · Living Device",
  "insp.align": "Align · Living Device",
  "lab.resume": "Resume · Living Device",
  "tour.skip": "Skip · Living Device",
  "mission.testFail": "Law: FAIL is lamp disagreement. FAIL · Living Device shows the miss.",
  "mission.testBudget":
    "Law: trim before Make Chip. BUDGET · trim before Make Chip · Living Device still counts gates.",
  "mission.testPass": "Law: PASS means lamps match. PASS · Living Device lamps match.",
  "mission.testLabel": "Test",
  "toast.stageKicker": "Stage · Living Device",
  "toast.stageClearedNext":
    "Law: stage clear opens next; no rush timer. Stage {index} {cleared} cleared → {next}{opens} · Living Device path (no rush).",
  "toast.stageOpens":
    "Law: unlocks list the next lab on Living Device — not a credits screen · opens {list} on Living Device · Support FAQ",
  "toast.beatCleared":
    "Law: beat clear is lamps holding the theme law. Beat {beat}/{beats} complete · {theme} · Living Device path.",
  "toast.nextMission":
    "Law: next mission when ready — no rush. Next: {title} — continue when ready on Living Device.",
  "toast.nextMissionBeat":
    "Law: next beat when ready — lamps still decide. Next: {title} · beat {beat}/{beats}{theme} · Living Device.",
  "toast.stageStart": "Start · Living Device",
  "toast.stageStartBeat":
    "Law: Predict → test each beat. Start beat {beat}/{beats}{theme} · Living Device · Predict → test",
  "toast.gateFallback":
    "Law: Predict first when locked. Next gate · Living Device Gates tray (Predict first when locked).",
  "layers.active": "Active · Living Device",
  "agent.proposedWires": "+ {n} proposed wire(s)",
  "agent.draftReady":
    "Law: review the semantic diff before accept. Proposal draft ready on sandbox: {parts} parts, {wires} wires — review semantic diff before Living Device accept.",
  "agent.reject":
    "Law: reject keeps fabric unchanged. Reject proposal · keep Living Device unchanged.",
  "agent.accept":
    "Law: accept applies as labeled undoable transaction. Accept proposal · apply to Living Device.",
  "agent.acceptAll":
    "Law: accept all commits the proposal to lamps. Accept all · commit proposal to Living Device.",
  "agent.acceptSelected":
    "Law: partial accept is still your call on lamps. Accept selected · partial apply on Living Device.",

  "studio.crashTitle": "Studio hit a snag",
  "studio.crashRetry": "Retry studio",

  "status.groupMove":
    "Law: group move is layout on Living Device fabric. Group · {name} · Living Device layout.",

  "status.codeIoSummary":
    "Law: code ports still wire into fabric. {name} · {ins} in / {outs} out · Living Device ports.",

  "status.codeError": "Code · Living Device: {msg}",
  "status.codeDetail": "Living Device · {detail}",
  "status.codeOk": "Living Device · {detail}",

  "lock.generic": "Locked · Living Device curriculum gate",
  "mission.prereqSoftGapHint":
    "Law: soft-gap is playable, bumpier. Still playable; expect a bumpier fight on Living Device — fill prereqs when ready.",
  "mission.prereqSupport":
    "Law: prereqs keep Living Device spine honest. Support FAQ · prereqs on Living Device.",
  "mission.prereqSoftGap":
    "Law: soft-gap is playable; fabric still runs. Prereq soft-gap · Living Device still runs.",
  "mission.difficultyLabel": "Difficulty · Living Device",
  "lock.curriculumStage": "Law: locked by curriculum stage on Living Device path.",

  "status.partsWires":
    "Law: fabric count is parts and wires under Test. {p} part(s), {w} wire(s) · Living Device fabric.",
  "a11y.selectedCount": "{n} selected",
  "status.partsWiresPlus":
    "Law: fabric grew; Test still owns honesty. {p} part(s), {w} wire(s) (+) · Living Device fabric.",
  "status.foldRelief":
    "Law: stamp grows fabric without redraw. Make Chip relief · Living Device fabric can grow when you stamp.",
  "status.hierarchyFoldHint":
    "Law: seal a working slice before width. Select a working Living Device slice, then Make Chip when you want width — hierarchy invites stamp, not redraw.",
  "status.crystallizedNamed":
    "Law: crystallize unlocks a named beat. Crystallized · {title} · Living Device unlock.",
  "status.codeBlackbox":
    "Law: unknown structure stays honest. Could not elaborate structure — placed honest black box C-CODE · Living Device still shows outer pins.",
  "status.factoryIsa":
    "Law: factory ISA is the lab lens, not a different honesty engine. Factory · {isa} · Living Device.",

  "layers.showFloor": "Show floor · Living Device",
  "layers.hideFloor": "Hide floor · Living Device",

  "app.crashTitle": "Something went wrong",
  "app.crashRetry": "Try again",

  "common.copy": "Copy",
  "status.partsCopied": "Copied {n} parts · Living Device",
  "share.fmtTxt": "TXT",
  "share.classSummary":
    "Law: class summary is import classification honesty. Classes {summary} · Living Device import report.",
  "share.classUnsupported":
    "Law: unsupported is named — nothing silent-dropped. Unsupported · nothing silent-dropped on Living Device.",
  "share.classOpaque":
    "Law: opaque boxes are preserved, not deleted. Opaque preserved · Living Device keeps the black box.",
  "share.classApproximated":
    "Law: approximated is best-effort, not exact. Approximated · Living Device best-effort.",
  "share.classEquivalent": "equivalent · Living Device behavior",
  "share.classExact": "exact · maps to a Living Device part",
  "share.warnTag": "WARN",
  "share.errTag": "ERR",
  "share.placeCount":
    "Law: place count is palette activity on fabric. Place {n} · Living Device palette.",
  "share.ok": "OK",
  "share.fmtJson": "JSON",

  "home.allProjects": "All projects",
  "home.showAllProjects": "View all {count} projects",
  "home.showRecentProjects": "Show recent projects",
  "home.searchProjects": "Search projects",
  "home.noMatchingProjects": "No projects match “{query}”. Try a different name.",
  "home.playProject": "First light",
  "home.studioProject": "Untitled circuit",
  "home.experience.playHint": "A first win in 5–8 minutes",
  "home.experience.studioHint": "A blank canvas. Your rules.",
  "home.experience.classroomHint": "Start with a guided assignment",
  "stuck.recovery": "Restart options",

  "home.previewTitle": "Try a live circuit",
  "home.previewToggle": "Toggle input A",
  "home.previewHint": "Flip A. The inverter gives you the opposite at Y.",
  "home.previewLightOn": "A is 0. Y is 1. The light is on.",
  "home.previewLightOff": "A is 1. Y is 0. The light is off.",

  "home.crashSummary":
    "A previous session hit a problem. Your saved circuits should still be here.",
  "home.crashDetails": "Error details",
  "mission.noResults": "No lessons match your search. Try a gate name or clear the search.",
  "hud.freeBuild": "Free build",
  "hud.nextFreeBuild": "Toggle an input to follow the signals. Open Debugger to inspect a value.",

  "home.crashTitle": "Recover your local work",
  "home.support": "Support FAQ",
  "home.destinationNav": "Home destinations",
  "home.productSubtitle": playerBrand("en").tagline,
  "home.experienceEyebrow": "Choose your way in",
  "home.experienceTitle": "One circuit. Three ways to use it.",
  "home.experience.playLabel": "Play",
  "home.experience.playPromise": "Make a machine work, then make it scale.",
  "home.experience.studioLabel": "Studio",
  "home.experience.studioPromise": "Design, inspect, and reuse a serious circuit.",
  "home.experience.classroomLabel": "Classroom",
  "home.experience.classroomPromise": "Learn by building, testing, and submitting.",
  "home.experience.playAction": "Start a machine",
  "home.experience.studioAction": "Open the studio",
  "home.experience.classroomAction": "Enter classroom",
  "home.projectsDestination": "Projects",
  "home.learnDestination": "Learn",
  "home.supportDestination": "Support",
  "home.recoveryDestination": "Recovery",
  "home.storeDestination": "Store & status",
  "home.learnDestinationBlurb":
    "Build with guidance, experiment freely, or design your own machine. Your circuit comes with you.",
  "learn.optionalClassroom": "Optional Classroom practice",
  "learn.classroomTitle": "Build your first circuit with feedback",
  "learn.classroomSummary":
    "Build an inverter, test your prediction, and keep your circuit and evidence together.",
  "learn.classroomAction": "Start intro assignment",
  "learn.classroomMeta": "Keep your circuit and everything you build",
  "learn.sharedArtifact": "Pick up where you left off",
  "learn.sharedArtifactSummary":
    "Your saved projects stay on this device. Open Projects whenever you want to continue your work.",
  "learn.playAction": "Open Play practice",
  "learn.playMeta": "Open-ended building and scaling",
  "learn.studioAction": "Open Studio",
  "learn.studioMeta": "Design, inspect, and reuse",
  "home.supportDestinationBlurb":
    "Find answers for assignments, projects, setup, and troubleshooting.",
  "home.recoveryDestinationBlurb": "Back up, restore, or reset local progress.",
  "home.storeDestinationBlurb": "Check the Steam release and product status.",
  "home.openProject": "Open",
  "home.openExistingInPlay": "Open this project in Play",
  "home.openExistingInStudio": "Open this project in Studio",
  "home.projectsTitle": "Your circuit projects",
  "home.projectsBlurb": "Continue recent work or start a new circuit stored on this device.",
  "home.newProject": "New project",
  "home.creatingProject": "Creating project…",
  "home.startLearning": "Start learning",
  "home.crashDismiss": "Dismiss notice",
  "home.crashReset": "Reset certification…",
  "studio.resetProgress": "Reset progress…",
  "studio.restoreLocalBackup":
    "Law: restore is local-first Living Device progress. Restore local backup… · Living Device progress.",

  "cmd.home": "Go home",
  "cmd.new": "New project",
  "cmd.analytics": "Open analytics",
  "cmd.toolMove": "Select tool",
  "cmd.toolPlace": "Place component",
  "cmd.toolWire": "Wire tool",
  "cmd.runSim": "Run simulation",
  "cmd.debug": "Open debugger",
  "cmd.share": "Share project",
  "cmd.paletteAria": "Command palette",
  "cmd.placeholder": "Search commands…",
  "cmd.noResults": "No commands found",
  "wire.connectionValid": "{width}-bit connection",
  "wire.samePin": "Choose a different port",
  "wire.noDriver": "Connect to a port that can drive this signal",
  "wire.multipleDrivers": "Two output ports cannot drive the same connection",
  "wire.widthMismatch": "Bus width mismatch: {sourceWidth} to {targetWidth}",
  "status.packedMixed": "Packed and scalar parts need an explicit adapter: {detail}",
  "status.packedUnsupported": "This packed part is not simulated yet: {detail}",
  "status.packedWidth": "Packed net width mismatch: {detail}",
  "status.packedEndpoint": "A wire points to a missing pin. Reconnect it.",
  "status.packedInput": "{name} = {value}",
  "packedInput.label": "Packed value",
  "packedInput.empty": "Enter a value.",
  "packedInput.invalid": "Use hex, binary, decimal, or 0/1/X/Z bits.",
  "packedInput.overflow": "The value does not fit this port width.",
  "packedInput.unknown-width": "X/Z bit patterns must include every bit.",
  "wire.keyboardSelectEndpoints": "Select a source and target",
  "wire.keyboardNoOutput": "Selection has no output port",
  "wire.keyboardSelectTarget": "Also select a target component",
  "wire.keyboardTargetInput": "Select a target with an input port",
  "wire.keyboardNoFreeInput": "Selected target has no unconnected input",
  "wire.nameTitle": "Net name",
  "wire.nameCancel": "Cancel",
  "wire.nameSave": "Save",
  "wire.rerouteSegment": "Reroute segment {n}",

  "welcome.title": "Build your first working circuit",
  "welcome.playTitle": "Make the light turn on",
  "welcome.playBody":
    "Start with a dark light and a switch. Connect the signal, watch what changes, then predict what happens when you flip it.",
  "welcome.startPlay": "Play first light",
  "welcome.firstLight": "First light · Play",
  "welcome.playProject": "First light",
  "play.onboarding.beat1": "Connect A directly to Y to turn the light on.",
  "play.onboarding.beat2": "Now make the light turn off when the switch is on.",
  "welcome.body":
    "Place parts, wire them, Predict the result, and Test it on the Living Device; use Make Chip or optional Demand Dial when you want to scale.",
  "welcome.bodyShort":
    "Learn the core loop by building a real inverter. You will place, connect, predict, and test each step.",
  "welcome.firstLesson": "First lesson · Inverter",
  "welcome.stepBuild": "Build the circuit",
  "welcome.stepPredict": "Predict the output",
  "welcome.stepTest": "Test every input",
  "play.stepConnect": "Connect the switch",
  "play.stepPredict": "Predict the light",
  "play.stepRun": "Run the machine",
  "play.goal": "Goal · make the machine work",
  "play.evidence": "Watch the signal move from A to Y.",
  "play.railHint":
    "Connect A directly to Y, then run the machine. The light shows what your circuit does.",
  "play.campaignProgress": "First hour · {done}/{total} · {goal}",
  "play.campaignComplete": "First hour · 8/8 · Next: {direction}",
  "mission.predChooseAll": "Choose 0 or 1 for each output ({outputs}) before saving.",
  "mission.predConceptHelp":
    "Trace the input through each gate and think about its rule. A prediction is your expectation; the test will show what the circuit does.",
  "coach.inverterWire": "Connect A → NOT → Y",
  "coach.inverterWireHelp": "Help wire this circuit",
  "coach.inverterBuildHelp": "Help build this circuit",
  "play.inverterComplete": "Inverter complete",
  "play.next.repetition": "Select the circuit, then use Duplicate three times to make four copies.",
  "play.next.makeChip":
    "Select one working copy and choose Make Chip to reuse it as a single part.",
  "play.next.displayWorkload":
    "Toggle an input and run the display. Watch how many pixels the circuit delivers.",
  "play.next.displayPressure":
    "Raise demand, run again, and use the missing pixels or timing feedback to improve the circuit.",
  "play.next.ownership":
    "Choose a direction in the first-hour progress menu to start your next machine.",
  "play.beat.firstLight": "Connect A to Y",
  "play.beat.inversion": "Wire and test the inverter",
  "play.beat.prediction": "Lock a prediction",
  "play.beat.repetition": "Repeat the pattern four times",
  "play.beat.makeChip": "Make it reusable",
  "play.beat.displayWorkload": "Run a real display workload",
  "play.beat.displayPressure": "Raise display demand",
  "play.beat.ownership": "Review the machine boundary",
  "play.direction.failed":
    "Could not start the next machine. Your current circuit is intact; try again.",
  "play.direction.choose": "Choose what comes next",
  "play.direction.title": "Make this machine yours",
  "play.direction.blurb":
    "Start a new circuit. Your first machine and reusable chips stay in this project.",
  "play.direction.visual": "Visual machine",
  "play.direction.visualHint": "Animate light patterns with counters and timing.",
  "play.direction.sound": "Sound machine",
  "play.direction.soundHint": "Shape a signal into rhythm and tone with PWM.",
  "play.direction.programmable": "Programmable machine",
  "play.direction.programmableHint": "Move from gates into a program-driven RISC-V core.",
  "classroom.evidence": "Evidence · run the tests and submit your result",
  "classroom.testAndSubmit": "Test & submit",
  "classroom.assignmentTitle": "First light",
  "classroom.assignmentLocal": "Build the inverter, run its test, then submit the saved project.",
  "classroom.allowedParts": "Component types you may use",
  "classroom.visibleTests": "Tests you can run",
  "classroom.rubric": "Total score",
  "classroom.points": "points",
  "classroom.openStarter": "Open starter project",
  "classroom.part.input": "Input",
  "classroom.part.not": "NOT",
  "classroom.part.output": "Output",
  "classroom.partUnavailable": "That component is not available for this assignment.",
  "classroom.editorStatus": "Assignment project · build here, then return to Tests & submit.",
  "classroom.workspaceTitle": "Build, test, submit",
  "classroom.workspaceBlurb": "One assignment, one project, one honest evidence trail.",
  "classroom.workflow": "Assignment workflow",
  "classroom.stepBuild": "Build",
  "classroom.stepBuildHint": "Open the starter and finish the circuit in the editor.",
  "classroom.stepTest": "Test",
  "classroom.stepTestHint": "Run every visible vector against the same saved project.",
  "classroom.stepSubmit": "Submit",
  "classroom.stepSubmitHint": "Send the project and passing test results as local evidence.",
  "classroom.noProject": "Start with the assignment project",
  "classroom.noProjectHint":
    "The starter is saved locally so your build and evidence stay together.",
  "classroom.projectLabel": "Your project",
  "classroom.openProject": "Open project",
  "classroom.evidenceTitle": "Evidence checklist",
  "classroom.evidenceReady": "Ready",
  "classroom.evidencePending": "Pending",
  "classroom.attempts": "attempts",
  "classroom.testResults": "Visible test results",
  "classroom.explanationLabel": "Explain your design",
  "classroom.explanationHint": "Describe the signal path in one or two sentences.",
  "classroom.runTests": "Run visible tests",
  "classroom.submit": "Submit assignment",
  "classroom.submitted": "Assignment submitted",
  "classroom.working": "Checking…",
  "classroom.testRunPassed": "All visible tests pass. Your evidence is ready to submit.",
  "classroom.testRunFailed":
    "The circuit did not produce the expected output. Open the project, fix it, then run the test again.",
  "classroom.testFailureDetail":
    "For “{test}”, {output} should be {expected}, but the circuit produced {actual}. Open the project, fix it, then run the test again.",
  "classroom.testsPassedTitle": "Tests passed",
  "classroom.testFailedTitle": "Circuit needs a fix",
  "classroom.submittedTitle": "Assignment submitted",
  "classroom.startFailedTitle": "Could not open the assignment",
  "classroom.startFailedBody":
    "Try opening the starter again. If it still fails, use Recovery to download a backup.",
  "classroom.checkUnavailableTitle": "Could not check this project",
  "classroom.checkUnavailableBody":
    "Your project is still available. Try the visible tests again, or open the project to review it.",
  "classroom.saveFailedTitle": "Could not save your evidence",
  "classroom.saveFailedBody": "Keep this page open and try again before leaving.",
  "classroom.nextTestHint": "Next: run the visible tests on your saved circuit.",
  "classroom.nextExplanationHint": "Next: explain your design before submitting.",
  "classroom.readyHint": "Your evidence is ready. Submit when you are happy with your work.",
  "classroom.attemptLimitHint": "No submission attempts remain for this assignment.",
  "quiz.assignmentUnavailableTitle": "This assignment is not available",
  "quiz.assignmentUnavailableBody":
    "Check the assignment link or open the introductory Classroom task.",
  "quiz.openIntroAssignment": "Open the introductory assignment",
  "settings.languageDisplay": "Language and display",
  "settings.backupsData": "Backups and saved data",
  "settings.privacyLocal":
    "Crash notes stay on this device. Nothing is uploaded unless you share it.",
  "settings.restoringBackup": "Restoring backup…",
  "settings.aboutPrivacy": "About and privacy",
  "debug.signalsEmpty":
    "Run or step the circuit to discover signals. Choose a signal to explain its value.",
  "debug.showAllDiagnostics": "Show all {n} diagnostics",
  "debug.showFewerDiagnostics": "Show fewer diagnostics",
  "debug.waveSummary": "Showing {shown} of {total} samples · {signals} of {totalSignals} signals",
  "debug.waveMissing": "Not recorded in this sample",
  "history.emptyHint":
    "Give this circuit a name above, then save a version you can compare or restore.",
  "share.saveImage": "Save a circuit image",
  "share.imageHint":
    "Save the current canvas view as a picture, or copy an editable snapshot of this circuit.",
  "share.snapshotHint":
    "Editable circuit files include linked chips. A full backup preserves every project and sheet.",
  "share.openRecovery": "Back up a project",
  "share.saveSnapshot": "Save editable circuit (.json)",
  "share.openSnapshot": "Open editable circuit (.json)…",
  "share.openSnapshotHint":
    "Replaces this circuit with a saved file. Undo restores your previous circuit.",
  "share.openSnapshotFailed":
    "Could not open the circuit file. Try again or check the file format.",
  "status.saveFailed": "Could not save the file. Your project is still available on this device.",
  "status.modulesMissing":
    "This circuit needs linked modules that are not in this project. Restore the full project backup instead. Your current work is unchanged.",
  "share.summaryHint":
    "A text summary describes this circuit. Your saved project stays on this device.",
  "share.copyFailed": "Could not copy. Try again, or save an image instead.",
  "share.copying": "Copying…",
  "share.systemFailed": "Could not open sharing. Try copying a summary or saving an image.",
  "palette.clearSearch": "Clear search",
  "palette.searchResults": "Search results",
  "palette.results": "{n} parts found",
  "palette.keyboardChoice": "{name} · Enter to place",
  "classroom.submissionBlockedTitle": "Submission blocked",
  "classroom.submissionSaved":
    "Assignment submitted locally. Your evidence is saved with this project.",
  "classroom.guidanceGoal":
    "Build the assigned behavior in the starter project, then prove it with the visible vectors.",
  "classroom.guidanceBlurb":
    "The assignment never draws from the practice bank. Tests read the project you opened and saved.",
  "classroom.integrityNote":
    "Local evidence includes the project snapshot and its deterministic test run.",
  "welcome.tipShort": "Guidance stays beside the canvas while you work.",
  "welcome.enter": `Enter ${playerBrand("en").name} · Living Device`,
  "welcome.startCert": "Start your first build",
  "home.welcomeAria": `Welcome to ${playerBrand("en").name}`,
  "home.hero1": "Shape live signals",
  "home.hero2": "Build, observe, add demand, redesign, then Make Chip to scale.",
  "home.hero3": "Grow lamps into real computers.",
  "home.lede":
    "Build a working circuit, observe it on the Living Device, add demand, redesign, then Make Chip to scale.",
  "home.how1": "1 · Build a circuit and watch its signals change.",
  "home.how2": "2 · Test your ideas, then turn up demand when you’re ready.",
  "home.how3": "3 · Turn a working circuit into a reusable chip.",
  "home.loopTipGoal": "Build → observe → demand → redesign → Make Chip → scale",
  "home.loopTipBlurb":
    "Build and observe the Living Device, Predict and Test, add demand, redesign, then Make Chip to scale.",
  "home.loopTipSupport": "Open Play help",
  "home.examTip":
    "Law: pass is retrieval, not a coach speedrun. Closed-book Gate-1 exam. Practice weak domains first — pass is retrieval, not a coach speedrun. Living Device labs stay open for rebuilds · Support FAQ.",
  "home.examTipSupport": "Support FAQ · exam on Living Device",
  "home.delayedTip":
    "Law: spaced check proves retention. Spaced check — wait the timer. MIT mastery is what sticks after a night on Living Device, not what you crammed. Support FAQ if the wait feels empty.",
  "home.delayedTipSupport":
    "Law: delayed retrieval is spaced mastery on Living Device. Support FAQ · delayed retrieval on Living Device.",
  "mission.blueprintTipGoal":
    "Law: static cert writes the rule; lamps stay dark until Submit. Static cert — write the rule · Living Device stays dark until Submit.",
  "toast.stageGateGoal":
    "Law: stage gate clear keeps labs open. Stage gate cleared · Living Device labs stay open.",
  "toast.stageUnlocksLabel":
    "Law: unlocked stages are path depth on honest lamps. Unlocked on Living Device path.",
  "glossary.tip":
    "Hover a term for the MIT definition. Glossary is lookup, not a substitute for predicting the row on Living Device.",
  "glossary.tipSupport": "Support FAQ · lab glossary on Living Device",
  "chrome.keyboardTipBlurb":
    "V selects · H pans · W connects · R rotates · ⌘/Ctrl Enter tests · ? opens shortcuts.",
  "chrome.keyboardTipSupport": "Support FAQ · keyboard loop on Living Device",
  "chrome.controllerTipBlurb":
    "Law: Living Device is top-right; softlock has a FAQ. Shown once per profile on first pad connect. Living Device is top-right. Softlock? Support FAQ → Deck/softlock.",
  "chrome.steamInputMap":
    "Law: factory loop is top-right. Map face buttons in Steam Input. Living Device is top-right — Demand Dial + Make Chip seal the factory loop.",
  "chrome.controllerTipSupport":
    "Law: Support FAQ covers controller map on Living Device. Support FAQ · controller on Living Device",
  "pause.tipGoal": "Play loop · build → observe → demand → redesign → Make Chip → scale",
  "quit.tipGoal": "Chips and progress stay on this device · Living Device local-first",
  "quit.tipBlurb":
    "Local autosave keeps the project and sealed chips. Download a backup in Settings before you wipe a profile. Living Device spine travels with the file — Support FAQ if progress vanishes.",
  "quit.tipSupport":
    "Law: quit safely keeps Living Device progress local. Support FAQ · quit safely on Living Device.",
  "fail.predictTipBlurb":
    "Law: lock the forecast before the build. Predict first — then build. Living Device will mirror your forecast. {blurb}",
  "fail.notTipSupport": "Support FAQ · Test fail on Living Device",
  "fail.predictTipSupport": "Support FAQ · predict lock on Living Device",
  "freePlay.tipBlurb":
    "Truth tables, budgets, hierarchy, and Predict→test still apply on Living Device. Free play is not ignore-the-rules mode — build your own machine under the same physics. Stuck? Support FAQ.",
  "freePlay.tipSupport": "Support FAQ · free play on Living Device",
  "spine.tipGoal": "Spine first on Living Device, electives second",
  "related.lockTip":
    "Dimmed related chips stay locked on purpose — hover or click for the stage gate reason. Living Device path stays honest.",
  "mission.relatedSupport":
    "Law: related labs deepen the same Living Device law. Support FAQ · related labs on Living Device.",
  "seq.tip":
    "Sequential tip: one engine across time on Living Device — edges change state; levels between edges hold.",
  "seq.tipSupport": "Support FAQ · sequential edges on Living Device",
  "status.edgeStepSupport": "Understand clock timing",
  "arch.tipGoal": "Start with a working example.",
  "why.emptyTip": "Run or step the circuit, then select a signal to trace its inputs and drivers.",
  "why.emptySupport": "Signal inspection help",
  "exam.delayedTipGoal":
    "Law: spaced retrieval is the exam — fabric offline on purpose. Spaced retrieval is the exam · Living Device offline on purpose.",
  "volt.tipGoal":
    "Law: valid levels are rails, not ideal symbols. Valid levels ≠ ideal 0/1 · Living Device rails.",
  "volt.tipBlurb":
    "Law: sweep Vin; noise margins name the valid window. Sweep Vin on Living Device depth. Watch Vout, noise margins, and which FET path is on. Read the static CMOS stack before you trust a digital 0/1.",
  "volt.panelSupport": "Open voltage help",
  "quiz.modeExamGoal":
    "Law: closed-book exam — Living Device offline on purpose. Closed-book Gate-1 exam · Living Device offline on purpose.",
  "quiz.modeExamBlurb":
    "Law: closed-book reason, then submit. No board peek. Reason from truth tables and timing, then submit under the clock. Living Device labs reopen after.",
  "quiz.modeDelayedGoal":
    "Law: spaced retrieval — Living Device offline on purpose. Spaced retrieval check · Living Device offline on purpose.",
  "quiz.modePracticeWeakGoal":
    "Law: practice weak domains, then rebuild on lamps. Practice weak domains · Living Device rebuild next.",
  "quiz.modePracticeGoal":
    "Law: open practice; labs stay the honesty check. Open practice · Living Device labs stay the honesty check.",
  "exam.tipPracticeGoal": "Practice = diagnose weak domains · rebuild on Living Device",
  "exam.tipExamGoal":
    "Law: closed-book exam is commit under time — fabric offline on purpose. Closed-book exam = commit under time · Living Device offline on purpose.",
  "exam.panelSupport": "Open exam help",
  "exam.tipExamBlurb":
    "Law: no board peek — reason from truth tables, timing, encoding. No board peek. Reason from first principles — truth tables, timing, and encoding — then submit. Living Device stays offline on purpose.",
  "exam.resultFailGoal":
    "Law: fail is a map, not a wall — labs stay open. Fail is a map, not a wall · Living Device labs stay open.",
  "layers.tip":
    "Ghost other layers to focus a bus slice on Living Device. Layers organize drawing — they do not change simulation connectivity.",
  "layers.tipSupport": "Support FAQ · floors on Living Device",
  "module.tip":
    "Hierarchy path — use Up to leave a black-box chip. Make Chip on working slices early (MIT abstraction). Living Device stays one machine.",
  "module.tipSupport": "Support FAQ · chip hierarchy on Living Device",
  "debug.tip": "Select a signal to trace its drivers and understand its value.",
  "debug.supportFaq": "Debugging help",
  "debug.supportFaqShort": "Debugger help",
  "cmos.forgeTip":
    "Law: pMOS up, nMOS down — never both hard-on. Complementary CMOS on Living Device depth: pMOS pulls up, nMOS pulls down — never leave both hard-on (fight = X). Support FAQ · CMOS depth.",
  "cmos.forgeSupport": "Support FAQ · CMOS depth on Living Device",
  "cmos.networkTip":
    "Law: VDD top, GND bottom; Y fights if both paths on. Living Device teaching schematic: VDD top, GND bottom. pMOS above, nMOS below. Y fights if both paths hard-on — that is X, not a legal level.",
  "cmos.networkSupport": "Support FAQ · CMOS teaching schematic on Living Device",
  "dock.clearedTip":
    "Try explaining why it works. You can keep experimenting or make a reusable chip before continuing.",
  "dock.clearedSupport": "Help with next steps",
  "budget.failTipGoal": "Stay under budget on Living Device — place the taught part",
  "budget.failTipBlurb":
    "MIT constraint on Living Device: correct and cheap. Delete spare gates, then retest.",
  "budget.failTipSupport": "Support FAQ · budget wall on Living Device",
  "hierarchy.tipBlurb":
    "Hierarchy on Living Device — Make Chip a working slice into a black box (MIT abstraction), then keep building the fabric when you want width. Up returns to the parent board.",
  "hierarchy.tipSupport": "Support FAQ · hierarchy on Living Device",
  "ghost.tipGoal": "Ghost cost — preview before place · Living Device bill",
  "ghost.tipBlurb":
    "Preview the bill before you place. MIT designs count gates early. Living Device will charge every gate under demand.",
  "width.tipBlurb":
    "Law: seal one bit-slice, stamp width, chain carry. Width wall — Make Chip a bit-slice, stamp width, then chain carry on Living Device. Support FAQ · hierarchy.",
  "ghost.tipSupport": "Support FAQ · ghost bill on Living Device",
  "width.tipSupport": "Support FAQ · width wall on Living Device",
  "research.lockTipGoal": "Prerequisites",
  "stage.requiredTip":
    "Law: required chips open labs; electives wait — lamps still decide unlock. Tap a chip to open that lab on Living Device. Stage unlock waits on these — electives (hazards, buses, Mealy/Moore, predict) can wait.",
  "stage.requiredSupport":
    "Law: required stage labs are honesty gates on Living Device. Support FAQ · required stage labs on Living Device.",
  "stage.labCoachSupport":
    "Law: stage coach points at Support FAQ on Living Device. Support FAQ · stage coach on Living Device.",
  "stage.narrativeSupport":
    "Law: stage story is MIT path narrative on Living Device. Support FAQ · stage story on Living Device.",
  "analytics.tip":
    "Law: local telemetry only — nothing uploads; softlocks stay on device. Local telemetry only — playtime, clears, crashes on this device. Nothing uploads. Softlocks? Home Support FAQ · Living Device stays local.",
  "analytics.supportFaq": "Support FAQ · analytics on Living Device",
  "analytics.crashLogTip":
    "Law: crash log is on-device only — softlock rescue via Support FAQ. On-device ring buffer. Share only if you file a bug. Softlock rescue: Home/Settings → Support FAQ · Living Device stays local.",
  "analytics.crashSupport": "Support FAQ · crash log on Living Device",
  "home.steamLabel": "STEAM",
  "home.steamSoon": "Steam page soon · Living Device playable now",
  "home.feat1t":
    "Law: living signal factory is lamp honesty on fabric. Living signal factory · Living Device.",
  "home.feat2t": "Make Chip automation · Living Device",
  "home.feat3t": "Studio + Academy + Steam · one Living Device",
  "home.feat3b":
    "Law: zen factory by default; closed-tool readiness is optional. Zen factory play by default; optional closed-tool MIT-aligned readiness; offline desktop saves on Living Device.",
  "home.stageCaption": "Same circuit · Design + test",
  "home.syllabusTitle":
    "Law: four-week plan rides the Living Device spine. Four-week Gate 1 plan · Living Device spine.",
  "home.pathsTitle":
    "Law: architecture paths are factory depth choices. Architecture paths · Living Device factory.",
  "home.studioTime": "Studio time ·",
  "home.backupTitle": "Back up or restore progress",
  "home.backupExport": "Download backup…",
  "home.backupImport": "Restore backup…",
  "home.startGate1": "Start Gate-1 certification",
  "home.certProgress":
    "Law: cert progress counts spine capsules on Living Device. Progress {done}/{total} · Living Device spine.",
  "home.pathLabName": "Lab {short}",
  "home.pathDifficultyLabel":
    "Law: path difficulty is depth; Living Device demand stays the honesty check. Path difficulty · Living Device demand stays the honesty check.",
  "home.certificationProject": "Certification",
  "home.untitledProject": "Untitled project",
  "home.pathGatesSuffix": "Law: gates suffix is path pressure on fabric. · gates on Living Device",
  "home.gate1Exam":
    "Law: timed exam keeps Living Device offline during closed book. Gate 1 timed exam · Living Device offline during closed book.",
  "home.gate1ExamPassed":
    "Law: exam pass still uses labs as honesty check. Gate 1 timed exam · passed · Living Device lab paths still the honesty check.",
  "home.foundryBasics": `Law: ${playerBrand("en").name} basics start on Living Device factory lamps. ${playerBrand("en").name} basics · Living Device factory.`,
  "analytics.title": "Analytics · Living Device",
  "analytics.crashes": "Local crash log · Living Device",
  "analytics.noCrashes": "No crashes recorded on Living Device.",
  "analytics.placed":
    "Law: placed count is fabric construction activity. Components placed · Living Device.",
  "analytics.placeHint":
    "Law: place parts to populate fabric lamps. Place parts to populate Living Device.",
  "analytics.activity": "Recent activity · Living Device",
  "analytics.noActivity": "No activity yet on Living Device.",
  "analytics.heading": "Analytics · Living Device",
  "analytics.studioLabel": "Studio · Living Device",
  "analytics.sub":
    "Local-only event summary for this browser profile on Living Device (Steam QA — nothing uploaded).",
  "analytics.home": "Home · Living Device",
  "analytics.clear": "Clear · Living Device",
  "analytics.refresh": "Refresh · Living Device",
  "analytics.sim": "Law: simulation analytics track fabric runs. Simulation · Living Device.",
  "analytics.runs": "Runs · Living Device",
  "analytics.avgDeltas": "Avg deltas · Living Device",
  "analytics.comments": "Comments · Living Device",
  "analytics.crashHint":
    "Ring buffer for Steam diagnostics on Living Device (desktop also writes userData/crashes.jsonl).",
  "analytics.studioTime": "studio time · Living Device",
  "analytics.missionsCleared":
    "Law: clears are laws that held on lamps. Missions cleared · Living Device.",
  "analytics.achievements": "achievements · Living Device",
  "quiz.examTitle": "Gate 1 timed exam",
  "quiz.delayedTitle": "Delayed review",
  "quiz.practiceTitle": "Practice",
  "quiz.focusing":
    "Law: focus domains, then rebuild on lamps. Focusing: {domains} · then Living Device labs.",
  "quiz.practiceWeakTitle":
    "Law: weak-domain practice, then Living Device rebuild. Practice · weak domains · Living Device rebuild next.",
  "quiz.disclaimer":
    "Law: not official MIT questions — keyword/phrase auto-grade is practice feedback, not a human-proctored score. Not official MIT exam questions — mastery practice aligned with public 6.1910-style topics. Living Device labs stay the honesty path. Support FAQ · MIT.",
  "quiz.foundry": `${playerBrand("en").name} · Living Device`,
  "quiz.closedTool": "Closed-tool: no sim, forge, or AI.",
  "quiz.itemProgress": "Item {n} / {total} · {domain}",
  "quiz.newForm": "Start a new form",
  "quiz.timeRemaining": "Time remaining: {t}",
  "quiz.draftRestored": "Draft restored with your answers and remaining time.",
  "quiz.submit": "Submit answers",
  "quiz.answerRequired": "Write an answer to continue.",
  "quiz.retry": "Retry exam",
  "quiz.practiceWeak": "Practice weak areas",
  "quiz.passBadge": "PASS",
  "quiz.notYetBadge": "NOT YET",
  "quiz.overallNeed":
    "Law: score floors still leave lab cert as path unlock. Overall {pct}% (need {need}%, domain floor {floor}%) · Living Device lab cert still unlocks paths.",
  "quiz.weakDomains": "Weak domains: {list} · rebuild on Living Device",
  "exam.rebuildLabsBlurb":
    "Law: quiz names the gap; lamps prove the rebuild — multi-lab handoff per domain. Quiz practice names the gap; Living Device lamps prove the rebuild. Open the living primary, then specialty electives (static/dynamic hazards, tri-state/open-drain, Mealy/Moore, branch-predict) when listed. Predict, Test structure, then Why.",
  "exam.rebuildLabCta": "Open {lab} · {kind}",
  "exam.rebuildKindPredict": "predict desk",
  "exam.rebuildKindBlueprint": "closed-tool desk",
  "exam.rebuildKindLiving": "living board",
  "exam.rebuildLabsGoal": "Rebuild weak domains",
  "home.rebuildLabProject":
    "Law: rebuild named lab on lamps — living board or closed-tool specialty desk. Rebuild · {lab} · Living Device.",
  "quiz.readinessBadgeSaved": "Readiness badge saved",
  "quiz.rowOk": "ok · Living Device",
  "quiz.rowWeak": "weak · re-light Living Device",
  "quiz.home": "Home · Living Device spine",
  "quiz.supportTipGoal":
    "Law: Why on the board, then FAQ. Stuck after a fail? · Why on Living Device, then Support FAQ",
  "quiz.modeSupport":
    "Law: Support FAQ names quiz modes on Living Device. Support FAQ · quiz modes on Living Device.",
  "quiz.sessionComplete": "Review complete",
  "quiz.nextReview": "Next review: {date} ({days}d)",
  "quiz.delayedRemaining":
    "Law: timer until delayed battery unlocks. {time} remaining · Living Device.",
  "quiz.notYet": "Not yet — review weak domains first.",
  "quiz.priorPass": "Previous pass saved",
  "quiz.finishCertFirst":
    "Law: finish certification spine before exam badge chase. Finish certification first · Living Device spine before exam.",
  "quiz.retakeMastery": "Retake for mastery",
  "quiz.reasoning": "Explain your reasoning…",
  "quiz.readinessDisclaimer":
    "Law: internal readiness only — not MIT credit; lab cert is honesty. Internal readiness only — not MIT credit. Living Device lab cert is the honesty path.",
  "clear.nextMission":
    "Law: next mission still enforces physics on lamps. Next mission · keep Living Device growing.",
  "clear.keepReviewing":
    "Law: keep reviewing lamps before Next — law still holds only if fabric does. Keep reviewing Living Device lamps.",
  "clear.missionCleared":
    "Law: mission clear means the law held on lamps. MISSION CLEARED · Living Device held the law.",
  "clear.kicker":
    "Law: mission cleared means the law held on lamps. MISSION CLEARED · Living Device.",
  "clear.nextUp": "Next up on Living Device:",
  "clear.certPickPath":
    "Law: cert complete unlocks architecture depth — lamps still decide. Certification complete — pick an architecture path below · Living Device factory continues.",
  "clear.whyHolds": "Law: clear why is the law that held on lamps. Why it holds on Living Device.",
  "clear.nextLabStep":
    "Law: next lab step is the next honesty checkpoint. Next lab step · Living Device.",
  "clear.nextLabBeat":
    "Law: next beat is the next honesty checkpoint. Next · beat {beat}/{beats}{theme} · Living Device.",
  "clear.nextMissionBtn":
    "Law: next mission after clear still enforces physics. Next mission · Living Device.",
  "clear.certComplete":
    "Law: cert complete unlocks deeper paths — honesty engine unchanged. Certification complete · Living Device unlocked deeper paths.",
  "mission.ownership":
    "Law: ownership frontier is hierarchy on fabric. Ownership frontier · Living Device hierarchy.",
  "mission.ownershipSupport":
    "Law: ownership frontier is seal-once stamp-width on Living Device. Support FAQ · ownership frontier on Living Device.",
  "mission.ownedBorrowed": "Owned {owned}/{total} · borrowed {borrowed} · Living Device fabric",
  "mission.lockPredict":
    "Law: lock prediction before Test watches lamps. Lock prediction · then watch Living Device.",
  "mission.testStructure":
    "Law: Test structure compares against lamps. Test structure · Living Device.",
  "mission.fillNotes":
    "Law: fill notes to defend the path on lamps. Fill teaching notes · defend the Living Device path.",
  "mission.submitStatic":
    "Law: submit static answer, then defend on lamps. Submit static answer · defend Living Device path.",
  "mission.predLocked":
    "Law: commit-then-verify. Prediction locked · Living Device mirrors after Test.",
  "mission.predictBefore":
    "Law: Predict before Test. Predict before test — Living Device mirrors after lock.",
  "mission.predCommitVerify":
    "Law: MIT-style commit-then-verify. Name each output bit for the first stimulus, then lock before Test on Living Device.",
  "mission.predSupport":
    "Law: Predict before Test on Living Device. Support FAQ · Predict before Test on Living Device",
  "mission.failCoachSupport":
    "Law: fail coach names the next Living Device rebuild. Support FAQ · fail coach on Living Device.",
  "mission.certCount":
    "Law: cert count tracks spine capsules on Living Device. Cert {done}/{total} · Living Device spine.",
  "coach.stepPredict": "Law: Predict first closes the honesty loop. 1. Predict · Living Device.",
  "coach.stepToggle": "Law: toggle inputs and watch lamps. 2. Toggle A · watch Living Device.",
  "coach.clickToWire":
    "Law: lamps need a continuous path. Click pins to wire · Living Device lamps need a path.",
  "exam.readyLabel":
    "Law: exam readiness is internal; lab cert unlocks paths. Exam readiness (internal) · Living Device honesty path is lab cert.",
  "exam.readinessSupport":
    "Law: exam readiness is rebuild path, not a wall. Support FAQ · exam readiness on Living Device.",
  "exam.badgeOnFile":
    "Law: exam badge is on file; lab cert still unlocks paths. Exam badge on file · Living Device lab cert still unlocks paths.",
  "exam.takeGate1":
    "Law: Gate 1 exam is optional; labs stay open either way. Optional: Take Gate 1 exam · Living Device labs stay open.",
  "coach.missionFallback": "mission",
  "toolbar.testStructure": "Test structure · Living Device",
  "mission.desireLabel": "Desire · Living Device goal",
  "mission.centerCoach":
    "Law: center button is commit-then-verify in one step. Center button locks Y and builds the gate — MIT commit-then-verify in one step. Living Device lamps still decide.",
  "mission.scaffoldSupport":
    "Law: scaffold level is Living Device honesty mode. Support FAQ · scaffold on Living Device.",
  "mission.predictHelp":
    "Law: MIT-style commit-then-verify — name bits, lock, watch lamps. MIT-style commit-then-verify: name each output bit for the first stimulus, lock, then watch Living Device lamps before Test structure.",
  "mission.capsules": "Law: capsules are path units on fabric. Capsules · Living Device path.",
  "rail.certPath": "Law: cert path is the Gate-1 spine on fabric. Cert path · Living Device.",
  "rail.oneCapsule":
    "Law: one capsule at a time — finish center coach; Living Device mirrors the board. One capsule at a time — finish the center coach. Living Device mirrors the board. Open Details only when you need depth.",
  "rail.compactSupport":
    "Law: compact rail keeps Living Device chrome calm. Support FAQ · compact rail on Living Device.",
  "rail.less": "Less · Living Device rail",
  "rail.details": "Details · Living Device",
  "coach.firstHour":
    "Law: first hour is place → wire → predict → test. First hour · Living Device.",
  "mission.signalFoundry": `Law: ${playerBrand("en").name} is the Living Device lab brand. ${playerBrand("en").name} · Living Device lab.`,
  "mission.searchLabs": "Search labs · Living Device",
  "mission.searchLabsPh": "Search labs (archive)… · Living Device",
  "mission.labBeat":
    "Law: lab beat is the current honesty checkpoint. Beat {beat}/{beats}{theme} · Living Device.",
  "spine.finishGate1": "Cert {done}/{total} · finish Gate-1 before lab stages on Living Device",
  "spine.stagesComplete": "Cert {done}/{total} · Stages complete · Living Device fabric holds",
  "spine.stageLine":
    "Cert {done}/{total} · Stage {index}/{stages} · {reqDone}/{reqTotal} required · Living Device path",
  "mission.scaffoldLiving": "Living Device fabric",
  "mission.scaffoldBlueprint":
    "Law: blueprint plans before fabric edits. Blueprint · plan before Living Device.",
  "tab.design": "Design",
  "tab.code": "Code",
  "tab.why": "Debug",
  "tab.tree": "Research",
  "rail.oneCapsuleShort": "One capsule at a time — finish the center coach.",
  "tab.share": "Share",
  "palette.search": "Search components…",
  "palette.searchLabel": "Find a part",
  "palette.searchHint": "/ or P · Enter",
  "palette.chooseAction": "Choose a part, or drag it directly onto the board.",
  "palette.placeAction": "Click the board to place {name} once. Shift-click to keep placing.",
  "palette.dragHelp": "Click to arm, press Enter to choose, or drag this part onto the board.",
  "cmd.editProperties": "Edit selected properties",
  "cmd.makeChip": "Make Chip from selection",
  "cmd.enterModule": "Enter selected module",
  "cmd.exitModule": "Exit to parent module",
  "cmd.openLayers": "Open object tree",
  "cmd.toggleInput": "Toggle selected input",
  "cmd.stepClock": "Step clock edge",
  "palette.supportFaq": "Support FAQ · palette on Living Device",
  "palette.tip":
    "Search places parts on Living Device — I/O first, then gates, then wire (W). Softlock? Support FAQ.",
  "palette.recents": "Recents · Living Device",
  "palette.basics": "Basics · Living Device first light",
  "palette.fullCatalog": "searches full Living Device catalog",
  "palette.noMatches": "No components match “{query}”",
  "palette.noMatchesBody": "Try a shorter term or clear the search (Esc).",
  "palette.recommended": "Recommended next · mission",
  "palette.neededNow": "Needed now",
  "status.paletteDropPlaced": "Placed {name}. Properties are open.",
  "arrange.rotateCw": "Rotate 90° clockwise",
  "arrange.rotateCcw": "Rotate 90° counter-clockwise",
  "arrange.flipH": "Flip horizontally",
  "arrange.flipV": "Flip vertically",
  "arrange.snapToGrid": "Snap to grid",
  "arrange.bringToFront": "Bring to front",
  "arrange.sendToBack": "Send to back",
  "status.place": "Law: place arms the part on fabric. Place {name} · Living Device fabric.",
  "status.hierarchySupportFaq":
    "Law: hierarchy is seal-once stamp-width on Living Device. Support FAQ · hierarchy on Living Device.",
  "status.placeClockRegister":
    "Law: edge needs a clock. Place C-CLOCK then a register · Living Device needs the edge.",
  "status.armedModule":
    "Law: stamp places sealed width. Stamp armed · {ref} — click the board (Living Device fabric). Esc cancels.",
  "status.armModule":
    "Law: arm stamp prepares sealed module for fabric. Arm stamp · {ref} → Living Device.",
  "status.moduleName": "Chip {n} · Living Device module",
  "status.addClock": "Add clock",
  "status.ready": "Ready · Living Device idle",
  "status.stampWidth":
    "Law: width comes from Make Chip stamps. Stamp width · Make Chip on Living Device.",
  "status.wallMeterSupport":
    "Law: width wall invites Make Chip on Living Device. Support FAQ · width / Make Chip on Living Device.",
  "status.clockTreeEmpty":
    "Law: edge needs a clock tree. Clock tree empty — place a clock and FF/register cells first · Living Device needs an edge.",
  "status.clockTreeDone":
    "Law: one edge samples all leaves. Clock tree · {n} branch(es) routed — verify one edge samples all leaves on Living Device.",
  "status.focusOn": "Focus · Living Device selection",
  "status.ghostKicker": "Ghost · AI preview on Living Device",
  "status.runStarlarkNamed": "Run {name} · Living Device generator",
  "status.fullCircuitExport":
    "Law: full export is a local netlist snapshot. Full circuit export… · Living Device netlist snapshot.",
  "status.copyBluespecFsm": "Copy state-machine HDL",
  "status.copyVerilogStructural": "Copy Verilog",
  "status.failingVectorRow":
    "Law: fail rows are lamp truth. Failing vector · row {n} · Living Device lamps.",
  "status.mismatchedOuts":
    "Law: mismatch names the miss. Mismatched: {outs} · Living Device shows the miss.",
  "status.failWaveSupport":
    "Law: one failing vector teaches — Why on Living Device. Support FAQ · failing vector on Living Device.",
  "status.pocketModulesTitle": "Pocket chips (SoC) · Living Device hierarchy",
  "status.pocketSupport":
    "Law: pocket modules stay on Living Device fabric. Support FAQ · pocket modules on Living Device.",
  "status.propsEmptyHdl":
    "Law: one part, one structural stub. Select a single part to view a structural stub of its ports (live net names when wired). HDL follows Living Device wiring.",
  "code.supportFaq": "About code formats",
  "status.edgeStepBtn": "Step clock",
  "status.seqCoachTitle": "Clock & timing",
  "play.scoreMachine.continue": "Continue: {title}",
  "hud.delayScore": "Delay score",
  "hud.simTime": "Sim time",
  "hud.metrics": "Metrics",
  "hud.checkFailed": "Test failed",
  "hud.buildRequired": "Build requirement",
  "status.clockSetup": "Clock setup & help",
  "status.traceRestartTip":
    "Clear the trace and sample the current state without changing the clock.",
  "status.moreCircuitTools": "More circuit tools",
  "status.backToClock": "Back to clock",
  "status.seqCoachSupport": "Troubleshoot this circuit",
  "status.seqEdgeOpen":
    "Law: setup before rise, hold after. Seq lab: {title} · press Edge step so Living Device samples D→Q (setup before rise, hold after).",
  "status.failLampsSelected":
    "Law: reverse from failing lamps. Failing lamps selected on Living Device · compare vector chips, then Why.",
  "status.edgeStepTip":
    "Each click toggles the clock. Rising edges capture the next state; falling edges hold it.",
  "status.edgeStepAria": "Step clock edge",
  "status.makeChipArmedStamp":
    "Law: seal arms stamp for width. Make Chip · {name} sealed and armed — click Living Device board to stamp width.",
  "status.foldedPorts":
    "Law: ports are the contract. Make Chip · sealed {name} — {n} ports promoted · stamp, wire, or open guts on Living Device.",
  "status.foldedOpen":
    "Law: sealed chip is reusable. Make Chip · sealed {name} — stamp into Living Device or double-click guts.",
  "status.waveIdle": "No samples yet",
  "status.focusFull": "Full board · Living Device",
  "status.foundryInvTitle":
    "Law: inventory stamps sealed chips. Chips — click to stamp into Living Device.",
  "status.foundryStampTitle":
    "Law: foundry stamp puts sealed chip on fabric. Stamp {name} into Living Device.",
  "status.foundryInvHint":
    "Law: latest seal arms stamp. After Make Chip, the latest seal arms automatically. Click the board to stamp copies into the Living Device fabric.",
  "status.foundryInvSupport":
    "Law: Make Chip / stamp is hierarchy on Living Device. Support FAQ · Make Chip / stamp on Living Device.",
  "status.edgeRise":
    "Law: Q⁺ = D on 0→1. Edge step · rising 0→1 — sample D into Q on registers · Living Device Q updates.",
  "status.edgeFall":
    "Law: hold on 1→0. Edge step · falling 1→0 — hold path; next rise samples · Living Device Q holds.",
  "status.edgeHold":
    "Law: no edge, no sample. Edge step · no transition — toggle again for a clean edge · Living Device waits.",
  "status.stampNoBoard":
    "Law: stamps need an open fabric. Open a circuit board first — stamps land on Living Device fabric.",
  "status.stampNeedFold":
    "Law: seal before stamp. Stamp needs a sealed chip — Make Chip first, then stamp from inventory on Living Device.",
  "status.chainNeedStamps":
    "Law: place stamps before chain. No chain links placed — stamp chips in a row on Living Device fabric first.",
  "coach.seq.dMatchesQ":
    "Law: Q⁺ = D on rising CLK. D already matches Q — next rise is a quiet hold on Living Device lamps.",
  "coach.seq.dDiffersQ":
    "Law: Q⁺ = D on rising CLK. D differs from Q — next rising edge will sample the new D into Q on Living Device.",
  "status.chainWidth": "Law: chain widens the path on fabric. Chain · widen Living Device path.",
  "coach.rule.seqEdge":
    "Law: only the rising edge samples. Level while high does not keep tracking D — Living Device Q freezes between edges.",
  "status.simIdle": "Law: Run lights the lamps. Sim idle — Run to light Living Device lamps.",
  "status.simFrozenNote":
    "Law: frozen sim needs a fresh Run. Sim frozen — Run again to refresh Living Device.",
  "status.clockTree": "Connect clock",
  "status.settledDeltas": "Settled · {n}Δ · Living Device stable",
  "status.oscillationDeltas":
    "Law: oscillation is thrash, not settle. Oscillation · {n}Δ · Living Device thrash.",
  "status.placeQ": "Law: Q places the next part on the path. Place {name} (Q) · Living Device.",
  "aria.designPanel": "Design",
  "rail.shapes": "Parts",
  "rail.layers": "Layers",
  "rail.history": "History",
  "chrome.theme": "Theme · Living Device",
  "chrome.share": "Share · Living Device board",
  "chrome.toggleTheme": "Toggle theme · Living Device",
  "palette.io": "I/O",
  "palette.debug": "Debug",
  "palette.gates": "Gates",
  "palette.arith": "Arithmetic",
  "palette.hdl": "Code",
  "palette.sequential": "Sequential",
  "palette.wiring": "Wiring",
  "palette.memory": "Memory",
  "palette.plexers": "Routing",
  "palette.other": "Other",
  "lens.label": "Lens",
  "lens.why": "Why?",
  "lens.whyTitle": "Explain selected signal causality",
  "lens.vizAria": "Visualization lens",
  "lens.logic_propagation.title": "Signal propagation",
  "lens.logic_propagation.legend": "Causality wavefronts — best for “why did this change?”",
  "lens.teaching_electrons.title": "Teaching electrons",
  "lens.teaching_electrons.legend":
    "Friendly moving dots for intuition. Pedagogical — not particle physics.",
  "lens.power.title": "Power activity",
  "lens.instruction_transaction.title": "Instructions & transactions",
  "lens.instruction_transaction.legend":
    "Architectural tokens (instr, cache line) — clearly not electrons.",
  "lens.conventional_current.title": "Conventional current",
  "lens.conventional_current.legend": "Higher → lower potential when an analog model exists.",
  "lens.voltage.title": "Voltage",
  "lens.voltage.legend": "Net color/pattern as voltage with thresholds.",
  "hud.parts": "Parts",
  "hud.gates": "Gates",
  "hud.area": "Area",
  "hud.coreEfficiency": "Core efficiency",
  "hud.cpiFallbackTitle": "RV32I mini",
  "hud.cpiStall": "{n} stall",
  "hud.cpiStalls": "{n} stalls",
  "hud.cpiStage": "{n} stage",
  "hud.cpiStages": "{n} stages",
  "hud.delay": "Delay",
  "status.whySelect":
    "Law: Why needs a live value. Why? · select a part or run sim first — Living Device must show a value.",
  "status.whyCausal": "Law: Why traces cause to the lamp. Why? · causal explain · Living Device.",
  "status.whyDriver":
    "Law: name the contributing driver. Why driver · {kind} contributes {val} on Living Device.",
  "module.up": "Up · parent Living Device fabric",
  "module.path": "Chip hierarchy · Living Device guts",
  "clear.foldModule": "Make Chip",
  "clear.foldHint":
    "Law: seal/stamp and optional demand after clear — when you want. Seal into a chip, stamp into Living Device fabric, raise demand only when you want more pressure.",
  "clear.tipSupport": "Support FAQ · clear next on Living Device",
  "clear.factoryTipSupport": "Support FAQ · Make Chip on Living Device",
  "clear.explainDeskBlurb":
    "Law: wiring alone is not the whole lab — open blueprint desk. Open the blueprint desk — wiring alone is not the whole Living Device lab.",
  "clear.explainTipSupport": "Support FAQ · explain desk on Living Device",
  "stuck.kicker":
    "Law: three identical fails → rescue, not rage. Travado/stuck kicker · Coach · Restore seed · Mission · lab path beat · Living Device still shows the miss.",
  "stuck.predictTitle":
    "Law: lock prediction before Test. Test blocked {n}× — lock prediction first · Living Device waits.",
  "stuck.failTitle":
    "Law: same miss means change the board, not the toast. Same board failed {n}× · Living Device still shows the miss · Support FAQ.",
  "stuck.oscTitle":
    "Law: oscillation is thrash — break the feedback loop. Oscillation {n}× · Living Device thrashing — break the feedback loop.",
  "stuck.oscNext":
    "Law: break the feedback loop. Kill free-running clocks or ring loops, open Why/Debug on the thrashing net, or restore the seed on Living Device.",
  "stuck.jumpPath":
    "Law: jump path still follows Living Device. Jump lab path · Living Device follows.",
  "stuck.labPath": "Law: lab path is the spine on lamps. Lab path · Living Device spine.",
  "stuck.labPathBeat":
    "Law: MIT lab beat is coach → seed → path. Use the mission coach (one-click textbook/CODE), Restore seed, or Mission path on Living Device.",
  "stuck.dismiss": "Dismiss · back to Living Device",
  "stuck.supportFaq": "Support FAQ · Living Device self-rescue",
  "stuck.notTipSupport": "Support FAQ · stuck coach on Living Device",
  "chrome.notTipPrimarySupport": "Support FAQ · board coach on Living Device",
  "stuck.resetProgress": "Reset learning progress",
  "why.title": "Signal inspector",
  "why.blurb": "Inspect a signal to understand its value.",
  "why.supportFaq": "Debugging help",
  "why.explainSelected": "Explain selection",
  "why.runExplain": "Run and explain",
  "why.empty": "Select a component or signal to see what drives its value.",
  "why.placeholder": "Select a component, then choose Explain selection.",
  "why.thisValue": "Why this value",
  "why.walkIn": "Inspect gate",
  "why.drivers": "Signal drivers",
  "why.drivenHigh":
    "The signal resolves to 1. Inspect its drivers to see how they produce this value.",
  "why.drivenLow":
    "The signal resolves to 0. Inspect its drivers to see how they produce this value.",
  "why.unknown":
    "X means an unknown value; Z means no active driver. Check the signal’s inputs and drivers.",
  "why.statXTip":
    "X: value is unknown. Check for conflicting drivers, unknown inputs, or uninitialized state.",
  "why.statZTip": "Z: no active driver. Inspect the signal’s drivers and enable controls.",
  "why.statX": "X",
  "why.statZ": "Z",
  "why.xzSplitTip":
    "X is an unknown value; Z means no active driver. Select a signal to inspect its cause.",
  "why.xzTipSupport": "Help with X and Z",
  "why.summary": "{name} is {val}. {detail}",
  "empty.noSelection": "Nothing selected",
  "empty.designBody": "Select a component to edit its name, position, and behavior.",
  "empty.designSupport":
    "Law: Support FAQ covers design selection on Living Device. Support FAQ · design selection on Living Device",
  "empty.codeSupport":
    "Law: Support FAQ covers Code empty on Living Device. Support FAQ · Code empty on Living Device",
  "empty.noShapes": "No shapes on Living Device",
  "empty.noShapesBody":
    "Law: place a gate or LED to light fabric. Try AND, LED, or a TTL — light the Living Device.",
  "empty.noPart": "No part selected on Living Device",
  "empty.noPartBody": "Select one Living Device part to view structural HDL.",
  "empty.boardEmpty": "Start your circuit",
  "empty.selectFirst": "Select first part",
  "empty.newBoard": "Untitled circuit",
  "empty.insideChip": "Inside chip",
  "empty.insideChipBlurb":
    "Law: guts edit the black box; Up returns. Build this chip's internals here — Up takes you back to the parent Living Device fabric.",
  "empty.thinkingDesk": "Thinking desk · Living Device plan",
  "research.title": "Research",
  "research.help": "Unlock components and processor examples as you complete projects.",
  "research.crystallized": "Component library",
  "research.foldHint": "Turn a tested selection into a reusable component with Make Chip.",
  "research.status": "Research tree — crystallize unlocks · Living Device factory",
  "arch.title": "System examples",
  "arch.isaFamily": "Instruction set",
  "menu.runSim": "Law: run simulation lights Living Device lamps. Run simulation · Living Device.",
  "menu.mission": "Mission · Living Device",
  "menu.debugger": "Debugger · Living Device",
  "menu.exportVhdl":
    "Law: export VHDL is netlist proof off-device. Export VHDL… · Living Device netlist.",
  "menu.copyVerilog":
    "Law: copy Verilog is netlist snapshot of fabric. Copy Verilog · Living Device netlist.",
  "menu.copyBlif": "Copy BLIF · Living Device",
  "menu.aiAssist": "AI assist · Living Device",
  "menu.saveBlueprint": "Save blueprint · Living Device stress later",
  "menu.foldModule": "Make Chip",
  "menu.achievements": "Achievements · Living Device",
  "menu.settings": "Studio settings… · Living Device",
  "menu.supportFaq": "Support FAQ · Living Device help",
  "menu.checkpoint": "Checkpoint · Living Device",
  "menu.achievementsStatus": "Achievements in Layers panel · Living Device progress",
  "menu.more": "More · Living Device",
  "settings.aria": "Studio settings · Living Device",
  "settings.studio": "Studio · Living Device",
  "settings.title": "Settings · Living Device studio",
  "settings.close": "Close · back to Living Device",
  "settings.closeAria": "Close settings · back to Living Device",
  "settings.web": " · web Living Device",
  "settings.keymap.move": "Move · Living Device",
  "settings.keymap.wire":
    "Law: W arms wire so pins light the fabric. Wire pins / chip ports (W) · light Living Device.",
  "settings.keymap.placeLast":
    "Law: place last repeats the prior part on fabric. Place last · Living Device.",
  "settings.keymap.palette": "Palette search · Living Device parts",
  "settings.keymap.run": "Law: R runs sim and lights lamps. Run sim — light Living Device (R).",
  "settings.keymap.freeze": "Law: freeze holds sim time on fabric. Freeze · Living Device sim.",
  "settings.keymap.undo": "Law: undo is per-user fabric history. Undo · Living Device.",
  "settings.keymap.redo": "Law: redo restores the undone fabric edit. Redo · Living Device.",
  "settings.keymap.test":
    "Law: T runs Test structure against lamps. Test structure — compare to Living Device (T).",
  "settings.keymap.pan": "Law: pan moves the viewport, not nets. Pan · Living Device view.",
  "settings.keymap.cancel": "Cancel/Pause · Living Device freeze",
  "settings.keymap.thisHelp": "This help · Living Device keys",
  "settings.keymap.controller":
    "Controller: use the on-screen tool hints. Keyboard: V Select · H Hand · W Wire · R Rotate.",
  "settings.achievements":
    "Law: achievements settings mirror path mastery. Achievements · Living Device path.",
  "settings.perfMode":
    "Law: fewer animations; lamps still light. Performance mode (fewer animations) · Living Device still lights.",
  "settings.stayOnClear":
    "Law: stay on board to review lamps before Next. Stay on board after mission clear · review Living Device lamps before Next.",
  "settings.reduceMotion":
    "Law: reduce motion; fabric stays calm. Reduce motion (master) · Living Device stays calm; Prefer system setting when available.",
  "settings.deck": "Deck layout (thumb-safe bottom dock · Living Device readable)",
  "settings.cloud":
    "Law: no cloud save — progress is local-first. No cloud save yet — Living Device progress is local to this device. Export a backup before switching machines. Support FAQ · progress.",
  "comment.newDefault": "New comment on Living Device",
  "comment.byAuthor": "Comment by {name} on Living Device",
  "settings.backupOk":
    "Law: backup downloaded — progress is safe locally. Local backup downloaded · Living Device progress safe.",
  "settings.exportBackup":
    "Law: export backup before you switch machines. Export local backup · Living Device progress.",
  "settings.backupFail":
    "Law: backup failed — progress still local. Backup failed · Living Device progress still local.",
  "settings.unmuteSounds": "Unmute sounds · Living Device chimes",
  "settings.muteSounds": "Mute sounds · Living Device still lights",
  "settings.downloadBackup":
    "Law: download backup before you switch machines. Download local backup… · Living Device progress.",
  "share.badge": "share · Living Device",
  "share.panelAria":
    "Law: share/export is Living Device proof off-device. Share and export · Living Device proof.",
  "share.cardLine":
    "Law: share card is Living Device lab proof. {project} · {circuit} — {parts} parts, {wires} wires · Living Device lab · Signal Foundry.",
  "share.quick": "Law: quick share is Living Device lab proof. Quick share · Living Device lab.",
  "share.copyCard":
    "Law: lab card is local proof, not a cloud post. Copy lab card · Living Device proof.",
  "share.copyRemix":
    "Law: remix JSON is a local snapshot, no cloud. Copy remix JSON · local Living Device snapshot (no cloud).",
  "share.copied": "Copied · Living Device",
  "share.export": "Law: export is netlist proof off-device. Export · Living Device netlist.",
  "share.png":
    "Law: PNG carries lamp proof off-device. Download PNG snapshot · Living Device lamps travel with proof.",
  "share.svg":
    "Law: SVG is fabric outline export. Download SVG (vector) · Living Device fabric outline.",
  "share.git":
    "Law: Git folder is deterministic project files. Export Git folder · deterministic Living Device project files (circuit-project.json + circuits/).",
  "share.vhdl":
    "Law: export is structural, not a full sim substitute. Export VHDL · structural netlist from Living Device (not a full sim substitute).",
  "share.verilog":
    "Law: export is structural, not a full sim substitute. Export Verilog · structural netlist from Living Device (not a full sim substitute).",
  "share.circStandard": "Export to Logisim (.circ)",
  "status.logisimStandardExported":
    "Exported {name} for Logisim. Layout and pin names were normalized.",
  "share.circ": "Export a .circ file for reopening here with native layout and wire paths.",
  "share.logisim":
    "Law: Logisim import lands on fabric for Test. Logisim import · Living Device fabric.",
  "share.logisimHelp":
    "Law: every object is classified — nothing silent. Secure .circ scan — every object is classified (exact / equivalent / approximated / opaque / unsupported) on Living Device. Support FAQ · Logisim.",
  "share.logisimSupport": "Support FAQ · Logisim import on Living Device",
  "share.scanning": "Scanning Living Device…",
  "share.importCirc":
    "Law: classify onto fabric, then Test. Import .circ report… · classify onto Living Device fabric.",
  "share.importReport":
    "Law: import report is classification honesty. Import report · Living Device classification.",
  "share.errors": "Law: import errors are classified, not silent. ERRORS · Living Device import.",
  "share.system": "System share · Living Device…",
  "pause.kicker": "Paused · Living Device · Esc/Start",
  "pause.title": "Paused",
  "pause.body": "Resume when you’re ready to continue.",
  "pause.deck": " Deck: Start toggles pause · Living Device loop stays the same.",
  "pause.resume": "Resume · Living Device",
  "pause.supportFaq": "Help",
  "pause.settings": "Settings · Living Device",
  "pause.aria": "Editor paused",
  "banner.offlineAria": "Offline · Living Device local-only",
  "banner.viewerAria":
    "Law: viewer mode is read-only on Living Device. Viewer mode · Living Device read-only.",
  "banner.viewer": "View only — switch role to edit Living Device fabric",
  "banner.viewerStatus": "View only — editing Living Device disabled",
  "banner.viewerNoAccept": "View only — cannot accept proposals onto Living Device",
  "workspace.statusAria": "Workspace status",
  "workspace.loading": "Loading circuit",
  "workspace.saved": "Saved locally",
  "workspace.saving": "Saving locally",
  "workspace.persistenceError": "Could not save this circuit",
  "workspace.retry": "Retry",
  "workspace.retrying": "Trying to save",
  "workspace.offline": "Offline",
  "workspace.backup": "Export backup",
  "workspace.readOnly": "Read only",
  "workspace.largeDocument": "This circuit may feel slower",
  "workspace.enablePerformance": "Keep editing smoothly",
  "collab.title": "Collaboration",
  "collab.state.local": "Local only",
  "collab.state.connecting": "Connecting",
  "collab.state.connected": "Connected",
  "collab.state.reconnecting": "Reconnecting",
  "collab.state.error": "Connection error",
  "collab.server": "Server",
  "collab.displayName": "Display name",
  "collab.guestHint": "A temporary guest identity is created by servers that allow guests.",
  "collab.signedInAs": "Signed in as {name}",
  "collab.create": "Create room",
  "collab.reconnect": "Reconnect",
  "collab.inviteToken": "Invite token",
  "collab.join": "Join room",
  "collab.error": "Collaboration request rejected. Local editing remains available.",
  "collab.room": "Room",
  "collab.role": "Role",
  "collab.role.owner": "Owner",
  "collab.role.editor": "Editor",
  "collab.role.viewer": "Viewer",
  "collab.presence": "People here",
  "collab.inviteEditor": "Invite editor",
  "collab.inviteViewer": "Invite viewer",
  "collab.copyInvite": "Copy invite",
  "collab.revokeInvite": "Revoke",
  "collab.workOffline": "Work offline",
  "collab.leave": "Leave room",
  "collab.identityType": "Identity",
  "collab.guest": "Guest",
  "collab.organization": "Organization",
  "collab.guestLimits": "Guest access expires and may not be recoverable on another device.",
  "collab.presenceCount": "{count} people here",
  "collab.recoverGuest": "Recover guest access",
  "collab.recoveryKey": "Recovery key",
  "collab.recover": "Recover room",
  "collab.exportRecovery": "Export recovery",
  "collab.forgetGuest": "Leave and forget",
  "collab.confirmForget": "Confirm leave & forget",
  "fail.predictFirst":
    "Law: Predict before Test when locked. Predict first — then watch Living Device.",
  "fail.overBudget":
    "Law: budget is real physics. Over budget — remove spare gates before Make Chip seal · Living Device still enforces the limit.",
  "fail.bridgeCollapses":
    "Law: one failing vector is enough. Bridge collapses · check Living Device lamps on the failing vector, then Why.",
  "fail.structureFailed":
    "Law: structure fail is lamp truth, not a scold. Structure failed · Living Device shows the miss.",
  "fail.rebuild":
    "Law: reverse from the bad lamp. Watch Living Device lamps, open Why on the bad net, rebuild the failing cone, re-test structure.",
  "fail.vectorBad": "{out} bad · Living Device",
  "fail.vectorIn": "in {bits} · Living Device",
  "fail.row": "Row {n} · Living Device",
  "home.practiceQuiz":
    "Law: practice quiz; labs stay the honesty check. Open practice quiz · Living Device labs stay the honesty check.",
  "home.timedExam":
    "Law: open timed exam — board offline on purpose. Open Gate 1 timed exam · Living Device offline during closed book.",
  "home.delayedQuiz":
    "Law: delayed retrieval quiz is offline on purpose. Open delayed retrieval quiz · Living Device offline on purpose.",
  "home.steamStore": "Open Steam store · Living Device builds still local",
  "home.steamBrand": "Steam",
  "home.certifyFirst":
    "Law: certify first on the Living Device spine. Certify first → · Living Device spine.",
  "home.recent": "Recent projects",
  "home.enterPath":
    "Law: enter path deepens factory labs — lamps still decide. Enter path → · Living Device factory.",
  "dock.tools": "Tools",
  "dock.assets": "Assets",
  "dock.move": "Move",
  "dock.place": "Place",
  "dock.wire": "Wire",
  "dock.hand": "Hand",
  "dock.comment": "Comment · Living Device",
  "dock.commentOff": "Comment mode off · Living Device",
  "dock.delete": "Delete",
  "dock.run": "Run",
  "dock.runAria": "Law: R runs sim and lights lamps. Run sim — light Living Device lamps (R).",
  "dock.wireAria": "Law: wire pins into fabric nets (W). Wire pins into Living Device (W).",
  "dock.placeAria":
    "Law: place parts for fabric construction (P). Place parts for Living Device (P).",
  "sel.actions": "Selection actions · Living Device",
  "sel.duplicate": "Duplicate · Living Device",
  "sel.duplicated": "Duplicated · Living Device",
  "sel.flipBit": "Flip bit · Living Device",
  "sel.group": "Group · Living Device",
  "sel.ungroup": "Ungroup · Living Device",
  "sel.bringFront": "Bring to front · Living Device",
  "sel.sendBack": "Send to back · Living Device",
  "sel.lock": "Lock · Living Device",
  "layers.title": "Layer floors · Living Device",
  "layers.help":
    "Floors are real spatial layers on Living Device (each has a Z elevation). 2D shows the active floor — hide a floor to declutter multi-sheet labs without deleting work.",
  "layers.ghost": "Ghost other floors · Living Device",
  "layers.solo": "Solo active floor · Living Device",
  "history.title": "Circuit history · Living Device",
  "history.help":
    "Figma-style named checkpoints for this circuit on Living Device. Restore replaces the board — export a backup first if you are about to experiment.",
  "chrome.home": "Home · Living Device hub",
  "chrome.undo": "Undo · Living Device",
  "chrome.redo": "Redo · Living Device",
  "chrome.pause": "Pause · Living Device",
  "chrome.pauseStudio": "Pause studio · Living Device freezes",
  "chrome.rotate": "Rotate · Living Device",
  "chrome.rotate90": "Rotate 90° · Living Device",
  "chrome.alignLeft": "Align left · Living Device",
  "chrome.snapGrid": "Snap to grid · Living Device layout",
  "chrome.timedPath":
    "Law: timed path uses real gate delay on fabric. Timed path · real gate delay on Living Device.",
  "chrome.showValues": "Law: show values probes nets on fabric. Show values on Living Device nets.",
  "chrome.debugger": "Debugger · probe Living Device nets",
  "chrome.moreTools": "More tools · Living Device",
  "chrome.zoomOut": "Zoom out · Living Device",
  "chrome.zoomIn": "Zoom in · Living Device",
  "chrome.resetZoom": "Reset zoom 100% · Living Device",
  "chrome.collapseInspector": "Collapse inspector · Living Device board stays full-width",
  "chrome.newCircuit": "New circuit · Living Device",
  "chrome.switchCircuit": "Switch circuit · Living Device",
  "chrome.budget": "Circuit budget",
  "chrome.stampModeBlurb":
    "Law: stamp copies the sealed law. Click the board to place copies into Living Device fabric. Esc cancels arm.",
  "chrome.blueprintStampArm":
    "Law: place the sealed symbol, not a redraw. Click the Living Device board to place “{name}” into Living Device fabric · Esc cancels.",
  "chrome.codeLang": "Code language · Living Device",
  "board.title": "Board · Living Device",
  "board.parts": "Parts · Living Device",
  "board.wires": "Wires · Living Device",
  "props.label": "Label",
  "props.rotation": "Rotation",
  "props.type": "Type",
  "props.locked": "Locked",
  "design.liveSignals": "Live signals · Living Device",
  "design.count": "Count · Living Device",
  "design.name": "Name · Living Device",
  "design.namePlaceholder": "Part name · Living Device",
  "insp.typeIdAria": "{name} (type {id})",
  "design.variant": "Variant · Living Device",
  "design.value": "Value · Living Device",
  "design.child": "Child chip · Living Device",
  "design.open": "Open chip guts · Living Device",
  "code.lines": "{n} lines",
  "code.titleFallback": "CODE",
  "code.empty": "// empty",
  "debug.title": "Signal debugger",
  "debug.simulationDetails": "Simulation details",
  "debug.explanationUnavailable":
    "Signal tracing is not available for this circuit yet. Values and waveforms remain available.",
  "debug.whyBadge": "Why?",
  "debug.close": "Close",
  "debug.deltaCycles": "Propagation steps",
  "debug.drivenHigh": "Signals at 1",
  "debug.drivenLow": "Signals at 0",
  "debug.unknownFloat": "Unknown (X) or without an active driver (Z)",
  "debug.oscillation": "The circuit has not settled. Check feedback loops and clock behavior.",
  "debug.watchlist": "Watched signals",
  "debug.watchEmpty": "Star a signal to watch it. Select a signal to explain its value.",
  "debug.allSignals": "All signals",
  "debug.waveform": "Waveform",
  "debug.signal": "Signal",
  "debug.exportVcd": "Export VCD",
  "debug.clearWave": "Clear",
  "debug.waveEmpty": "Run or step the circuit to record signal history.",
  "debug.addBreakpoint": "Break when this signal changes",
  "debug.removeBreakpoint": "Remove signal breakpoint",
  "debug.explainValue": "Explain this value",
  "debug.watch": "Watch",
  "debug.unwatch": "Stop watching",
  "debug.whyValue": "Why this value",
  "debug.drive": "drive",
  "debug.gate": "gate",
  "debug.gates": "gates",
  "debug.erc": "Electrical rules check",
  "debug.ercCount": "{n} diagnostics",
  "debug.ercLocate": "Locate diagnostic object",
  "debug.ercWaived": "Waived: {reason} · {author}",
  "chrome.alignRight": "Align right · Living Device",
  "chrome.alignTop": "Align top · Living Device",
  "chrome.alignBottom": "Align bottom · Living Device layout",
  "chrome.distH": "Distribute H · Living Device",
  "chrome.distV": "Distribute V · Living Device",
  "chrome.rotateNeg90": "Rotate -90° · Living Device",
  "chrome.bringFront": "Bring to front · Living Device",
  "chrome.collapseInsp": "Collapse inspector · Living Device board stays full-width",
  "props.componentLabel": "Component label",
  "props.variant": "Variant",
  "props.componentCode": "Component code",
  "props.vhdlExport": "VHDL export",
  "props.logisimImport": "Logisim import",
  "props.aiProposal": "AI proposal",
  "props.representation": "Representation mode",
  "props.glossaryExample": "Glossary example",
  "props.inputWave": "Input waveform sample · Living Device stimulus",
  "status.copied": "Copied · Living Device clipboard",
  "status.deleted": "Deleted · Living Device board updated",
  "status.cut": "Cut to clipboard · Living Device selection",
  "status.clipboardEmpty": "Clipboard empty · Living Device has nothing to paste",
  "status.clipboardUnavailable":
    "Law: clipboard fail keeps copy local. Clipboard unavailable · Living Device copy stays local.",
  "status.deselectedAll": "Deselected all · Living Device selection empty",
  "status.fitToView": "Fit to view · Living Device frame",
  "status.centered": "Centered · Living Device viewport",
  "status.broughtFront": "Brought to front · Living Device stack",
  "status.sentBack": "Sent to back · Living Device stack",
  "status.clockRunning":
    "Law: edges tick while the clock runs. Clock running · Living Device edges tick.",
  "status.clockStopped":
    "Law: stopped clock holds edges. Clock stopped · Living Device edges hold.",
  "status.breakpoint":
    "Law: breakpoint pauses the edge train. Breakpoint hit — clock paused · Living Device holds.",
  "status.vcdExported": "Waveform exported as VCD.",
  "status.commentAdded": "Comment added · Living Device note",
  "status.componentCodeCopied":
    "Law: code copy does not replace lamps. Component code copied · Living Device still the lamp truth.",
  "status.componentCodeSource":
    "Law: component source maps to Living Device ports. {name} {lang} source · Living Device ports.",
  "status.blifCopied":
    "Law: BLIF copy is netlist interchange proof. BLIF copied · Living Device netlist.",
  "status.backupRestored":
    "Law: restore returns local progress. Backup restored — reload recommended · Living Device progress returns. Support FAQ → progress if seals look missing.",
  "status.editProperties": "Edit properties · Living Device part",
  "status.achievements":
    "Law: achievements mirror mastery on the path. Achievements · Living Device path.",
  "status.buttonDown": "Button down · Living Device input",
  "status.buttonUp": "Button up · Living Device input",
  "status.couldNotFold":
    "Law: Make Chip needs a connected working slice. Could not Make Chip from this selection · pick a connected Living Device slice.",
  "status.selectPartsFold":
    "Law: select a working slice before Make Chip. Select parts to Make Chip on Living Device.",
  "status.createCircuitFirst":
    "Law: hierarchy needs a child circuit. Create another circuit first, then place a Subcircuit · Living Device hierarchy needs a child.",
  "chrome.flipH": "Flip horizontally (Shift+H)",
  "chrome.flipV": "Flip vertically (Shift+V)",
  "chrome.activeFloor":
    "Law: active floor is hierarchy layer, not 3D Z. Active floor (spatial layer — Z reserved for 3D) · Living Device hierarchy.",
  "path.choose":
    "Law: path is depth, not a permanent wall. Choose your architecture path · Living Device stays.",
  "mission.truthTable":
    "Law: truth table is the Living Device check contract. Truth table · Living Device check.",
  "mission.distinctMastery": "Distinct mastery · Living Device",
  "mission.distinctMasteryLine": "{done}/{total} unique mechanics cleared · not reskin electives",
  "mission.distinctMasteryNext": "Next distinct · {id}",
  "mission.readiness":
    "Law: readiness is spine honesty, not a hard lock. Readiness · Living Device spine.",
  "mission.readinessSupport":
    "Law: readiness is spine honesty on Living Device. Support FAQ · readiness on Living Device.",
  "cmos.push":
    "Law: push opens CMOS depth under the block. Push toward CMOS · Living Device depth.",
  "cmos.minispec": "Law: minispec is a bounded subset on lamps. Minispec subset · Living Device.",
  "cmos.stimulus":
    "Law: drive A, then watch Y and the FET path. Stimulus · drive Living Device input A.",
  "cmos.pmos": "Law: pMOS is the VDD pull-up path. pMOS pull-up · Living Device VDD path.",
  "cmos.nmos": "Law: nMOS is the GND pull-down path. nMOS pull-down · Living Device GND path.",
  "path.certComplete":
    "Law: cert complete unlocks deeper paths — honesty engine unchanged. Certification complete · Living Device unlocked deeper paths.",
  "path.difficulty":
    "Law: hardline locks Predict first. Path difficulty · Living Device · hardline locks Predict first.",
  "path.path": "Law: path is spine depth on fabric. Path · Living Device spine.",
  "rail.error":
    "Law: rail error — Support FAQ; fabric still editable. Mission rail error · Support FAQ · Living Device still editable.",
  "canvas.tipPlace":
    "Law: place, then wire for light. Place: click board to drop the selected part — Living Device will light when wired.",
  "canvas.placeHint": "Click the canvas to place {name}",
  "canvas.tipWire":
    "Law: pin→pin drives lamps. Wire: click pin → pin (chip ports too). Esc cancels the rubber band. Living Device needs driven nets.",
  "chrome.wireModeBlurb":
    "Law: output pin then input pin; paths light lamps. Click output pin, then input pin. Chip ports count. Paths light Living Device lamps — Esc cancels.",
  "chrome.wireModeSupport": "Support FAQ · pin-to-pin on Living Device",
  "chrome.placeModeGoal":
    "Law: place mode drops parts onto fabric. Place mode · drop parts for Living Device.",
  "chrome.placeModeBlurb":
    "Law: W arms wire after place. Click the board to place. Arm W to wire pins — Living Device lamps need a path. Esc cancels place.",
  "chrome.placeModeSupport": "Support FAQ · place parts on Living Device",
  "chrome.wireModeGoal":
    "Law: wire mode connects pins into nets. Wire mode · connect pins into Living Device.",
  "canvas.tipSelect":
    "Law: drag moves; double-click opens guts. Select: drag to move · double-click opens props or chip guts · Living Device stays lit.",
  "canvas.tipPalette":
    "Pick a part, then click the board. Prefer labeled I/O first — MIT boards start with ports, then gates. Lamps feed the Living Device.",
  "canvas.tipEmpty":
    "Law: I/O → gates → wires → Predict. Empty root board — place I/O from the palette, then gates, then wire pin-to-pin. Predict before Test. Living Device stays dark until a path exists.",
  "canvas.emptySupport": "Support FAQ · empty board on Living Device",
  "canvas.tipEmptyInside":
    "Law: inside chip, ports are the I/O. Inside a chip — empty black-box board. Place ports and logic gates here, not root I/O. Up / Subir returns to the parent Living Device fabric.",
  "canvas.paletteP0": "P0 gates & I/O · Living Device starters",
  "canvas.probesTitle": "Probes · Living Device nets",
  "canvas.versionsTitle": "Versions · Living Device history",
  "canvas.paletteTitle": "Palette · Living Device parts",
  "canvas.peers": "{n} peer(s) on Living Device",
  "coach.dockTitle": "Law: coach desk mirrors lamps, not lectures. Lab coach · Living Device desk.",
  "coach.tab.seq": "Seq",
  "coach.tab.pipe": "Pipe",
  "coach.tab.fsm": "FSM",
  "coach.tab.cache": "Cache",
  "coach.tab.bits": "Bits",
  "coach.tab.kmap": "K-map",
  "coach.tab.cmos": "CMOS",
  "coach.tab.rv": "RV",
  "coach.tab.hs": "HS",
  "coach.tab.gray": "Gray",
  "coach.tab.meta": "Meta",
  "coach.tab.maj": "Maj",
  "coach.tab.delay": "Delay",
  "coach.tab.volt": "Volt",
  "coach.tab.cla": "CLA",
  "coach.tab.mutex": "1-hot",
  "coach.tab.pri": "Pri",
  "coach.tab.sr": "SR/JK",
  "coach.tab.rom": "ROM",
  "coach.tab.ring": "Ring",
  "coach.tab.fp": "FP",
  "coach.tab.cpi": "CPI",
  "coach.tab.isa": "ISA",
  "coach.tab.mux": "Mux",
  "coach.tab.add": "Add",
  "coach.tab.rf": "RF",
  "coach.tab.alu": "ALU",
  "coach.tab.mem": "Mem",
  "coach.tab.shl": "Shl",
  "coach.tab.npc": "NPC",
  "coach.tab.hdl": "HDL",
  "coach.tab.rip": "Rip",
  "coach.tab.edge": "Edge",
  "coach.tab.cnt": "Cnt",
  "coach.tab.dp": "DP",
  "coach.tab.su": "S/H",
  "coach.tab.syn": "Syn",
  "coach.tab.nand": "NAND",
  "coach.domain.bool": "Bool",
  "coach.domain.seq": "Seq",
  "coach.domain.arith": "Arith",
  "coach.domain.mem": "Mem",
  "coach.domain.hdl": "HDL",
  "coach.domain.abs": "Abs",
  "coach.toggleA": "Toggle A on Living Device",
  "coach.toggleB": "Toggle B on Living Device",
  "coach.toggleS": "Toggle S on Living Device",
  "coach.toggleD": "Toggle D on Living Device",
  "coach.toggleDin": "Toggle Din on Living Device",
  "coach.toggleWe": "Toggle WE on Living Device",
  "coach.toggleValid": "Toggle VALID on Living Device",
  "coach.toggleReady": "Toggle READY on Living Device",
  "coach.toggleA0": "Toggle A0 on Living Device",
  "coach.toggleB0": "Toggle B0 on Living Device",
  "coach.toggleAsync": "Toggle async on Living Device",
  "coach.sweepVin": "Sweep Vin · Living Device",
  "coach.posedgePlus1": "Law: posedge advances the count by one. Posedge +1 · Living Device.",
  "coach.pcPlus4": "PC+=4",
  "coach.tgtPlus": "TGT+=0x10 · Living Device",
  "coach.paintAB": "Paint A+B · Living Device",
  "coach.twoFlopSync":
    "Law: two-flop sync. First FF can go metastable on async; second samples a settled level (MTBF). Living Device shows the settled lane.",
  "coach.illegal11": "Illegal 11 · Living Device",
  "coach.s0xor": "S=0 XOR",
  "coach.s1or": "S=1 OR",
  "coach.abEq1": "A=B=1",
  "coach.nand.dmOk": "DM ok",
  "coach.nand.mismatch": "mismatch",
  "coach.jkEq1": "J=K=1",
  "coach.abCellsGray":
    "Law: Gray neighbor order. AB cells: 00 01 11 10 · Living Device K-map desk stays dark until Submit.",
  "coach.more": "More · Living Device",
  "coach.moreCount": "More · {n} · Living Device",
  "coach.less": "Less · Living Device",
  "coach.dockHint":
    "Law: faces mirror lamps, not lectures. Live faces · Living Device · not a lecture.",
  "coach.proveS0": "Law: prove S=0 on the lamps, not in prose. Prove S=0 · Living Device.",
  "coach.posedgeClk": "Law: posedge CLK is the capture edge. Posedge CLK · Living Device.",
  "coach.fixLabel": "Fix · Living Device",
  "coach.nextPhase": "Next phase · Living Device",
  "coach.nextCase": "Next case · Living Device",
  "coach.nextBeat": "Next beat · Living Device",
  "coach.nextOp": "Next OP · Living Device",
  "coach.nextSel": "Next SEL · Living Device",
  "coach.nextInst": "Next inst · Living Device",
  "coach.nextScenario": "Next scenario · Living Device",
  "coach.clear": "Clear · Living Device",
  "coach.step": "Step · Living Device",
  "coach.eval": "Eval · Living Device",
  "coach.holdFail":
    "Law: hold fail means data moved too soon after the edge. Hold fail · Living Device.",
  "coach.setupFail":
    "Law: setup fail means data arrived too late to the edge. Setup fail · Living Device.",
  "coach.runCore": "Law: Run core · Living Device",
  "coach.force11": "Force 11 · Living Device",
  "coach.flipA": "Flip A · Living Device",
  "coach.accessNext": "Access next · Living Device",
  "coach.legalWalk": "Legal walk · Living Device",
  "coach.bothReq": "Both req · Living Device",
  "coach.armWrap": "Arm wrap · Living Device",
  "coach.loadXor": "Load XOR · Living Device",
  "coach.posedgeCapture": "Law: posedge captures D into Q. Posedge capture · Living Device.",
  "coach.proveHold":
    "Law: hold proves data stays stable after the edge. Prove hold · Living Device.",
  "coach.forceSample": "Force sample · Living Device",
  "coach.forceTaken": "Force taken · Living Device",
  "coach.forceMulti": "Force multi · Living Device",
  "coach.stepVin": "Law: step Vin and watch the rail response. Step Vin · watch Living Device.",
  "coach.cycleFunct": "Cycle funct · Living Device",
  "coach.family": "Family",
  "coach.mode": "Mode · Living Device",
  "coach.beat": "Beat · Living Device",
  "coach.mealy": "Mealy",
  "coach.set": "Set",
  "coach.clock": "Clock · Living Device",
  "coach.hold00": "Hold 00 · Living Device",
  "coach.all": "All",
  "coach.cache": "Cache · Living Device",
  "coach.dFfEdge":
    "Law: Q⁺ = D on rising edge. D FF · edge sample · Living Device Q updates on rise.",
  "coach.posedge": "Posedge · Living Device",
  "coach.modelAnswer": "Model answer · Living Device",
  "coach.revealModel": "Reveal model · Living Device",
  "coach.hideModel": "Hide model · Living Device",
  "coach.nextPrompt": "Next prompt · Living Device",
  "coach.modelShown":
    "Law: model answer still faces demand. Model answer shown · Living Device will stress it under demand.",
  "coach.hideModelStatus": "Hide model · Living Device",
  "share.tipBlurb":
    "Law: PNG/SVG/Git leave this device with the snapshot. PNG/SVG/Git export leave this device. Living Device lamps travel with the snapshot. Nothing uploads silently.",
  "share.supportFaq": "Support FAQ · share / import on Living Device",
  "settings.backupTipBlurb":
    "Law: backup is the machine switch. JSON backup holds missions, campaign, achievements, playtime, prefs. No cloud save yet — restore on a new profile. Living Device progress rides the file. Support FAQ → progress.",
  "settings.backupTipSupport":
    "Law: backup/restore is local-first Living Device progress. Support FAQ · backup restore on Living Device.",
  "canvas.wireEndpoint":
    "Law: finish the path to light lamps. Wire: click endpoint (Esc to cancel) — path lights Living Device.",
  "canvas.wireAdded": "Wire added — check Living Device lamps",
  "canvas.selectionCleared": "Selection cleared · Living Device multi-select empty",
  "canvas.selectTool": "Select tool · Living Device",
  "coach.seqTitle":
    "Law: state changes on clock edges; setup/hold are timing contracts. Sequential Living Device state holds between edges.",
  "coach.seqBody":
    "Law: edges change state — levels between edges hold. Sequential coach lab order is count → Gray → ring on Living Device.",
  "coach.boolTitle":
    "Law: Boolean is the algebra of 0/1 — mux selects, K-map compresses minterms, shift steers bits. Prove each law on Living Device.",
  "coach.boolBody":
    "Law: control a function (mux/ALU), compress with K-map/PLA, then steer bits with a shift — Living Device must match the sealed law under Test.",
  "coach.widthTitle":
    "Law: same control laws, parameterized width. Width: bit-slice count — stamp Make Chip, don’t redraw · Living Device lanes share OP/WE.",
  "coach.widthBody":
    "Law: OP/WE laws hold at 4-bit then 8-bit. Width coach: parameterize, stamp Make Chip slices, don’t redraw — Living Device must match every lane.",
  "rep.honestyTitle": "HDL honesty mode on Living Device — we do not fake arbitrary round-trips",
  "rep.kicker": "Representation",
  "layers.onFloor": "On this floor · Living Device",
  "layers.emptyFloor": "Empty floor — place parts on Living Device while this floor is active",
  "layers.addFloor": "+ Floor · Living Device",
  "layers.floorName": "Floor {n} · Living Device",
  "layers.logic": "Logic · Living Device",
  "layers.control": "Control · Living Device",
  "layers.power": "Power · Living Device",
  "layers.viaTipBefore": "Tip on Living Device: place a",
  "layers.viaWord": "Via",
  "layers.viaTipMid": "to couple nets through floors on Living Device. Keys",
  "layers.viaTipKeys": "cycle floors on Living Device.",
  "layers.viaTipSupport": "Support FAQ · vias and floors on Living Device",
  "history.empty": "No versions yet · Living Device",
  "settings.uiScale": "UI text scale (Big Picture / TV) · Living Device readable at arm length",
  "settings.uiScaleTip":
    "Law: UI scale is chrome comfort — same digital laws on Living Device. 130–150% keeps Living Device chrome readable at arm length (Deck / couch). Board zoom is separate.",
  "settings.uiScaleSupport":
    "Law: Deck scale is chrome comfort on Living Device. Support FAQ · Deck scale on Living Device.",
  "ach.savedLocal":
    "Law: achievements save local-first on Living Device — Steam maps later. Saved locally · Living Device progress · Steam mapping later.",
  "ach.toastSupport":
    "Law: achievements track sealed laws on Living Device. Support FAQ · achievements on Living Device.",
  "core.asmAria": "RV32I assembly · Living Device",
  "status.grouped": "Grouped · Living Device selection",
  "status.lockedNotDeleted":
    "Law: locks protect sealed work. Locked parts not deleted · Living Device keeps sealed work.",
  "status.keyboardHelp": "V Select · H Hand · W Wire · R Rotate · ⌘/Ctrl Enter Test · ? Shortcuts",
  "status.moveOverStacked": "Move cursor over stacked parts · Living Device selection",
  "status.oneUnderCursor": "1 part under cursor · Living Device",
  "status.nUnderCursor": "{n} parts under cursor · Living Device",
  "status.certCompletePath":
    "Law: cert complete unlocks architecture depth — lamps still decide. Certification complete — choose your architecture path · Living Device factory continues.",
  "status.blueprintSharper":
    "Blueprint needs sharper reasoning — try again · Living Device stays dark on closed-tool desks",
  "status.deskMissing":
    "Desk missing blueprint · open Blueprint Desk · Living Device stays dark on closed-tool desks",
  "status.kmapDeskMissing":
    "Law: closed-tool K-map desk needs Blueprint. K-map desk missing blueprint · open Blueprint Desk · Living Device stays dark on closed-tool desks.",
  "status.bluespecFsm":
    "Law: bubble diagram is source of truth; lamps still run. Bluespec FSM copied · source of truth is the bubble diagram · Living Device still runs the gates.",
  "status.couldNotPlaceAnd":
    "Law: coach cannot invent the gate. Could not place AND — grab it from Gates, then retry coach · Living Device waits for the gate.",
  "status.editCodeBody":
    "Law: CODE body is the sealed equation. Edit Code body in Properties — replace the stub equation · Living Device stays honest black-box until Test.",
  "status.needLabels": "Law: need labeled pins on fabric. Need {labels} on Living Device.",
  "status.nothingTo": "Nothing to {action} · Living Device fabric unchanged",
  "status.noCircuit": "No circuit on Living Device yet",
  "status.noStacked": "No stacked parts on Living Device",
  "status.noStyleClipboard": "No style clipboard · Living Device chrome only",
  "status.openCanceled": "Open canceled · Living Device fabric unchanged",
  "status.firstLightHint":
    "Law: First light · invert A into Y · Living Device mirrors the LED. Starter placed — predict, toggle A, then Test structure.",
  "status.firstLightWired":
    "Law: First light proves the loop before panels. First light wired — Living Device testing…",
  "status.minispecFail":
    "Law: failed elaborate stays honest black-box. Minispec subset could not elaborate that function · Living Device stays honest black-box.",
  "status.actionCenter": "center · Living Device",
  "status.actionCopy": "copy · Living Device",
  "status.actionCut": "cut · Living Device",
  "status.actionDuplicate": "duplicate · Living Device",
  "status.actionFrame": "frame · Living Device",
  "status.actionInvert": "invert · Living Device",
  "status.placeFirst":
    "Law: place the part before the wire. Place {what} first · Living Device needs the part.",
  "status.placeBetween":
    "Law: place the taught part on the path. Place {what} between {a} and {b} first · then wire Living Device path.",
  "status.pickDifferentPort":
    "Law: endpoints must be distinct ports. Pick a different port · Living Device endpoint.",
  "status.placeComponentFirst":
    "Law: empty board stays dark. Place a component first · Living Device stays dark until parts exist.",
  "status.placeCodeFirst":
    "Law: CODE needs a block before the seal law. Place a Code block first · Living Device waits for the seal law.",
  "status.predictFirstLock":
    "Law: Predict before Test. Predict first — lock Y for the first row, then Test structure (Living Device will mirror the lamps).",
  "status.openCmosFirst":
    "Law: CMOS depth is the switch network under Y. Open CMOS depth first — double-click the NOT gate (pMOS/nMOS) · Living Device still shows Y as light.",
  "status.offlineBackupHint":
    "Law: offline progress is local-first — export before switch. Offline — export a local backup before switching machines · Living Device progress stays on this device.",
  "status.openSupportFaq":
    "Law: Support FAQ is Living Device self-rescue without a facilitator. Support FAQ open · Living Device self-rescue without a facilitator.",
  "status.openedCmos":
    "Law: complementary CMOS — pMOS up, nMOS down. Opened device depth (CMOS forge) — pMOS up, nMOS down · Living Device Y still the lamp truth.",
  "status.inverterOpenCmos":
    "Law: Y lit, then name the network. Inverter wired — open CMOS depth next · Living Device Y is lit.",
  "status.pngDownloaded":
    "Law: PNG export is lamp proof off-device. PNG downloaded · Living Device lamps travel with proof.",
  "status.pngFailed":
    "Law: PNG export fail keeps lamp proof local. PNG export failed · Living Device snapshot stayed local.",
  "status.pathLocked":
    "Law: path lock unlocks capsules; factory continues. Path locked in — next capsules unlocked · Living Device factory continues.",
  "status.progressResetFirst":
    "Law: progress reset returns to First light on the spine. Progress reset — back to First light · Living Device spine restarts.",
  "status.progressResetHome":
    "Law: progress reset restarts the spine — reload or Start certification from Home. Progress reset — reload or Start certification from Home · Living Device spine restarts.",
  "status.testing":
    "Law: testing means watch the lamps. {what} — testing… watch Living Device lamps.",
  "status.selectPartFirst": "Select a part first · Living Device selection is empty",
  "status.selectModuleFirst": "Select a chip module first",
  "status.alreadyAtRoot": "Already at the top-level circuit",
  "status.selectPartsFirst":
    "Law: selection is empty until you click. Select parts or wires first · Living Device selection is empty.",
  "status.select2Align": "Select 2+ parts to align · Living Device layout",
  "status.select2Group": "Select 2+ parts to group · Living Device layout",
  "status.select3Dist": "Select 3+ parts to distribute · Living Device layout",
  "status.selectCopyStyle": "Select a part to copy style · Living Device chrome only",
  "status.selectWireName":
    "Law: named nets stay honest. Select a wire to name (N) · Living Device nets stay honest when labeled.",
  "status.junctionAdded":
    "Law: junctions are explicit. Junction added · crossings stay separate unless joined.",
  "status.junctionSelected": "Junction selected · drag to move the connection point.",
  "wire.addJunction": "Add junction",
  "status.ercLocated": "ERC diagnostic located: {code}",
  "status.simUnsupported":
    "Law: unsupported simulation is visible. {type} is not part of the proven simulator contract.",
  "status.selectGhost":
    "Law: accept ghosts before they harden. Select ghost parts to accept · Living Device fabric pending.",
  "status.selectCopyText":
    "Law: copy-as-text is netlist proof, not a fabric wipe. Select parts to copy as text · Living Device netlist text.",
  "status.selectFlip": "Select parts to flip · Living Device pins follow",
  "status.selectLock":
    "Law: lock seals work against delete. Select parts to lock/unlock · Living Device seals work.",
  "status.selectReorder": "Select parts to reorder · Living Device z-order",
  "status.selectReplace":
    "Law: replace keeps nets when possible. Select parts to replace · Living Device keeps nets when possible.",
  "status.selectRotate": "Select parts to rotate · Living Device pins follow",
  "status.selectSnap": "Select parts to snap · Living Device grid",
  "status.selectStamp":
    "Law: select a working slice before stamp. Select parts to stamp a blueprint into Living Device fabric.",
  "status.selectionCleared":
    "Law: empty multi-select is not a fabric wipe. Selection cleared · Living Device multi-select empty.",
  "status.selectionLocked":
    "Law: lock seals work against delete. Selection locked · Living Device seals work.",
  "status.sentBackward": "Sent backward · Living Device stack",
  "status.sentBackCmd": "Sent to back (⌘[) · Living Device",
  "status.ungrouped": "Ungrouped · Living Device",
  "status.zoom100": "Zoom 100% · Living Device",
  "status.svgDownloaded": "SVG downloaded · Living Device fabric outline",
  "status.svgFailed":
    "Law: SVG export fail keeps outline local. SVG export failed · Living Device fabric outline stayed local.",
  "status.saveCanceled": "Save canceled · Living Device fabric unchanged",
  "status.remixCopied":
    "Law: remix stays local — no cloud share. Remix JSON copied locally · Living Device proof stays on this device (no cloud share).",
  "status.verilogCopied":
    "Law: export is structural; sim stays in-app. Verilog structural netlist copied · Living Device export (sim still in-app).",
  "status.verilogStructural":
    "Law: structural Verilog is a netlist snapshot of fabric. Verilog structural copied · Living Device netlist snapshot.",
  "status.verilogFailed":
    "Law: Verilog export fail leaves fabric unchanged. Verilog export failed · Living Device fabric unchanged.",
  "status.simRunFailed": "Simulation stopped after an internal error. The circuit was not changed.",
  "status.studyDataDownloaded": "Local study data downloaded.",
  "settings.downloadStudyData": "Download study data",
  "settings.studyConsent": "Share anonymous study timings (opt-in; off deletes them)",
  "settings.studyConsentStatus": "Study timing preference saved.",
  "status.hdlExportBlocked":
    "{language} export blocked: {count} unsupported or invalid gate(s) ({kinds}). Select the highlighted parts or use a supported export target.",
  "status.starlarkCopied":
    "Starlark generator copied · Living Device fabric is the compiled result",
  "status.styleCopied":
    "Law: style copy is chrome only — nets unchanged. Style copied (label/variant) · Living Device chrome only.",
  "status.simFrozen":
    "Law: F8 freezes the last lamps. Simulation frozen (F8) — Living Device holds last lamps.",
  "status.proposalRejected": "Proposal rejected · Living Device",
  "status.predLockedAssemble":
    "Law: lock prediction, then assemble. Prediction locked Y=0 — assembling ALU… Living Device will mirror after Test.",
  "status.setupHoldDeskMissing":
    "Law: closed-tool desk stays dark on purpose. Setup/hold desk missing blueprint · open Blueprint Desk · Living Device stays dark on closed-tool desks.",
  "status.staticDeskMissing":
    "Law: closed-tool dark desk needs Blueprint Desk — fabric stays dark on purpose. Static desk missing blueprint · open Blueprint Desk · Living Device stays dark on closed-tool purpose.",
  "status.structureDeskMissing":
    "Structure desk missing blueprint · open Blueprint Desk · Living Device stays dark on closed-tool desks",
  "status.placeArmedWire":
    "Law: output pin → input pin completes the path. + {name} · click output pin, then input pin to wire — Living Device lamps need a path.",
  "status.placeArmedNext":
    "Law: place stays armed for the next part on the path. + {name} · next: {next} (still armed) · Living Device path.",
  "status.placeArmed": "+ {name} · Living Device",
  "status.placeOnce": "Placed {name}. Select is active.",
  "status.placeArmedShift":
    "Law: shift keeps place armed for repeated stamps. + {name} · shift keeps placing · Living Device path.",
  "status.connectedPin":
    "Law: wired nets go live. Wired → {dst} · sim live — watch Living Device lamps.",
  "status.connectedMsg": "Connected · {message} · Living Device",
  "status.connectedHolds":
    "Law: structure holds before Next. Connected · structure holds on Living Device — Next when ready.",
  "status.mission":
    "Law: mission title is the current honesty check. Mission: {title} · Living Device.",
  "status.missionCleared":
    "Law: clear means the law held on lamps. MISSION CLEARED · {title} · Living Device held the law.",
  "status.notesIncomplete":
    "Notes incomplete ({n} hits) · Living Device stays dark until leave desk",
  "status.blueprintNeedConcepts":
    "Law: closed-tool desk needs concepts on Living Device. Need concepts on Living Device desk: {list}",
  "status.contractFrame": "Contract frame · {title} · Living Device must still match the law",
  "status.pathCapsules":
    "Law: new capsules unlock depth — pressure stays honesty, not FOMO. Path: {name} — new capsules unlocked · Living Device pressure stays on.",
  "status.lockedFixBoard":
    "Law: fix structure before Test unlocks. Locked — fix the board, then Test structure · Living Device shows the miss.",
  "status.oscillation":
    "Law: oscillation means the fabric is unstable. Oscillation · Living Device unstable.",
  "status.xzUnsettled":
    "Law: unsettled means fight or open. Living Device not settled · X={x} Z={z} — click X/Z chips or Why (X=fight, Z=silence).",
  "status.assertPlaced":
    "Law: assert expects high (1). Assert placed on Living Device — green only when A is 1. Wire the expect net, run sim, Why if red.",
  "status.fourStateTip":
    "Law: 0/1 driven, X=fight, Z=silence. Four-state on Living Device: 0/1 driven, X=fight, Z=silence. Click X/Z chips or Why.",
  "status.assertAllOk":
    "Law: green asserts mean expected high holds. Asserts green on Living Device — expected high holds.",
  "status.assertFail":
    "Law: red assert → Why on the net. {n} assert FAIL on Living Device — expected high (1). Click Why on the red net.",
  "status.predMismatch":
    "Law: forecast vs lamps is the lesson. Forecast {out}={predicted} but Living Device shows {actual}.",
  "status.predMismatchHint":
    "Law: commit-then-verify — revise or re-forecast. Commit-then-verify on Living Device: revise the board or unlock prediction and re-forecast · Why on the miss.",
  "status.live": "Law: live means sim running on fabric. Live · Living Device sim.",
  "status.fromPickTarget":
    "Law: finish the wire path. From {src} → pick target · Living Device wire path.",
  "status.savedNamed": "Saved “{name}” · Living Device project local",
  "status.restoredNamed": "Restored “{name}” · Living Device",
  "status.savedFile": "Saved {name} · Living Device project local",
  "status.codeComponent": "Code · {name} · Living Device",
  "status.achievement":
    "Achievement · {title} · Living Device mastery (local until Steam AppID live)",
  "status.restoredSample": "Restored sample t={t} · Living Device time-travel",
  "status.diffVs": "Diff vs “{name}”: {summary} · Living Device fabric delta",
  "status.grewTo":
    "Law: fabric grew — Test still owns honesty. Grew to {parts} part(s), {wires} wire(s) · Living Device fabric.",
  "status.cycle": "Cycle {a}/{b} · Living Device",
  "status.floor": "Floor · {name} · Living Device",
  "status.arrowNext":
    "Law: arrow next is the next path step on fabric. {name} → {next} · Living Device path.",
  "status.snapPin": "Snap {dst} · Living Device pin locked",
  "status.copiedLines":
    "Law: copied lines are netlist text proof off-selection. Copied {n} line(s) as text · Living Device netlist text.",
  "status.flipped": "Flipped {n} ({axis}) · Living Device pins follow",
  "status.rotated": "Rotated {n} · {deg}° (R / ⇧R) · Living Device pins follow",
  "status.selectedOfType": "Selected {n} of type · Living Device multi-select",
  "status.aligned": "Aligned {n} ({mode}) · Living Device layout",
  "status.distributed": "Distributed {n} ({axis}) · Living Device layout",
  "status.logisimImportFailed":
    "Law: failed import leaves fabric unchanged. Logisim import failed — {err} · Living Device fabric unchanged.",
  "status.logisimRerouted":
    "Components and electrical connections imported. Wire routes were rebuilt for this editor; loose wire sketches are retained in the import report only.",
  "status.logisimExported": "Circuit exported as {name} for reopening here with native layout.",
  "status.logisimExportBlocked": "Could not export this circuit: {detail}",
  "status.exportedFiles":
    "Law: Git export leaves this device; lamps stay local. Exported {n} Git files · circuit-project.json + circuits/ left this device (Living Device local-first).",
  "status.vhdlReady":
    "Law: export is structural; sim stays in-app. VHDL structural netlist ready · Living Device export (sim still in-app).",
  "status.importedParts":
    "Law: import then Test structure. Imported {parts} parts · {wires} wires · Living Device nets need Test structure after import.",
  "status.acceptedAi": "Accepted AI proposal ({n} parts) · Living Device fabric grew",
  "status.assignValue":
    "Law: assign value is lamp drive on fabric. {pretty} = {value} · Living Device.",
  "status.runningStarlark":
    "Law: Starlark generates onto fabric; Test still owns honesty. Running Starlark {label}… · generating onto Living Device fabric.",
  "status.starlarkResult":
    "Law: generator output still needs Test. Starlark {label}: {parts} parts, {wires} wires · Living Device fabric grew — Predict → Test.",
  "status.starlarkError": "Starlark error: {err} · Living Device fabric unchanged",
  "status.fsmEdit":
    "Law: bubbles generate the AND plane; lamps after compile. FSM · {name} (edit bubbles next — AND plane is generated) · Living Device state lamps after compile.",
  "status.fsmFailed":
    "Law: FSM compile fail leaves fabric unchanged. FSM compile failed: {err} · Living Device fabric unchanged.",
  "status.bsvFailed":
    "Law: failed BSV export leaves fabric unchanged. BSV export failed: {err} · Living Device fabric unchanged.",
  "status.elaborated":
    "Law: elaborated net still needs wire + Test. Elaborated {expr} + labeled auto-route · Living Device fabric.",
  "status.codeToCircuit": "Code→circuit · {expr} · area≈{area} τ≈{delay} · Living Device",
  "status.pocket":
    "Law: pocket chip is hierarchy instance on fabric. Pocket · {label} ({id}) · Living Device hierarchy.",
  "status.pocketCoreNote":
    "Law: pocket core is black box until RV32I assemble. {label} — honest black box until you assemble RV32I on the factory path · Living Device still shows ports.",
  "status.pocketFrontier":
    "Law: owned vs borrowed is hierarchy honesty. Owned {owned}/{total} · borrowed/observed {borrowed} · Living Device hierarchy.",
  "status.gate1Readiness":
    "Law: readiness is lab + closed-tool exam, not a grind meter. Gate 1 readiness {pct}% · Living Device lab + closed-tool exam.",
  "coach.counterSnap": "Law: counter bits are the living count. Counter → {bits} · Living Device.",
  "coach.ok": "ok",
  "coach.fail": "FAIL · Living Device",
  "status.scaffoldLabel":
    "Law: lab frame is the honesty scaffold on fabric. Lab frame · Living Device.",
  "coach.sec.pipe": "Pipe · Living Device",
  "coach.sec.fsm": "FSM · Living Device",
  "coach.sec.cpi": "CPI · Living Device",
  "coach.sec.core": "Core · Living Device",
  "coach.sec.setupHold": "S/H · Living Device",
  "coach.sec.datapath": "DP · Living Device",
  "coach.sec.hdl": "HDL · Living Device",
  "coach.sec.isa": "ISA · Living Device",
  "coach.tab.counter": "Cnt",
  "coach.tab.datapath": "DP",
  "coach.tab.handshake": "HS",
  "coach.tab.priority": "Pri",
  "coach.tab.setupHold": "S/H",
  "coach.rfWrote":
    "Law: WE∧CLK wrote the slot. RF wrote D into slot {slot} · Living Device register file lamps.",
  "coach.rfHold": "Law: WE=0 holds the register file. RF hold (WE=0) · Living Device.",
  "coach.yEquals": "Y={y}",
  "coach.grayFlips":
    "Law: Gray changes one bit per step. flipped bit(s): {bits} · Living Device one-bit walk.",
  "coach.grayBin": "bin",
  "coach.grayCode": "gray",
  "coach.grayPrev": "prev",
  "coach.runModeSingle": "single-cycle · Living Device",
  "coach.runModePipe5":
    "Law: 5-stage pipe pays stalls. Living Device shows the bubble cost — name load-use before celebrating throughput.",
  "coach.runInst": "inst",
  "coach.runCyc": "cyc",
  "coach.runStall": "stall",
  "coach.chip.stall": "stall",
  "coach.chip.state": "state",
  "coach.chip.in": "in",
  "coach.chip.miss": "miss",
  "coach.chip.hit": "hit",
  "coach.chip.xfer": "xfer",
  "coach.chip.beats": "beats",
  "coach.chip.metaEvents": "meta events",
  "coach.chip.ones": "ones",
  "coach.chip.sum": "sum",
  "coach.chip.rippleHops": "ripple hops",
  "coach.chip.pop": "pop",
  "coach.chip.addr": "addr",
  "coach.chip.depth": "depth",
  "coach.chip.decode": "decode",
  "coach.decodeCost.low": "low",
  "coach.decodeCost.mid": "mid",
  "coach.decodeCost.high": "high",
  "coach.isa.x86": "x86",
  "coach.isa.rv": "RV",
  "coach.isa.uop": "µop",
  "coach.isa.uops": "µops",
  "coach.mutex.toggle": "Toggle · Living Device",
  "coach.npc.next": "NEXT",
  "coach.stageN": "Stage {n} · Living Device",
  "coach.cache.last": "last",
  "coach.cache.addr": "addr",
  "coach.cache.idx": "idx",
  "coach.cache.tag": "tag",
  "coach.npc.tgt": "TGT",
  "coach.npc.pc": "PC",
  "coach.npc.taken": "taken",
  "coach.npc.fall": "fall-through · Living Device",
  "coach.fp.rawBits": "raw bits/int · Living Device",
  "coach.fp.sign": "s",
  "coach.fp.exp": "e",
  "coach.fp.frac": "f",
  "coach.chip.out": "out",
  "coach.bitFlipped":
    "Law: bit flip is an edge event on the fabric. {bit} flipped · Living Device edge.",
  "coach.voltageProbe": "{v}V · {note}",
  "coach.lutToggled": "Law: table entry flipped. LUT[{addr}] toggled · Living Device table.",
  "coach.capturedQ":
    "Law: captured Q is the register truth after the edge. Captured Q={q} · Living Device edge.",
  "status.pathModePredictFirst":
    "Law: Predict first, then Test. Predict first · Living Device after Test.",
  "status.pathChallenge":
    "Law: path challenge score is honesty pressure, not FOMO. χ{score} · Living Device path.",
  "mission.masterySupport":
    "Law: mastery dims track sealed laws on Living Device. Support FAQ · mastery dims on Living Device.",
  "status.pathChallengeTip":
    "Law: path score is hardness; demand stays optional honesty. Path challenge score (hardness × difficulty) · Living Device demand stays the honesty check.",
  "status.difficultyNow":
    "Law: Hardline = Predict first. Difficulty: {diff} · Hardline = Predict first · Living Device demand optional honesty check.",
  "status.pathModeLiving": "Living Device lab",
  "status.assist.living": "Living model",
  "status.assist.blueprint":
    "Law: static/closed-tool assist keeps fabric dark on purpose. Static / closed-tool · Living Device dark on purpose.",
  "status.assist.timed":
    "Law: timed delay probe is gate delay path honesty. Timed delay probe · Living Device gate delay path.",
  "status.assist.limited":
    "Law: limited assist; lamps still truth. Limited instrumentation · Living Device lamps still the truth.",
  "status.assist.predict":
    "Law: prediction lock waits for Test. Prediction lock · Living Device waits for Test.",
  "status.assist.delayed": "Delayed transfer · Living Device memory",
  "status.assist.creative": "Creative · Living Device free build",
  "status.assist.gentleLiving":
    "Law: gentle assist still requires Predict when locked. Gentle — more Living Device assist · still Predict before Test when required.",
  "status.unknownMission":
    "Law: unknown id — free build still open. Unknown mission {id} · Living Device free build still open.",
  "status.nextMissionKept":
    "Law: board kept for review — lamps stay honest. Next mission loaded — board kept for review ({title}); keep Living Device lamps honest.",
  "status.blueprintSaved": "Blueprint saved: {name} · Living Device will stress it under demand",
  "status.stampName":
    "Law: stamp name is the sealed chip instance on fabric. Stamp {n} · Living Device chip.",
  "status.versionName": "Version {n} · Living Device",
  "status.groupName": "Group {n} · Living Device",
  "status.circuitName": "Circuit {n} · Living Device",
  "status.circuitAria": "Circuit {name} · Living Device",
  "status.openModule":
    "Inside chip · {name} — Living Device black-box board · Up returns to parent fabric",
  "status.chipSelected":
    "Law: instance ports wire into fabric; guts open the black box. Chip instance · wire ports into Living Device · double-click or Open chip guts for internals.",
  "status.upToParent":
    "Law: parent fabric is still Living Device honesty. Back on parent fabric · Living Device shows this level.",
  "status.crumbChip":
    "Law: hierarchy crumb is Living Device fabric at this level. Hierarchy · {name} — Living Device fabric at this level.",
  "status.created": "Created {name} · Living Device",
  "status.kmapNotesIncomplete":
    "Law: finish K-map notes before Submit on closed-tool desks. K-map notes incomplete ({n} hits) · finish before Submit · Living Device stays dark until leave.",
  "status.timingNotesIncomplete":
    "Timing notes incomplete ({n} hits) · Living Device stays dark on closed-tool desks",
  "status.lensLine": "{title}: {legend} · Living Device",
  "status.blueprintCertified":
    "Blueprint certified: {title} · Living Device will stress it under demand",
  "status.pathLockedLab":
    "Law: path lock still uses lamp truth. Path locked in — lab board: {step} · Living Device still the lamp truth.",
  "status.isa": "ISA · {id} · Living Device",
  "status.whyEq":
    "Law: Why traces the causal chain to the lamp. Why? · {sig} = {val} · Living Device causal chain.",
  "status.selectedName": "Selected {name} · Living Device",
  "coach.budgetBroke":
    "Law: budget is a real constraint. Bridge broke — remove unused gates before Make Chip, or share work between paths. Living Device still runs; the wall is area/delay, not a softlock.",
  "coach.labelPins":
    "Law: names are the contract. Label pins to match the mission sheet before trusting the truth table — Living Device mirrors those names.",
  "coach.muxDrop":
    "Law: Y = S?B:A. Drop MUX2 from the palette (or build with gates). S picks A vs B onto Y — Living Device Y follows the selected lane.",
  "coach.buildFirst":
    "Law: build the missing path first, then re-test. Status bar names the piece — Living Device stays dark until the path is real.",
  "coach.regHold":
    "Law: Q⁺ = D on rising CLK. Posedge FF: Q captures D only on 0→1 CLK. Between edges Q must hold even if D changes — Living Device lamps freeze until the next edge.",
  "coach.timingDelay":
    "Law: transport delay is not instant logic. Y is NOT A only after the gate’s delay elapses — watch Living Device with Timed path, not only final steady state.",
  "coach.muxSelect":
    "Law: Y = S?B:A. Select S chooses the lane: S=0 → A, S=1 → B. Trace Y back to the selected input on Living Device lamps.",
  "coach.fsmToggle":
    "Law: Q⁺ = T⊕Q. Toggle needs feedback: D = T XOR Q. When T=0, Q must hold across CLK changes — Living Device Q freezes while T is low.",
  "mission.predBeforeTest":
    "Law: prediction before test. Prediction before test — Living Device mirrors after you lock.",
  "mission.teachingNotesPh": "Teaching notes… · Living Device",
  "home.whyCs":
    "Law: honesty is lamp proof, not a lecture. Why Signal Foundry · Living Device honesty.",
  "home.fourWeek":
    "Law: four-week syllabus rides the Living Device spine. Four-week syllabus · Living Device spine.",
  "home.campaign": "Certification paths",
  "home.recovery": "Recovery tools",
  "home.certification":
    "Law: certification is the Living Device spine track. Certification · Living Device spine.",
  "home.labContinue": "Lab circuit",
  "home.unlocksAfterCert":
    "Law: paths unlock after certification spine first. Unlocks after certification · Living Device spine first.",
  "home.couldNotCreate": "Could not create project · Living Device fabric not opened",
  "home.failedCreate":
    "Law: create failed — fabric not opened. Failed to create project · Living Device fabric not opened.",
  "home.backupFailed":
    "Law: backup failed — progress still local. Backup failed · Living Device progress still on this device.",
  "home.restoreFailed":
    "Law: restore failed — progress unchanged. Restore failed · Living Device progress unchanged.",
  "home.setSteamAppId":
    "Set VITE_STEAM_APP_ID when the Steamworks app is live · Living Device builds still local",
  "home.lightReact":
    "Law: light react is lamps answering drive. Light react · Living Device lamps.",
  "coach.cmpEq":
    "Law: Y=1 iff A==B. XNOR: XOR then NOT onto Y. Living Device Y lights only on equality.",
  "coach.codeAnd":
    "Law: Y = A∧B in CODE. Edit the Code body to y = a and b, then Test structure — ports stay wired. Same seal law as a gate cell on Living Device.",
  "coach.cmosInv":
    "Law: complementary CMOS — pMOS up, nMOS down. Double-click the NOT to open CMOS depth — name both paths. Living Device structure still owns the pins.",
  "coach.shiftReg":
    "Law: chain D→Q each edge. Two registers D→r0→r1 with shared CLK. Labels r0/r1 or Q0/Q1. Trace the token on Living Device.",
  "coach.orStatic":
    "Law: Y = A∨B from duals. Static desk: reason about OR policy without live values, then Submit. Living Device stays dark on purpose.",
  "coach.voltage":
    "Law: digital is a voltage contract. Classify legal 0/1 levels vs illegal bands — Living Device levels must sit in legal rails.",
  "coach.fsmDoor":
    "Law: combinational Y(A) has no memory. A pure A→Y table cannot remember a secret sequence — you need state. Living Device must keep a register/latch.",
  "coach.counter":
    "Law: binary +1 each edge. D0=NOT Q0; each higher bit toggles when lower bits are 1. Stamp the bit once on Living Device, then widen.",
  "coach.srLatch":
    "Law: S sets, R resets; forbid SR=11. Cross-coupled NORs — hold is 00. Watch Living Device Q/Q̅ for illegal 11.",
  "coach.edgeRise":
    "Law: rising edge ≠ level. Delay A in a register; Y = A AND NOT prev on the same cycle. Living Device pulses only on the edge.",
  "coach.aluOr":
    "Law: Y = OP ? (A∨B) : (A⊕B). XOR and OR in parallel; MUX2 on OP selects the lane onto Y. Trace Living Device Y for both OP values.",
  "coach.branchPc":
    "Law: next PC = TAKEN?TGT:PC+4. Next-PC mux steers TGT vs PC+4 when branch is taken. Trace it on Living Device lamps after Test.",
  "coach.memBit":
    "Law: Q⁺ = WE?Din:Q on CLK. Mux Din vs Q with WE, capture on edge. Watch Living Device Q only change when WE is armed.",
  "coach.ring3":
    "Law: one-hot token rotates. Three regs Q0→Q1→Q2→Q0 on each posedge. Exactly one Living Device lamp should be hot.",
  "coach.gray2":
    "Law: only one bit flips per edge. Gray walk — use NOT carefully between bits. Living Device should never flip two bits at once.",
  "coach.setupHold":
    "Law: period ≥ clk→q + logic_max + setup; hold vs contamination. Setup/hold desk — prove both bounds, then seal the timing story on Living Device.",
  "coach.handshake":
    "Law: transfer = ready∧valid; backpressure stalls the producer. Watch Living Device when the path pauses — that stall is the contract, not a freeze.",
  "coach.cmosNand":
    "Law: NAND = series nMOS, parallel pMOS — Y=0 only when A=B=1. Trace the failing row from Y on Living Device depth, then name which network lost.",
  "coach.rvExplain":
    "Law: fetch→decode→RF→ALU→DMEM→WB. Defend PC→IMEM→RF path: who writes the regfile, and on which edge? Living Device spine labels must match the story.",
  "coach.jkFf":
    "Law: Q⁺ = (J∧¬Q)∨(¬K∧Q). JK on a D FF maps 00 hold, 10 set, 01 reset, 11 toggle on the clock edge — prove each row on Living Device.",
  "coach.kmapOr":
    "Law: cover 1s with power-of-two rectangles. 2-var K-map groups adjacent 1s into the simplest OR-of-ANDs — the Living Device truth is the cover.",
  "coach.shift2":
    "Law: S selects pass vs left-shift zero-fill. Pass {A1,A0} or {A0,0}. Check both S=0 and S=1 rows on Living Device.",
  "coach.fpOrder":
    "Law: IEEE float order ≠ integer magnitude. Sign/exponent/fraction + NaN/−0 pitfalls. Name one compare trap on Living Device desk.",
  "coach.uartShift":
    "Law: each baud posedge shifts SI→Q0→Q1→Q2. UART sample chain — trace the bit that is one sample late on Living Device.",
  "coach.cacheHit":
    "Law: hit = valid ∧ tag match. Compare stored tag to the address tag field; index picks the set. Living Device HIT lamp is the contract.",
  "coach.pathSynth":
    "Law: name ALU select, one timing bound, one hazard. Connect the dots on the Blueprint desk — Living Device stays dark until Submit seals the story.",
  "coach.claIdea":
    "Law: G=A∧B generate, P=A⊕B propagate. CLA computes carries from G/P in parallel — shorter than ripple. Say why Living Device critical path shrinks.",
  "coach.dec24":
    "Law: 2→4 one-hot — exactly one Yi is 1. Y0=¬A¬B … Y3=A∧B. Multi-hot means a missing inverter — count Living Device lamps.",
  "coach.priEnc":
    "Law: A beats B. Y1=A, Y0=¬A∧B, V=A∨B. If both request, output must still show A — check Living Device priority.",
  "coach.srNor":
    "Law: S sets Q, R resets; 00 holds; 11 forbidden. Cross-coupled NORs — same story as SR latch lab on Living Device Q/Q̅.",
  "coach.cmpGt":
    "Law: A>B is only A=1,B=0 → Y=A∧¬B. Check the A=0 rows aren’t lit on Living Device.",
  "coach.setupLive":
    "Law: Q samples D only on 0→1. After the edge, Q must hold while D wiggles — that is the Living Device hold window.",
  "coach.traffic":
    "Law: phase Q1Q0 → one-hot lamps. G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1. Never two greens on Living Device.",
  "coach.seq10":
    "Law: Mealy 10-detector — remember prior A, fire Y when history was 1 and current is 0. State is the prior bit on Living Device.",
  "coach.romLut":
    "Law: ROM is a pure table address→Y. For Y=A⊕B, entries 01 and 10 are 1 — don’t leave them 0. Probe Living Device Y on those addresses.",
  "coach.rvDecode":
    "Law: decode selects the ALU op. Toy opcode lane: S=0 → XOR path, S=1 → OR path. Trace S to the mux on Living Device.",
  "coach.x86Micro":
    "Law: CISC → micro-ops needs more decode state than fixed-length RV. Name one split the front-end pays for on Living Device desk.",
  "coach.plaMajority":
    "Law: majority Y = AB∨AC∨BC. SOP of the three pairwise ANDs — cover the 1s; don’t invent a fourth product. Living Device truth must match the cover.",
  "coach.metaSync":
    "Law: one FF on an async button can go metastable. Two flops in series (same clock) is the standard sync — Living Device settled lane is the goal.",
  "coach.rv32iBuild":
    "Law: PC→IMEM→RF→ALU→DMEM→WB spine. Wire the labeled path on Living Device fabric, then Core lab Sum 1..3. Structure before micro-optimizing.",
  "coach.regfilePick":
    "Law: SEL picks the slot; WE∧CLK writes D; read follows SEL. Trace the failing Living Device slot before redrawing the tree.",
  "coach.rippleAdd":
    "Law: Coutᵢ = Cinᵢ₊₁. Ripple: Cout of bit i is Cin of bit i+1. Critical path grows with width — name why CLA shortens carry. Trace carry on Living Device lamps.",
  "coach.aluWidth":
    "Law: Y[i] = OP ? (A∨B)[i] : (A⊕B)[i]. Same OP law on every bit — slice once, stamp width; don’t redraw. Living Device lanes must match OP together.",
  "mission.staticPass":
    "Law: static pass still faces demand on Living Device. Static pass · score {score} · Living Device will stress it under demand.",
  "mission.staticBadge": "static · Living Device check",
  "mission.staticNotYet":
    "Law: closed-tool fail keeps lamps dark until leave. Not yet · score {score} · Living Device stays dark on closed-tool desks.",
  "mission.blueprintHintLabel":
    "Law: blueprint hint is coach on closed-tool desks. Coach tip · Living Device.",
  "volt.gatehouse":
    "Law: gatehouse names legal vs invalid levels. Voltage Gatehouse · Living Device levels.",
  "volt.valid0": "valid 0 · Living Device",
  "volt.valid1": "valid 1 · Living Device",
  "volt.invalid":
    "Law: invalid is not a legal 0/1 on rails. Invalid · not a Living Device legal level.",
  "volt.vin": "Vin",
  "volt.specCmos":
    "Law: CMOS levels are the voltage contract on fabric. CMOS levels · Living Device.",
  "volt.specTtl": "TTL levels · Living Device",
  "onboard.title": "First hour · Living Device",
  "onboard.dismiss": "Got it · Living Device",
  "onboard.hide": "Hide checklist · Living Device",
  "volt.specCmos5": "CMOS 5V",
  "volt.specTtlLike": "TTL-like",
  "volt.vinEq": "Vin = {v} V",
  "syllabus.pace":
    "Law: syllabus pace is internal hours on labs. Syllabus pace · internal hours · Living Device labs.",
  "syllabus.certLine":
    "Cert {done}/{total} · ~{doneH}h done · ~{leftH}h left · Living Device spine",
  "syllabus.thisBeat":
    "Law: beat hours are guidance, not MIT credit. This beat ≈ {h}h · not MIT credit · Living Device still the honesty check.",
  "syllabus.pathHours":
    "Law: arc hours are estimate, not a fail timer. {label} · arc ~{h}h · Living Device.",
  "syllabus.pathTrack":
    "Law: path track hours are after cert, on lamps. Path track ~{h}+h after cert · Living Device labs.",
  "path.chooseToast":
    "Law: factory loop continues on every ISA. Choose your architecture path — factory loop continues on every ISA · Living Device still runs the lamps.",
  "path.choiceSupport":
    "Law: path choice is depth, not a wall on Living Device. Support FAQ · path choice on Living Device.",
  "path.handoffSupport":
    "Law: post-cert path is depth on Living Device — not a wall. Support FAQ · post-cert path on Living Device.",
  "toast.levelCleared": "Level cleared · Living Device held",
  "toast.bridgeHolds":
    "Law: bridge holds when lamps stay honest under load. Bridge holds · Living Device saw the lamps.",
  "toast.truthGreen":
    "Law: green truth means lamps held. Truth table green · Living Device lamps held under test.",
  "toast.celebrateSupport":
    "Law: next labs keep Living Device spine moving. Support FAQ · next labs on Living Device.",
  "toast.nextUnlockSupport":
    "Law: path choice is depth, not a wall. Support FAQ · path choice on Living Device.",
  "toast.editCodeStub":
    "Edit the Code block — body is still a stub · Living Device stays honest black-box until filled",
  "toast.buildNext":
    "Law: build next at your pace — labs stay open. Build next · Living Device labs stay open at your pace.",
  "cta.escStart": "Esc / Start · Living Device pause",
  "chrome.keyboardDeck":
    "Law: keyboard/Deck map the same Living Device loop. Keyboard · Deck-ready · Living Device loop.",
  "chrome.keyboardKeys":
    "Law: keyboard maps the MIT loop. Space pan · W wire · Del delete · ⌘Z undo · ⌘Enter test · R run Living Device · Esc pause · ? help. Support FAQ → Deck if controls feel wrong.",
  "chrome.keyboardDeckLoop": "Same Living Device loop on Steam Deck via the on-screen pad map.",
  "chrome.partsLibrary": "Parts library · Living Device",
  "chrome.whyPanel": "Why · Living Device",
  "chrome.overlayDiff": "Overlay diff · Living Device",
  "chrome.componentCode": "Component code · Living Device",
  "chrome.controller": "Controller · Living Device pad map",
  "cta.cancel": "Cancel · Living Device",
  "common.on": "On",
  "common.off": "Off",
  "common.note": "Note",
  "core.runProgram": "Run program · Living Device",
  "rail.settings": "Settings · Living Device",
  "rail.inspector": "Inspector · Living Device nets",
  "rail.toggleIconParts": "Toggle icon parts · Living Device",
  "rail.toggleGrid": "Toggle grid · Living Device",
  "rail.frameSelection": "Frame selection · Living Device",
  "rail.cleared": "Cleared · Living Device check",
  "rail.coreEfficiency":
    "Law: core efficiency is CPI honesty on lamps. Core efficiency · Living Device.",
  "shell.homeAria": `${playerBrand("en").name} home · Living Device lobby`,
  "shell.analytics": "Analytics",
  "shell.commandPaletteAria": "Command palette",
  "shell.searchActions": "Search actions… · Living Device",
  "project.notFound": "Project not found · Living Device offline here",
  "project.noActiveCircuit": "No active circuit · Living Device needs a board",
  "canvas.editorToolsAria": "Editor tools · Living Device",
  "canvas.paletteAria": "Component palette · Living Device",
  "versions.namePlaceholder": "Version name · Living Device",
  "versions.kindAuto": "auto · Living Device",
  "versions.kindNamed": "named · Living Device",
  "versions.partsWires": "{parts} parts · {wires} wires · Living Device",
  "versions.diffSummary": "+{added} / −{removed} / ↔{moved} · Living Device",
  "layers.namePlaceholder": "Layer name · Living Device",
  "status.seeShareReport": "see Share report · Living Device",
  "status.logisimWarnSuffix": " · {n} Living Device warn",
  "budget.limitGatesArea": "/ limit {g}g · area {a} · Living Device",
  "budget.freeCost": "Bridge cost on Living Device · {g}g · {w}n · delay≈{d}",
  "budget.gates": "gates {g}/{max}{over}",
  "budget.delay": "delay {d}/{max}{over}",
  "budget.area": "area cap {max}",
  "budget.nets": "{w} nets",
  "budget.over": " OVER",
  "metrics.cps": "CPS",
  "metrics.parts": "Parts",
  "rail.throughput": "Throughput · Living Device",
  "rail.activity": "Activity · Living Device",
  "throughput.bottleneck": "Bottleneck: {node} — {reason}",
  "throughput.reason.critical-path": "longest delay path",
  "throughput.reason.contention": "drivers fighting on one net",
  "throughput.reason.starved": "nothing reaching output",
  "throughput.reason.none": "flowing freely",
  "throughput.crossroadsResult": "Crossroads result",
  "throughput.crossroadsMet": "Demand met",
  "throughput.crossroadsNotMet": "Demand not met",
  "throughput.crossroadsItems": "{delivered}/{target} items · {window} ps",
  "throughput.explain": "Explain missed workload",
  "throughput.explainTitle": "Causal workload explanation",
  "throughput.explainClose": "Hide explanation",
  "throughput.causalGoal": "Missed workload goal: {accepted}/{target} accepted",
  "throughput.causalNoData": "Workload goal has no transaction data",
  "throughput.causalBackpressure": "Backpressured offer on {channel}",
  "throughput.causalAccepted": "Accepted work on {channel}",
  "throughput.causalAcceptedCount": "{accepted} transactions accepted",
  "throughput.causalInspect": "Inspect {node}",
  "rail.freePlay": "Free play · Living Device",
  "rail.startFirstLight": "Start First light · Living Device",
  "rail.continueBothAgree": "Continue · Both must agree on Living Device",
  "rail.openElectiveRing":
    "Law: elective still runs physics on Living Device. Open elective · Ring of three · Living Device still runs physics.",
  "rail.replayFirstLight": "Replay First light · Living Device",
  "rail.firstSession": "First session · light Living Device",
  "rail.openPathQuiz":
    "Law: path transfer quiz is offline closed-tool on purpose. Open path transfer quiz · Living Device offline during closed tool.",
  "rail.pathDelayedSupport":
    "Law: delayed path quiz is spaced transfer on Living Device. Support FAQ · delayed path quiz on Living Device.",
  "rail.stillRequired": "Still required — click to open · Living Device waits",
  "rail.requiredBeat":
    "Law: required beat is on the spine path. Beat {beat}/{beats}{theme} · Living Device.",
  "rail.gate1First":
    "Law: Gate-1 cert first, then lab stages unlock. Gate-1 certification first — Living Device spine unlocks lab stages after 17/17.",
  "rail.related": "Law: related labs deepen the same law on fabric. Related · Living Device path.",
  "glossary.exampleLabel": "Example · Living Device:",
  "rail.labGlossary":
    "Law: lab glossary is MIT terms on fabric. Lab glossary · Living Device terms.",
  "rail.crystallize": "Unlock",
  "rail.promise": "Promise · Living Device contract",
  "rail.arrange": "Arrange",
  "rail.compare": "Compare · Living Device versions",
  "rail.restore": "Restore · Living Device version",
  "rail.achievement":
    "Law: achievement rail tracks path mastery. Achievement · Living Device path.",
  "home.tryAgain": "Try again",
  "home.scaleLadder": "Scale ladder · Living Device growth",
  "home.boardFoundryTeaserTitle":
    "Law: Board Foundry is optional endgame after core. Hardware Bridge · Board Foundry (optional endgame) · after Living Device core.",
  "home.boardFoundryTeaserBlurb":
    "Law: Board Foundry is optional endgame after Living Device core — not a mandatory grind. After your RISC-V system lives on Living Device: FPGA pins → carrier board → physical product. Not the next mandatory mission.",
  "home.boardFoundryTeaserLock":
    "Law: own a programmable core before FPGA bridge. Locked specialization — unlock path: own a programmable Living Device core, then FPGA bridge. Support FAQ · path choice.",
  "home.examCleared":
    "Law: exam cleared — lab cert still unlocks paths. Exam cleared · Living Device lab cert still unlocks paths.",
  "home.delayedRetrieval": "Delayed retrieval · Living Device memory",
  "home.architecturePaths":
    "Law: architecture paths deepen factory labs after cert. Architecture paths · Living Device factory.",
  "home.refresh": "Refresh projects",
  "rail.stateMachines": "State machines",
  "rail.placeCounterFsm": "Insert 2-bit counter",
  "rail.hdlExport": "HDL export · Living Device",
  "rail.openShareExports":
    "Law: Share exports leave this device as files. Open Share exports · Living Device netlist leaves this device.",
  "rail.runInverterStar": "Run inverter.star · Living Device fabric",
  "rail.selection": "Selection · Living Device parts",
  "rail.viewStructuralHdl": "View structural HDL · Living Device ports stub",
  "rail.structuralPinStub":
    "Law: stub is not full export. Structural pin stub · not full-circuit export · Living Device still the lamp truth.",
  "mission.firstStimulus": "First stimulus · Living Device inputs",
  "mission.yourOutputs": "Your outputs · Living Device pins",
  "mission.demandGoal": "Deliver ≥ {n} items within {window} ns · Living Device demand",
  "mission.demandDelivered": "{n} delivered",
  "assess.simulateClosed": "Simulate closed-tool",
  "home.brand": `${playerBrand("en").name} · Living Device`,

  "living.deviceTitle": "Living Device",
  "play.howItWorks": "How it works",
  "mission.reviewTitle": "Last test compared with your prediction",
  "mission.reviewInputs": "For inputs:",
  "mission.reviewOutput": "Output",
  "mission.reviewPredicted": "Predicted",
  "mission.reviewObserved": "Measured",
  "mission.reviewExpected": "Goal",
  "mission.reviewUnknown":
    "An output is still undefined. Check its connections and input signals before judging your prediction.",
  "mission.reviewCircuit":
    "The circuit differs from the goal for these inputs. Trace the signal path and change the circuit; matching a prediction alone does not prove it works.",
  "mission.reviewRevised":
    "The circuit matches the goal for these inputs, but your prediction differed. Compare the input and measured output to revise your explanation. A mistaken prediction does not block a working circuit.",
  "mission.reviewMatched":
    "Your prediction matches the measured output and the goal for these inputs. Check the other input combinations before drawing a broader conclusion.",
  "living.displayTitle": "Your display",
  "living.displayPaused": "Paused",
  "living.displayPixels": "Pixels per run",
  "living.displayBudget": "Settling budget",
  "living.displayDelivered": "Delivered on time",
  "living.displayLegend": "1 lit · 0 dark · + missing · ? unknown",
  "living.matrixSummary": "{lit} lit, {dark} dark, {missing} missing, {unknown} unknown.",
  "living.pixelUnknown": "Unknown signal. Connect and drive this output to 0 or 1.",
  "living.displayRun": "Run the circuit to see which pixels it can deliver.",
  "living.displayLate":
    "{n} pixels missed the {budget} ps budget. Shorten their signal paths or build parallel paths, then run again.",
  "living.displayUntimed": "Run with timing enabled to measure how quickly your pixels arrive.",
  "living.displayMissing":
    "{n} pixels still need a defined output. Connect and drive each output to 0 or 1. Both count.",
  "living.displayComplete": "Frame delivered. Raise demand when you want the next challenge.",
  "living.compactBlurb": "Optional workload. Raise it when you want to stress-test this circuit.",
  "living.compactDemand": "Demand",
  "living.compactCapacity": "Capacity",
  "living.compactOrder": "Order",
  "living.compactMet": "On target",
  "living.compactStarved": "Needs work",
  "living.compactEase": "Ease",
  "living.compactRaise": "Raise demand",
  "living.compactTier.lamp": "Lamp",
  "living.compactTier.matrix": "Matrix",
  "living.compactTier.color": "16-pixel panel",
  "living.compactTier.panel": "32-pixel panel",
  "living.compactTier.console": "Full display",
  "living.compactTier.computer": "Fast display",
  "living.deviceBlurb":
    "Law: Living Device is the honesty display for lamp truth. Living Device is the honesty display — optional Demand Dial pressure invites Make Chip when you want width on Living Device.",
  "living.headerSupport": "Support FAQ · Living Device fabric",
  "living.simOffHint":
    "Law: dark fabric means sim off or no lamp drive. Sim off — wire a lamp or run sim to light the Living Device fabric.",
  "living.demandLabel":
    "Law: Demand Dial is optional Living Device pressure. Demand dial · optional Living Device pressure.",
  "living.demandEaseAria": "Law: ease Living Device demand — optional pressure, not a fail timer.",
  "living.demandRaiseAria":
    "Law: raise Living Device demand one tier — optional pressure, not a fail timer.",
  "living.demandMinHint":
    "Law: min demand is lamp tier — raise only when you want empty sockets. Minimum demand · Lamp tier — raise when you want empty sockets on Living Device.",
  "living.demandMaxHint":
    "Law: max demand is computer tier — stamp width instead of cranking FOMO. Max demand · Computer tier — optional Make Chip and stamp width on Living Device instead of cranking higher.",
  "living.demandMaxMakeChip":
    "Law: max demand growth is optional Make Chip stamp width, not higher FOMO. Next growth is optional Make Chip → stamp width into Living Device fabric — not a higher demand wall.",
  "living.demandLevelAria": "Law: demand level {n} · {tier} · Living Device optional pressure.",
  "living.tier.computer": "Computer · Living Device max",
  "living.tier.console": "Console · Living Device",
  "living.tier.panel": "Display panel · Living Device",
  "living.tier.color": "Color panel · Living Device",
  "living.tier.matrix": "Law: matrix tier is denser lamp fabric. Matrix · Living Device lamps.",
  "living.tier.lamp": "Law: lamp tier is first light on fabric. Lamp · Living Device first light.",
  "living.demandRaise":
    "Law: raise demand when ready — optional Living Device pressure, not a fail timer.",
  "living.demandSupport":
    "Law: Demand Dial is optional on Living Device. Support FAQ · Demand Dial.",
  "living.demandEase": "Law: ease demand · Living Device optional pressure.",
  "living.demandMet":
    "Law: flowing means demand met on Living Device — optional Make Chip to scale when you want width.",
  "living.demandStarved":
    "Law: starved is optional width pressure when you want it. Starved — bottleneck on Living Device · optional stamp chips or add lamps when you want width.",
  "living.resolution": "{n}×{n} · Living Device",
  "living.refresh": "{n} Hz · Living Device",
  "living.colorDepth": "{n}-bit color · Living Device",
  "living.makeChipTip":
    "Law: when it works, Make Chip → stamp; demand only if you want pressure. When it works, Make Chip → stamp into a larger Living Device → optional demand if you want pressure.",
  "living.guideSupport": "Support FAQ · Living Device guide",
  "living.clearDemandNudgeBlurb":
    "Law: clear unlocks optional Demand Dial — raise only if you want. Clear unlocked optional Demand Dial pressure on Living Device — raise it if you want, or Make Chip when hierarchy helps.",
  "living.clearDemandNudgeGoal":
    "Law: optional demand — Make Chip loop on Living Device when you want width, not a fail wall.",
  "living.coachFlowingBlurb":
    "Law: demand met — Make Chip only when you want reusable width. Demand is met on Living Device. When you want width, select the region and Make Chip to reuse it.",
  "living.coachFlowingGoal":
    "Law: flowing means optional Make Chip seal when hierarchy helps. Flowing — optional Make Chip seal on Living Device.",
  "living.coachStarvedBlurb":
    "Law: optional pressure is not a fail wall. Optional pressure: place more LED/Pixel/Output, or Make Chip and stamp what already works on Living Device. Not a fail timer.",
  "living.coachStarvedGoal":
    "Law: fabric hungry is optional stamp/light pressure. Fabric hungry — optional: stamp or light more Living Device lamps.",
  "living.coachFirstGlowBlurb":
    "Law: first glow is fabric mirroring LED — optional demand/Make Chip next. Living Device fabric mirrored your LED. When you want more pressure, raise demand or Make Chip — optional.",
  "living.raiseDemandGuideBlurb":
    "Law: Demand Dial is optional invitation, not FOMO. Optional: turn the Demand Dial so empty sockets can starve — an invitation to Make Chip / stamp on Living Device when you want pressure.",
  "living.idleGuideBlurb":
    "Law: Living Device is honesty fabric, not a FOMO meter. Drive an LED or Output and run sim — Living Device is the honesty fabric, not a FOMO meter.",
  "living.idleGuideGoal": "Law: light Living Device display — honesty fabric, not FOMO.",
  "living.stampGuideBlurb":
    "Law: seal then stamp only when the law held on lamps. A sealed chip is armed — click the board or inventory to stamp into Living Device fabric when you want hierarchy.",
  "living.stampGuideGoal":
    "Law: stamp sealed chip into fabric when hierarchy helps. Stamp your chip into Living Device.",
  "living.coachFirstGlowGoal": "Law: first glow is Living Device fabric — lamps still decide.",
  "toast.makeChipBlurb":
    "Law: seal once, stamp width. {name} is now a reusable machine — stamp into Living Device fabric when you want width (optional Demand Dial is pressure, not a timer).",
  "toast.makeChipGoal":
    "Law: sealed chip is ready to stamp when hierarchy helps. Chip sealed — stamp Living Device.",
  "status.chipName": "Chip {n} · Living Device",
  "status.makeChipSealedPorts":
    "Law: ports are the sealed contract. Make Chip · sealed {name} · {n} ports — stamp copies, wire ports, or double-click guts on Living Device.",
  "status.makeChipSealed":
    "Law: seal arms stamp. Make Chip · sealed {name} — armed to stamp into Living Device fabric (Esc cancels arm).",
  "living.dark": "off · Living Device dark",
  "living.lit": "on · Living Device",
  "living.emptySocket":
    "Law: empty socket is optional demand, not a fail wall. Empty · optional demand on Living Device, stamp Make Chip, or wire lamps.",
  "living.matrixAria": "Living Device pixel matrix",
  "living.coverageDetail": "{have}/{need} emitters · Living Device coverage",
  "living.coverage": "Living Device fabric · emitters vs demand",
  "living.capacityLabel": "Factory capacity · Living Device",
  "living.capacityDetail": "{have}/{need} capacity · stamp chips to scale",
  "living.orderLabel": "Display order · this run",
  "living.orderDetail": "{accepted}/{target} accepted · {shortfall} remaining",
  "living.bottleneckChips":
    "Law: starved on sealed width — Make Chip, then stamp copies so Demand Dial can flow.",
  "living.bottleneckDepth":
    "Law: open a sealed chip (hierarchy depth) or stamp more instances to feed higher demand.",
  "living.bottleneckThroughput":
    "Law: run sim so Living Device proves refresh under this demand tier.",
  "living.bottleneckEmitters":
    "Law: wire more lamps/pixels or ease Demand Dial — empty sockets are optional pressure.",
  "home.loopFactory": "Build → Test → Make Chip → stamp → scale",
  "share.localOnlySteam":
    "Law: local data; Steam maps achievements when AppID is live. Local-only data · Living Device progress. Steam maps achievements via steam/achievements.map.json when AppID is live.",
  "share.structuralVhdl":
    "Law: structural VHDL is netlist export of fabric. Structural VHDL · Living Device netlist.",
  "share.importLogisim":
    "Law: import classifies; then Test. Import Logisim · classify onto Living Device fabric.",
  "share.importOk": "ok",
  "share.importBlocked": "blocked",
  "share.aiAssist": "AI assist · Living Device proposal",
  "share.aiTypedTools":
    "Typed tools on a proposal document — never raw project JSON. Living Device apply is explicit accept.",
  "share.aiSupport": "Support FAQ · AI proposal on Living Device",
  "share.draftAnd":
    "Law: draft AND is a proposal until accept. Draft AND gate · Living Device proposal.",
  "share.acceptAll": "Accept all · Living Device",
  "share.acceptSelected": "Accept selected · apply to Living Device fabric",
  "share.semanticDiff": "Semantic diff · review before Living Device apply",
  "share.ghostParts": "Ghost parts · Living Device preview",
  "share.noRunsYet": "No runs yet · Living Device idle",
  "share.structuralPinView":
    "Law: structural pins are not sequential truth. Structural pin view · simulator owns real behavior for sequential / complex parts — Living Device lamps still decide.",
  "share.editDefLive":
    "Law: def edits update ports; sim still owns truth. Edit the def — inputs/outputs on the block update immediately. Wire them and run sim so Living Device lamps prove behavior.",
  "share.logisimSecure":
    "Law: unknown pieces preserved, never dropped silently. Secure parse with classification — unknown pieces are preserved, never dropped silently. Living Device import report stays navigable. Support FAQ · Logisim.",
  "share.logisimParityNote":
    "Law: classified import shell — not full Logisim-evolution parity. Secure .circ shell classifies every object; weighted parity is incomplete on purpose · Living Device. Support FAQ · Logisim.",
  "share.importSupport": "Support FAQ · Logisim import on Living Device",
  "rail.allStagesClear":
    "Law: spine clear opens pipeline electives; machine still runs. All stages cleared — pipeline electives open · Living Device still runs the machine.",
  "a11y.skipMain": "Skip to main content",
  "app.brand": playerBrand("en").name,
  "project.studioFailed": "Studio failed to open · retry or Support FAQ · Living Device",
  "project.retry": "Retry · Living Device",
  "cmos.implDepth":
    "Law: implementation depth is inside the block. Implementation depth · Living Device inside the block.",
  "cmos.samePartDetail":
    "Law: CMOS is detail of the same part, not another game. Same part, chosen detail on Living Device — not another game. CMOS lives inside the block.",
  "cmos.placeElaborated":
    "Law: elaborated net still needs wire + Test. Place elaborated net on Living Device board.",
  "dock.missionCleared": "Mission complete",
  "dock.reviewCircuit": "Law: review circuit before Next. Review Living Device circuit.",
  "dock.clearedWarm": "Your circuit passed every tested input combination.",
  "dock.certTrackDone":
    "Law: cert track done — choose machine-story depth; factory stays open. Certification track finished. Next: choose how hard the machine story gets · Living Device factory stays open.",
  "dock.choosePath":
    "Law: choose path is depth choice on honest lamps. Choose path · Living Device.",
  "dock.nextMission":
    "Law: next mission still enforces physics on lamps. Next mission · Living Device.",
  "dock.nextMissionAria":
    "Law: next mission still enforces physics on lamps. Next mission · Living Device still enforces physics.",
  "railHost.archWorkbench": "Architecture workbench",
  "canvas.saveVersion": "Save version · Living Device checkpoint",
  "research.earned": "Earned",
  "research.on": "ON",
  "research.do": "Research",
  "research.researched": "Researched · {title} · Living Device unlock",
  "research.researchedPlain": "Researched",
  "home.syllabusTeaser":
    "Law: boolean → sequential → datapath on Living Device lamps; electives deepen CMOS, hazards, buses, FSMs. MIT-paced boolean → sequential → datapath on Living Device. After spine stages, specialty electives (CMOS atoms, static/dynamic hazards, tri-state/open-drain, Mealy/Moore, branch-predict) stay closed-tool depth — lamps still decide.",
  "home.syllabusHoursHonesty":
    "Law: hours are internal estimates, not MIT credit. MIT-paced boolean → sequential → datapath. Hours are internal estimates, not MIT credit. Living Device labs stay the honesty path.",
  "syllabus.week1Title":
    "Law: week 1 is boolean + gates on fabric. Boolean + gates · Living Device.",
  "syllabus.week1Focus":
    "Law: week 1 seals AND/OR/NOT, mux, K-maps on lamps. AND/OR/NOT, mux, K-maps, first living truths on Living Device.",
  "syllabus.week2Title":
    "Law: arithmetic + CMOS intuition on lamps. Arithmetic + CMOS intuition · Living Device.",
  "syllabus.week2Focus":
    "Law: week 2 is adders, compare, CODE, static CMOS. Adders, compare, CODE blocks, static CMOS sanity · Living Device.",
  "syllabus.week3Title": "Sequential + timing · Living Device",
  "syllabus.week3Focus":
    "Law: week 3 is edges — latches, FF, counters, setup/hold. Latches, FF, counters, setup/hold, UART shift on Living Device edges.",
  "syllabus.weekLabel": "Week {n} · Living Device",
  "syllabus.hoursUnit": "{h}h",
  "cmos.elaborate":
    "Law: elaborate expands structure into the fabric. Elaborate · Living Device netlist.",
  "cmos.codeToCircuit":
    "Law: code→circuit is structure when feasible; lamps still decide. Code → circuit on Living Device (structure when feasible).",
  "cmos.editFetList":
    "Law: FET list is advanced netlist edit. Edit FET list · Living Device advanced.",
  "cmos.addFet": "+ FET · Living Device",
  "cmos.singleStatic":
    "Law: single static CMOS is one complementary stack. Single static CMOS on Living Device?",
  "readiness.disclaimer":
    "Internal MIT 6.1910–aligned readiness standard. Not MIT credit, approval, or endorsement.",
  "readiness.productName": playerBrand("en").name,
  "mission.done": "Done · Living Device clear",
  "status.alreadyOnGrid": "Already on Living Device grid",
  "status.snappedN": "Snapped {n} to grid · Living Device layout",
  "status.wireNameCleared":
    "Law: clearing a wire name unlabels the net. Wire name cleared · Living Device net unlabeled.",
  "status.namedWire":
    "Law: named nets stay legible under Why. Named wire “{name}” · Living Device net label.",
  "status.ungroupedN": "Ungrouped {n} (⌘⇧G) · Living Device layout",
  "status.broughtForward":
    "Law: z-order is chrome; nets still decide. Brought forward (⌘]) · Living Device z-order.",
  "status.lockedN":
    "Law: lock seals work against delete. Locked {n} (⌘L) · Living Device seals work.",
  "status.unlockedN": "Unlocked {n} (⌘L) · Living Device editable again",
  "status.invertedN": "Inverted ({n}) · Living Device",
  "status.selectedWiresN":
    "Law: multi-select is nets under edit. Selected {n} wire(s) (⌘⇧A) · Living Device nets.",
  "status.selectedN": "Selected {n} · Living Device",
  "status.nothingSelect": "Nothing to select · Living Device selection empty",
  "status.styleAppliedN": "Style applied to {n} · Living Device chrome only",
  "status.nothingUpdated": "Nothing updated on Living Device",
  "status.replacedN":
    "Law: replace keeps nets when possible. Replaced {n} → {name} · Living Device keeps nets when possible.",
  "status.nothingReplaced":
    "Law: replace no-op leaves fabric unchanged. Nothing replaced · Living Device fabric unchanged.",
  "status.duplicatedInPlace":
    "Law: duplicate grows fabric; wire ports next. Duplicated in place ({n}) · Living Device fabric grew.",
  "status.mirroredH": "Mirrored duplicate (H) · Living Device fabric grew",
  "status.pastedInPlace":
    "Law: paste grows fabric; Test still owns honesty. Pasted in place ({n}) · Living Device fabric grew.",
  "status.hoverPinConnect":
    "Law: wire needs two pin endpoints on fabric. Hover a pin to connect · Living Device path needs endpoints.",
  "status.clickPinStart":
    "Law: wire starts on a pin endpoint. Click a pin to start · Living Device waits for the wire.",
  "status.wireDragCancelled": "Wire cancelled. Drag from a pin to connect.",
  "status.selectedConnectedWires":
    "Law: connected multi-select follows net topology. Selected {n} connected wire(s) · Living Device nets.",
  "mission.skillsLine":
    "Law: skills ready count rides the spine. Skills {ready}/{total} · Living Device spine.",
  "labels.signal": "signal · Living Device",
  "labels.netPin": "net · {pin} · Living Device",
  "status.selected": "Selected on Living Device",
  "status.wireDeselected":
    "Law: deselect updates selection, not nets. Wire deselected · Living Device selection updated.",
  "status.wiresN": "Law: wire count is net topology on fabric. {n} wire(s) on Living Device.",
  "status.shiftDragAdd":
    "⇧-drag: add to selection · then Make Chip when the slice is reusable on Living Device",
  "status.dragToSelect": "Drag to select · Living Device multi-select",
  "status.framedSelection": "Framed selection · Living Device",
  "status.framedAll": "Framed all · Living Device",
  "status.flowOn": "Flow animation on · Living Device",
  "status.flowOff":
    "Law: flow chrome off; values still update. Flow animation off · Living Device values still update.",
  "status.guidesOn": "Guides on · Living Device",
  "status.guidesOff": "Guides off · Living Device",
  "status.magnetOn":
    "Law: magnet snaps pins so wires hit endpoints. Magnet on · pins snap for Living Device wires.",
  "status.magnetOff":
    "Law: free place can miss pins — watch endpoints. Magnet off · free place (wires may miss pins on Living Device).",
  "status.gridOn": "Grid on · Living Device",
  "status.gridOff": "Grid off · Living Device",
  "status.labelsOn": "Law: labels on show pin names on fabric. Labels on · Living Device.",
  "status.labelsOff":
    "Law: labels off hide pin names; nets still real. Labels off · Living Device.",
  "status.deletedParts": "Deleted {detail} · Living Device fabric updated",
  "status.movedParts": "Moved {n} part(s) (grid {step}px) · Living Device layout",
  "status.logisimPlaceFailed":
    "Law: failed place leaves fabric unchanged. Logisim place failed · Living Device fabric unchanged.",
  "status.importClassified":
    "Law: classified with nothing to place leaves fabric unchanged. Import classified (nothing to place) · Living Device fabric unchanged.",
  "status.importBlocked":
    "Law: blocked import leaves fabric unchanged. Import blocked · Living Device fabric unchanged.",
  "status.noExplanation":
    "Law: Why needs a sim run and a selected net. No explanation for this net yet · run sim and ask Why on Living Device.",
  "status.svgExportFailed":
    "Law: SVG snapshot fail stays on-device. SVG export failed · Living Device snapshot stayed local.",
  "status.svgExportFailedMsg":
    "Law: SVG snapshot fail stays on-device. SVG export failed: {msg} · Living Device snapshot stayed local.",
  "status.openFailed": "Law: open fail leaves fabric unchanged. Open failed · Living Device.",
  "status.labelPinsMatch":
    "Law: label pins to match the mission names. Label pins to match the mission · Living Device mirrors names.",
  "status.overBudget":
    "Law: over budget is a bridge-trim signal before seal. Over budget — trim the bridge before Make Chip seal · Living Device still counts every gate.",
  "status.blueprintColon": "Blueprint: {title} · Living Device stays dark on closed-tool desks",
  "status.soundMuted":
    "Law: mute only silences the clear chime — lamps still light. Sound muted · Living Device clear chime off.",
  "status.soundOn":
    "Law: clear chime arms when sound is on — lamps still decide clear. Sound on · Living Device clear chime armed.",
  "status.restoreFailed":
    "Law: restore fail leaves fabric unchanged. Restore failed · Living Device fabric unchanged.",
  "status.minispecPlaced":
    "Minispec {name} Bit#({w}) → {parts} parts, area≈{area}, delay≈{delay} · Living Device fabric",
  "status.explainEq": "{pretty} = {val} · Living Device",
  "status.nothingDeleted": "Nothing deleted · Living Device fabric unchanged",
  "status.languagePt": "Language: Português (Brasil) · Living Device chrome follows",
  "status.languageEn": "Language: English · Living Device",
  "status.coreRunFailed":
    "Law: Core fail means path or program miss on lamps. Core run failed · check Living Device path and Arch tab → Core lab.",
  "status.readCoachTip":
    "Law: coach tip names the miss; lamps still show it. Read the coach tip · Living Device still shows the miss.",
  "status.pinValuesOn":
    "Law: read 0/1/X/Z on the nets. Pin values on · read 0/1/X/Z on Living Device nets.",
  "status.pinValuesHidden":
    "Law: lamps stay; 01 reveals net digits. Pin values hidden · Living Device lamps stay; press 01 to read nets.",
  "status.logisimCirc":
    "Law: Logisim import is classified onto fabric, never silent drop. Logisim .circ ({profile}) · classified onto Living Device fabric.",
  "status.livingModelRestored": "Living Device model restored",
  "status.locked": "Law: locked gate waits on prior law on lamps. Locked · Living Device gate.",
  "status.unlocked": "Law: unlocked gate opens path depth on lamps. Unlocked · Living Device gate.",
  "pred.q_0_before_first_rise": "Q=0 before first rise",
  "pred.q_1_at_start": "Q=1 at start",
  "pred.q_1_before_first_rise": "Q=1 before first rise",
  "pred.y_0_if_a_0": "Y=0 if A=0",
  "pred.y_0_if_a_b_0": "Y=0 if A=B=0",
  "pred.y_0_if_a_b_0_and_in_code": "Y=0 if A=B=0 (AND in code)",
  "pred.y_0_if_a_b_0_and": "Y=0 if A=B=0 (AND)",
  "pred.y_0_if_s_0_selects_a_0": "Y=0 if S=0 selects A=0",
  "pred.y_1_if_a_0_cmos_inv": "Y=1 if A=0 (CMOS INV)",
  "pred.y_1_if_a_0_not": "Y=1 if A=0 (NOT)",
  "pred.y_1_if_a_0_after_delay": "Y=1 if A=0 (after delay)",
  "pred.y_1_if_a_b_0": "Y=1 if A=B=0",
  "pred.y_1_if_a_b_0_nand": "Y=1 if A=B=0 (NAND)",
  "pred.y_1_if_a_b_0_equal": "Y=1 if A=B=0 (equal)",
  "pred.y_1_if_a_b_op_0": "Y=1 if A=B=OP=0",
  "pred.y_1_if_s_0_selects_a_0": "Y=1 if S=0 selects A=0",
  "pred.q_0_at_start_t0_clk0": "Q=0 at start (T=0,CLK=0)",
  "coach.mutexMultiHot":
    "Law: SAFE is one-hot. Multi-hot/unsafe when two lamps are 1 — exactly one of G/Y/R may be hot on Living Device.",
  "status.predLockedOk":
    "Law: locked prediction still needs lamp proof. Prediction locked — looks right. Run it and watch Living Device lamps.",
  "status.predLockedCompare":
    "Law: compare locked prediction to lamps. Prediction locked — compare with Living Device lamps.",
  "fail.inPrefix": " · in {bits} · Living Device row",
  "fail.badPrefix": " · bad {outs} on Living Device",
  "canvas.toolSelect": "Select (V) · Living Device",
  "canvas.toolPlace": "Place (P) · Living Device",
  "canvas.toolWire": "Wire (W) · Living Device",
  "canvas.undo": "Undo · Living Device",
  "canvas.simNodes": "Sim: {n} nodes · Living Device",
  "canvas.inputDrive": "Input {id}… = {val} · Living Device",
  "canvas.exportNeedsProject": "Export needs a saved project · Living Device netlist",
  "canvas.simOscillation": "Oscillation on Living Device? deltas={n}",
  "canvas.simSettled": "Settled in {n} delta(s) · Living Device stable",
  "canvas.placedType": "Placed {name} · Living Device fabric",
  "canvas.redo": "Redo · Living Device",
  "canvas.runSim": "Run sim · Living Device",
  "canvas.exportGit": "Export Git · Living Device",
  "mission.next": "Next · Living Device spine",
  "cmos.vdd": "VDD · Living Device rail",
  "cmos.gnd": "GND · Living Device rail",
  "rail.freePlayPlain": "Free play · Living Device sandbox",
  "home.startCert": "Start first build",
  "home.newCert": "New certification",
  "home.continue": "Continue project",
  "home.continueBeat":
    "Law: resume beat when ready — lamps still decide. Resume beat {beat}/{beats}{theme} · Living Device.",
  "home.blank":
    "Law: blank board is free play on Living Device. Blank board · free play on Living Device · Support FAQ if softlocked.",
  "home.offline":
    "Law: offline is local-only — Living Device still runs. Offline — local only · Living Device still runs.",
  "home.resetProgress":
    "Law: start certification over restarts the Living Device spine. Start certification over · Living Device spine restarts.",
  "settings.keyboard": "Keyboard · Living Device",
  "settings.support": "Support · Living Device FAQ",
  "settings.playtime": "Studio time · Living Device",
  "settings.language": "Language · Living Device",
  "settings.softlock":
    "Law: softlock escape is last resort after export backup. Softlock escape · Living Device spine restart.",
  "settings.softlockBtn":
    "Law: start certification over is spine restart, not a fabric wipe of physics. Start certification over… · Living Device spine.",
  "settings.softlockPrefsBtn":
    "Law: softlock prefs reset is last-resort spine restart after backup. Reset progress + preferences… · Living Device spine restarts.",
  "home.resetProgressAndPrefs":
    "Law: reset progress+prefs restarts spine after export backup. Reset progress + preferences · Living Device spine restarts.",
  "pause.keymapTitle": "Keyboard shortcuts",
  "chrome.offlineDesktop": "Offline desktop · Living Device local-first",
  "prompt.wireName": "Wire / net name",
  "tour.next": "Next · Living Device",
  "tour.done": "Done · Living Device",
  "chrome.controllerTipBody":
    "Law: pad maps Test/Undo; lamps stay top-right. First pad detected. Steam Deck glyphs: Living Device is top-right. [A] Test · [B] Undo · Start pause. Support FAQ · Deck.",
  "chrome.stampModeSupport": "Support FAQ · stamp chips on Living Device",
  "chrome.stampModeCancel":
    "Law: Esc clears stamp arm without placing. Stamp arm cleared · Living Device stamp cancelled.",
  "chrome.stampModeGoal":
    "Law: stamp mode arms a sealed chip for fabric. Stamp mode · {name} armed for Living Device.",
  "chrome.deckGlyphs":
    "Law: [A] Test · [B] Undo · lamps top-right. [A] Test · [B] Undo · [☰] Pause · [L]/[R] zoom · Living Device top-right.",
  "home.steamWishlist":
    "Law: wishlist is store interest — factory playable now on lamps. Wishlist on Steam · Living Device factory.",
  "pred.q0_q1_0_before_first_edge": "Q0=Q1=0 before first edge",
  "pred.q0_q1_1_before_first_edge": "Q0=Q1=1 before first edge",
  "banner.offline":
    "Law: offline edits stay local on Living Device — progress is local-first. Offline — edits stay on this Living Device (Steam Deck / plane mode OK). Progress is local; Support FAQ → backup.",
  "settings.historyTip":
    "Law: name a version before risky refactors; export is not Git. Name a version before risky Living Device refactors. Figma-style checkpoints are not Git — export a backup too. Support FAQ · progress.",
  "history.supportFaq": "Support FAQ · history on Living Device",
  "exam.tipPracticeBlurb":
    "Law: wrong answers name the domain to re-lab — retrieval, not rank. Wrong answers name the domain to re-lab on Living Device. MIT mastery is retrieval, not rank. Support FAQ · exam.",
  "quiz.modePracticeBlurb":
    "Law: wrong answers name repair labs. Wrong answers name domains to re-lab on Living Device. MIT mastery is repair, not a perfect first try. Support FAQ on Home if softlock or backup help is needed.",
  "studio.crashBody":
    "Law: crash keeps project local — retry before wipe. Error: {msg}. Retry keeps you in this project. Living Device circuits should still be on disk. Softlock? Support FAQ · crash.",
  "home.crashBody": "Your local circuits should still be saved after this error: {msg}.",
  "coach.genericFail":
    "Fix the first failing row: trace the wrong output backward, correct its first bad driver, and test again; open Support FAQ only if the pin rule is unclear.",
  "coach.throughputBottleneck":
    "Throughput says the limit is {node} ({reason}). Check that part's delay or reroute around it before re-testing.",
  "coach.vectorBackward":
    "Law: reverse from the bad lamp. Bad {out} on Living Device for {vector} — trace that output backward pin-to-pin, fix the first wrong driver.",
  "coach.failVectorTip":
    "Law: reverse from the bad lamp. Fail vector {vector} → bad {out} on Living Device. Trace backward (Why), fix the driver, re-test that row.",
  "banner.offlineTip":
    "Law: reload keeps local Living Device progress — backup before device switch. Edits stay local on Living Device. Reload keeps progress. Switching devices? Support FAQ → backup, or export first.",
  "banner.offlineSupport":
    "Law: offline is local-first on Living Device. Support FAQ · offline on Living Device.",
  "settings.achievementsTip":
    "Law: achievements mirror mastery, not loot. Achievements mirror Living Device mastery, not loot. Grey rows are still ahead — earn them by clearing labs. Support FAQ · achievements.",
  "settings.achievementsSupport":
    "Law: achievements mirror Living Device mastery — not a store wall. Support FAQ · achievements on Living Device.",
  "home.resetBlurb":
    "Law: reset clears cert, not sealed files. Clears certification progress, exam, and onboarding on this device. Saved Living Device circuits stay unless you wipe them. Prefer Support FAQ → softlock before reset.",
  "settings.softlockBlurb":
    "Law: softlock reset clears cert rows, not circuit files. Clears certification progress on this device. Saved Living Device circuits stay. Same control as Home → Start over. Prefer Support FAQ rescue first.",
  "home.resetPrefsBlurb":
    "Law: prefs wipe is separate from circuits. Also clears UI scale, mute, deck layout, motion, and locale prefs if a softlock leaves the Living Device chrome unreadable. Support FAQ first.",
  "quiz.pathUnlockNote":
    "Law: exam badge ≠ path unlock; lab cert does. Exam is a readiness badge — architecture paths unlock after lab cert (17/17) on Living Device. Support FAQ · exam.",
  "home.pathsBlurb":
    "Law: harder paths share the studio — sharper reasoning after cert, not a FOMO wall. Harder paths share the Living Device studio — sharper reasoning after cert. Depth track, not a fail timer. Support FAQ → path choice.",
  "banner.deckHint":
    "Law: Deck layout is chrome comfort — same digital laws on Living Device. Deck layout · larger hit targets · map A/B/Start in Steam Input · Living Device top-right · Support FAQ.",
  "banner.controllerHint":
    "Law: controller maps A Test · B Undo · Start Pause — lamps top-right. Controller · A Test · B Undo · Start Pause · Living Device top-right · Esc/Start in Steam Input. Support FAQ · deck.",
  "banner.gamepadSupport":
    "Law: Deck controls stay thumb-safe on Living Device. Support FAQ · Deck controls on Living Device.",
  "quiz.modeDelayedBlurb":
    "Law: delay checks what stuck. Waited on purpose. If it is green, prove the idea stuck — do not cram the coach first. Living Device labs reopen for repair. Support FAQ if the wait feels empty.",
  "settings.playtimeHint":
    "Law: local clock now; Steam later. Local session clock — Steam playtime syncs when AppID is live. Living Device achievements also unlock offline. Support FAQ → achievements.",
  "coach.liveFaceTip":
    "Law: observe, then predict. Toggle inputs on the Living Device face. Read Y. Guess next. The coach mirrors the board — it does not replace Test structure. Support FAQ → Test structure if stuck.",
  "quiz.practiceBlurb":
    "Law: practice maps fails to re-lab domains. Practice with keyword autograde — not MIT questions. Fail maps domains to re-lab on Living Device; Support FAQ stays open.",
  "settings.backupTipGoal":
    "Law: export before you trust another machine. Export before you trust another machine — Support FAQ if Living Device progress vanishes.",
  "settings.softlockTipGoal":
    "Law: softlock escape resumes the lab beat. Softlock escape on Living Device — resume the correct MIT lab beat, denser living labs, and specialty electives · Support FAQ",
  "home.pathDelayedBlurb":
    "Law: closed-tool battery after spacing — timer green only. Closed-tool Living Device battery after stage spacing — timer green only. Support FAQ if the wait feels stuck.",
  "exam.boostHint":
    "Law: Gate 1 exam boost is optional readiness — fail is a map. Optional: Gate 1 exam boosts readiness. Fail is a map — Living Device labs stay open; Support FAQ → exam.",
  "settings.deckTipGoal":
    "Law: Deck comfort keeps the MIT loop readable. Deck comfort + MIT loop · Living Device readable · Predict → Test · Support FAQ",
  "settings.studioTipGoal":
    "Law: studio modes serve long Living Device sessions. Studio modes for long Living Device sessions · Support FAQ for Deck thrash.",
  "settings.supportBlurb":
    "Law: FAQ is the stranger self-serve spine. Fast answers for softlocks, Test structure, exam, Deck, Living Device / Demand Dial / Make Chip — Predict → Test stays the MIT loop.",
  "banner.viewerTip":
    "Law: view-only share — edits disabled; open your own project to build. View-only — edits disabled on this Living Device share. Open your own project to build. Softlock? Support FAQ.",
  "banner.viewerSupport":
    "Law: viewer mode is read-only on Living Device fabric. Support FAQ · viewer mode on Living Device.",
  "home.welcomeTipGoal": "Place → wire → Predict → Test",
  "home.supportOpen": "Show answers",
  "support.gate2CatalogOpen":
    "Law: full Gate-2 depth list is optional transfer on Living Device. Show full Gate-2 transfer catalog",
  "support.gate2CatalogBlurb":
    "Law: not a softlock wall — optional MIT-depth topics for Transfer complete. Full optional catalog (Gate-2 path quiz / living labs). Weak domains reopen denser labs; Transfer complete stays optional.",
  "mission.failRebuild": "Try one small change, then test again.",
  "exam.transferHint":
    "Law: failed path exam maps weak domains to rebuild labs — not a hard lock. Weak domains reopen denser Living Device labs and specialty electives; Transfer complete stays optional · Support FAQ.",
  "settings.supportOpen": "Show answers · Living Device FAQ",
  "quiz.supportTipLink":
    "Law: open Home Support FAQ for rescue. Open Support FAQ on Home → · Living Device rescue.",
  "exam.resultFailBlurb":
    "Law: fail maps weak domains to rebuild labs on lamps — specialty electives included. Open weak domains above, rebuild those labs on Living Device (living primary + hazard/bus/Mealy/predict electives when offered), then retry. Home → Support FAQ (#support).",
  "exam.pathPassGoal":
    "Law: Gate-2 transfer held on Living Device — MESI/ROB/3C phrases graded, not a second wall.",
  "exam.pathPassBlurb":
    "Law: Transfer complete unlocks locally; keep specialty electives and free play open on Living Device.",
  "exam.pathFailGoal":
    "Law: path fail is domain handoff — rebuild weak lamps on Living Device, then retry Gate-2 transfer.",
  "exam.pathFailBlurb":
    "Law: open a Living Device lab for each weak domain; CMOS/hazard/bus electives stay valid closed-tool depth before the next Gate-2 path form.",
  "exam.pathLivingLabsBlurb":
    "Law: Gate-2 weak domains hand off Living Device labs — Predict → Test before another timed path form.",
  "exam.specialtyElectivesGoal": "Try specialty electives",
  "exam.specialtyElectiveCta": "Open {lab}",
  "exam.pathSpecialtyBlurb":
    "Law: Gate-2 weak domains also unlock specialty electives on Living Device before the next timed path form.",
  "project.backHome": "Back home · Living Device lobby",
  "status.openSupportBeforeReset":
    "Law: read softlock help before wiping Living Device progress. Support FAQ opened — read Living Device softlock help before wiping progress.",
  "confirm.resetCertDevice":
    "Support FAQ is open for softlock help. Reset certification progress on this device? Saved circuits and Living Device boards stay.",
  "confirm.resetCertAndPrefs":
    "Support FAQ is open for softlock help. Reset certification progress and UI preferences (scale, mute, deck) on this device? Living Device boards stay.",
  "menu.resetProgress":
    "Law: softlock help is last-resort spine restart via Support FAQ. Softlock help… · Support FAQ · Living Device.",
  "confirm.resetCertShort":
    "Support FAQ is open. Reset certification progress? Circuits on disk stay. This clears missions/campaign progress on Living Device and cannot be undone.",
  "status.scopedContractFrame":
    "Law: contract frame scopes the check; lamps still decide. Scoped to contract frame · Living Device still the lamp truth.",
  "status.contractFrameClearSuffix":
    "Law: contract frame clear; lamps still decide. Contract frame clear · Living Device still the lamp truth.",
  "status.truthBridgeCollapse":
    "Law: every truth row must match lamps. Truth table {passed}/{total} — bridge collapses · Living Device lamps must match every row.",
  "why.fallbackSummary":
    "{pretty} is currently {val}. Run the simulation, then inspect its drivers to trace the cause.",
  "why.fallbackNoProbe":
    "{pretty} has no measured value yet. Run or step the simulation, then inspect this signal.",
  "status.freePlay":
    "Law: free play still enforces physics on lamps. Free play — build without a quest · Living Device still enforces physics.",
  "home.welcomeTipBlurb":
    "Build and observe First light, add demand, redesign, then use Make Chip when you want to scale.",
  "home.welcomeTipSupport": "Open first-hour help",
  "onboard.tipSupport": "Support FAQ · first hour on Living Device",
  "toast.stageGateBlurb":
    "Law: BUILD → RUN → EXPLAIN in order. New labs unlock in order. Prefer BUILD → RUN → EXPLAIN on path chips; finish each MIT lab beat on Living Device. Support FAQ → path choice if the rail feels empty.",
  "toast.stageGateSupport":
    "Law: stage gate is spine honesty on Living Device. Support FAQ · stage gate on Living Device.",
  "path.unlockStage1":
    "Law: Stage 1 is Boolean warm-up; factory stays. Unlock Stage 1 labs — Boolean craft is the MIT-default warm-up. Living Device + Make Chip stay. Support FAQ · path choice.",
  "track.build": "Law: track · BUILD (scaffold) · Living Device fabric.",
  "track.explain": "Law: track · EXPLAIN · Living Device why.",
  "spine.labPathTip":
    "Law: Living Device lab path — finish the current MIT lab beat (BUILD → RUN → EXPLAIN when shown), then Advance; locked chips stay locked for a reason.",
  "spine.labPathSupport": "Support FAQ · lab path on Living Device",
  "studio.fsmPhotoBlurb": "Insert an example circuit to explore its states and transitions.",
  "pause.tipBlurb":
    "Resume → Predict → wire → Test → Make Chip when the law is reusable. Settings holds Support FAQ for softlocks. Living Device stays the lamp truth.",
  "pause.tipSupport": "Support FAQ · pause menu on Living Device",
  "quiz.supportTipBlurb":
    "Law: FAQ covers exam retries and MIT honesty. Home → Support FAQ (#support) covers exam retries, softlocks, and MIT honesty — Living Device labs stay open after a fail.",
  "exam.delayedTipBlurb":
    "Law: mastery waits on purpose — not FOMO; keep building labs. MIT-style mastery waits on purpose — not FOMO. Keep building Living Device labs; the delayed check returns later. Support FAQ · exam.",
  "exam.delayedSupport": "Open delayed-review help",
  "coach.placeSeed":
    "Law: fair Predict needs the seed. Place the lab seed so Predict → Test is fair on Living Device. You can still rebuild from scratch after.",
  "status.seedApplyFailed":
    "Law: seed apply fail — Restore seed or Support FAQ. Could not apply Living Device lab seed — try Restore seed or Support FAQ.",
  "coach.seed100": "Seed 100 · Living Device",
  "status.needLabelsSeed":
    "Law: need labels — restore seed scaffold. Need {labels} — restore seed · Living Device scaffold.",
  "status.noSeedModule":
    "Law: missing seed opens guts on Living Device hierarchy. No seed for this chip · open guts on Living Device hierarchy.",
  "status.codeMissingSeed":
    "Law: missing CODE block needs seed restore on Living Device. CODE block missing — restore seed · Living Device needs the scaffold.",
  "status.plaMissingSeed":
    "Law: missing PLA CODE needs seed restore on Living Device. PLA CODE block missing — restore seed · Living Device needs the scaffold.",
  "empty.newBoardBody":
    "Choose a part, click the board to place it, wire its pins, Predict, then Test.",
  "empty.boardSupport": "Open empty-board help",
  "empty.newBoardWire": "Connect one output pin to one input pin.",
  "coach.placeStarter": "Place the starter circuit to begin this mission.",
  "coach.seedRescueSupport":
    "Law: empty-board rescue points at Support FAQ on Living Device. Support FAQ · Living Device empty-board rescue.",
  "coach.buildRescueSupport":
    "Law: build rescue points at Support FAQ on Living Device. Support FAQ · Living Device build rescue.",
  "coach.details": "Show details",
  "coach.wireBridgeSupport":
    "Law: wire-bridge rescue points at Support FAQ on Living Device. Support FAQ · Living Device wire-bridge rescue.",
  "cta.placeStarter": "Place starter circuit",
  "coach.boardEmpty":
    "Restore the starter circuit, then use the coach to wire and test it on the Living Device.",
  "project.missingLocalBody":
    "This project is not in local storage. Progress is device-local — restore a JSON backup if you switched profiles. Living Device spine lives in the backup.",
  "spine.tipBlurb":
    "Law: clear required chips on the Living Device path. Locked chips stay locked for a reason — finish the gate before the next stage.",
  "spine.tipSupport": "Support FAQ · curriculum spine on Living Device",
  "mission.blueprintHelp":
    "Law: write notes that prove you own the static idea. Write the teaching notes that prove you own this static idea, then submit. Next living lab returns lamps to Living Device.",
  "mission.blueprintSupport":
    "Law: Blueprint desk is closed-tool oral depth on Living Device. Support FAQ · Blueprint desk on Living Device.",
  "status.labBoardColon":
    "Law: lab board title is the current honesty check. Lab board: {title} · Living Device.",
  "settings.mute":
    "Law: mute clear chime; lamps still prove. Mute clear chime (library / exam hall) · Living Device lamps still prove the circuit.",
  "settings.unmuteChime":
    "Law: unmute clear chime; lamps still light. Unmute clear chime · Living Device still lights.",
  "settings.muteChime":
    "Law: mute clear chime; lamps still light. Mute clear chime · Living Device still lights.",
  "mission.blueprintPromptLabel": "Review prompt · Living Device",
  "path.archHeader":
    "Law: architecture path deepens Living Device factory labs. Architecture path · Living Device factory.",
  "lock.clearStageFirst":
    "Law: clear stage {n} ({title}) first on Living Device before this lab unlocks.",
  "analytics.empty":
    "Law: no events yet — place a gate or clear a mission on lamps. No studio events yet — place a gate or clear a mission on Living Device, then Refresh.",
  "status.noFurtherMissions":
    "No new lessons are available yet. Keep building or choose another challenge.",
  "path.staticTip":
    "Law: clear a static capsule before a hard path. Tip: clear a static capsule (Blueprint OR, Voltage, or Gate 1 review) before a hard path — that warms the closed-tool muscle. Optional Living Device demand is when you want pressure, not a fail timer. Living Device returns after Submit. Support FAQ · path choice.",
  "home.pathDelayedTip":
    "Law: delayed path is retrieval after spacing — not a cram timer. Path delayed = after-stage Living Device retrieval. Open only when the timer is green — cramming the coach first fails the point. Support FAQ · exam.",
  "home.pathDelayedTipSupport":
    "Law: delayed path quiz is spaced transfer on Living Device. Support FAQ · path delayed on Living Device.",
  "quiz.modePathGoal":
    "Law: after-stage path check — Living Device offline on purpose. After-stage path check · Living Device offline on purpose.",
  "home.pathDelayed":
    "Law: delayed path transfer is closed-tool offline. Path delayed transfer · Living Device offline on closed tool.",
  "coach.domain.path": "Path",
  "coach.sec.pathSynth":
    "Law: path synth ties ALU timing hazards on fabric. Path synth · Living Device.",
  "syllabus.pathNamed":
    "Law: path hours after cert are estimate, not a fail timer. {id} path ~{h}h internal after cert · Living Device.",
  "toast.unlockedPath":
    "Law: unlocked path continues factory depth — lamps still decide. Unlocked path · Living Device factory continues (Support FAQ → path choice).",
  "toast.factoryPathUnlocked": "Factory path unlocked",
  "toast.raiseDemandChallenge": "Raise demand when you want a throughput challenge",
  "rail.pathDelayedReady":
    "Law: delayed retrieval is closed-tool after spacing. Path transfer ready — closed-tool battery after stage spacing (MIT delayed retrieval). Living Device labs stay open for rebuild.",
  "rail.labPath": "Law: lab path is the spine track on fabric. Lab path · Living Device.",
  "rail.labBeat":
    "Law: lab beat is the current honesty check. Beat {beat}/{beats}{theme} · Living Device.",
  "rail.labBoss": "Boss · Living Device:",
  "rail.continueLab": "Law: continue lab on honest lamps. Continue lab on Living Device:",
  "rail.continueBeat":
    "Law: continue the beat when ready. Beat {beat}/{beats}{theme} · Living Device.",
  "status.timedPathOff":
    "Law: timed path off settles fabric instantly — not a fail timer. Timed path off — Living Device settles instantly.",
  "path.section": "Law: path section is spine depth on fabric. Path · Living Device spine.",
  "path.hardnessAria": "Difficulty {n} of 5 · Living Device",
  "exam.resultPassBlurb":
    "Law: spaced re-lab beats one lucky exam; paths unlock from lab cert. Re-run a weak lab later on Living Device. Spaced practice beats one lucky exam. Paths unlock from lab cert. Support FAQ → path choice.",
  "exam.certDonePath":
    "Law: cert done unlocks ALU/timing/ISA depth on lamps. Cert done — pick a path or ofício lógico to unlock ALU, timing, and ISA labs on Living Device. Support FAQ → path choice.",
  "path.certDonePick":
    "Law: cert opens deeper stories; factory continues. Cert done — pick a path to unlock ALU, timing, and machine stories. Living Device + Make Chip stay. Support FAQ · path choice.",
  "home.certified":
    "Law: certified unlocks architecture paths — factory loop stays open. Certified — architecture paths unlocked. Living Device factory loop stays open (Support FAQ → path choice).",
  "toast.pathChoiceGoal":
    "Law: cert complete — pick depth; factory loop still runs. Cert complete — pick a depth track; Living Device factory loop still runs (Support FAQ → path choice).",
  "exam.resultPassGoal":
    "Law: badge earned — keep retrieval warm; lamps still the honesty check. Badge earned — keep retrieval warm · Living Device labs still the honesty check (Support FAQ → exam).",
  "confirm.resetProgressApp":
    "Support FAQ is open above. Reset mission progress, campaign path, exam pass, and achievements on this device? Living Device project files stay on disk.",
  "home.supportBlurb":
    "Law: FAQ covers softlock through Make Chip. Softlock, Test structure, exam, Deck, Living Device / Demand Dial / Make Chip, hierarchy walls, AI, Logisim — open Support FAQ anytime.",
  "pred.y_0_if_a_b_op_0_xor_path": "Y=0 if A=B=OP=0 (XOR path)",
  "status.openedPath":
    "Law: opened path is the spine track on fabric. Opened {path} · Living Device spine.",
  "status.pathLab":
    "Law: path lab is the current honesty check. {path} — Lab {n}: {lab} · Living Device.",
  "home.pathStatusLine":
    "Law: path status is factory depth on honest lamps. {path} · {diff} · Living Device factory.",
  "settings.deckTipBlurb":
    "Law: Deck layout lifts targets; mute and reduce motion stay optional. Deck layout lifts bottom chrome. Mute stops clear chimes (conclusão). Reduce motion kills big transitions. Living Device loop unchanged — Support FAQ → Deck.",
  "settings.deckTipSupport":
    "Law: Deck comfort is chrome — same digital laws on Living Device. Support FAQ · Deck comfort on Living Device.",
  "quiz.modeHeldoutGoal":
    "Law: independent review separates transfer from guided practice. Answer new questions without the board, then use the final feedback to repair gaps.",
  "quiz.heldoutTitle": "Independent review",
  "quiz.pathTitle": "Path transfer",
  "quiz.heldoutNote":
    "Law: independent questions stay separate from missions. These questions appear only in this review, with the board hidden until you finish.",
  "quiz.autogradeNote":
    "Law: auto-grade is keyword practice — not a proctored exam score. Auto-grade matches key phrases for practice feedback · Living Device labs remain the honesty path.",
  "quiz.autogradeNoteHeldout":
    "Law: independent review uses a phrase rubric, not human grading. Write complete explanations; automated feedback appears only after submission.",
  "home.heldOutForm": "Independent review · new questions",
  "quiz.delayedSpacing":
    "Law: spaced review starts after a study break. This review becomes available about 12 hours after certification and remains open; labs stay available for practice.",
  "status.timedPathOn":
    "Law: timed path waits gate delayPs before settle. Timed path on — Living Device waits gate delayPs.",
  "settings.studioTipBlurb":
    "Law: clean/perf are chrome, not curriculum. Clean hides chrome. Desempenho/Perf lowers effects on Deck. Stay on clear keeps the board after a win so you can inspect Living Device lamps and Make Chip seals. Support FAQ if chrome confuses.",
  "settings.studioTipSupport":
    "Law: studio modes serve long Living Device sessions. Support FAQ · studio modes on Living Device.",
  "chrome.circuitStudio": `${playerBrand("en").name} · Living Device`,
  "chrome.clearDiff": "Clear diff · Living Device",
  "coach.clickToPlace":
    "Law: click fabric to place the armed part. Click to place on Living Device fabric.",
  "coach.firstHourRescue":
    "Law: first-hour rescue is Support, not restart panic. First hour rescue · Living Device · Support FAQ.",
  "coach.stepTest":
    "Law: Test structure closes the honesty loop. 3. Test structure · Living Device.",
  "status.foundryFloorOpen":
    "Law: floor is inventory + stamps for demand width. Chip floor open — sealed chips land here as inventory + stamps for Living Device demand.",
  "status.foundryFloorFail":
    "Law: chip floor needs a Living Device board first. Could not open chip floor — create a project circuit first · Living Device needs a board.",
  "status.foundryFloorBtn": "Chip floor · Living Device foundry",
  "lens.power.legend": "Switching energy / hot nets — dynamic activity, not steady ‘1’ dots.",
  "status.edgeTickBtn": "Start new trace",
  "coach.reset": "Reset · Living Device",
  "coach.reset0": "Reset 0 · Living Device",
  "coach.fire": "FIRE · Living Device",
  "settings.softlockTipBlurb":
    "Law: export before softlock reset. Export a backup first. Softlock reset clears mission/campaign progress on this device so you can resume the MIT lab beat. Saved Living Device circuits stay. Support FAQ first.",
  "settings.softlockTipSupport":
    "Law: softlock escape is last-resort Living Device rescue after export backup. Support FAQ · softlock escape reopens denser living labs and specialty electives on Living Device.",
  "status.focusAuto": "Auto-fit · Living Device",
  "home.eyebrow":
    "Law: local-first lamps from CMOS to CPUs. From CMOS to CPUs · local-first Living Device.",
  "share.localFirst":
    "Law: exports download here — no silent cloud gallery. Local-first: exports download to this device. No cloud gallery yet — perfect for Deck offline labs. Living Device progress stays local.",
  "share.tipGoal":
    "Law: share is local-first Living Device proof. Share is local-first · Living Device proof.",
  "home.crashTip":
    "Dismiss this notice if the board reloads; reset certification only after recovery help fails.",
  "home.crashTipSupport": "Open recovery help",
  "project.crashTip":
    "Local crash — board state may still be in storage. Retry first on Living Device. Softlock reset is last resort; Home Support FAQ (#support), then export backup when Studio opens.",
  "project.crashSupport": "Support FAQ · studio crash on Living Device",
  "home.backupBlurb":
    "Law: local-first, export before switch. Living Device progress is local-first (no cloud yet). Export before switching machines — or reset if a lab softlocks. Support FAQ → progress.",
  "settings.privacyTip":
    "Law: local-first privacy on device. Local-first privacy: Living Device telemetry stays on-device. Reset progress is permanent on this profile — Support FAQ → progress before you wipe.",
  "settings.privacySupport":
    "Law: privacy wipe is local-first — export backup first on Living Device. Support FAQ · privacy wipe on Living Device.",
  "app.crashBody":
    "Your saved circuits should still be here. Try again or return to projects. Error: {msg}",
  "app.crashHome": "Go to projects",
  "welcome.browse": "Explore home",
  "status.resetProgressSoft":
    "Law: softlock escape restarts spine after export backup. Reset progress (softlock escape) · Living Device spine restarts · Support FAQ has more rescue paths.",
  "hud.nets": "Nets",
  "coach.tab.run": "Run",
  "cta.backHome":
    "Law: back to home keeps Living Device spine progress. Back to home · Living Device spine.",
  "cta.quitHome": "Leave editor",
  "cta.quitHomeEllipsis": "Back to projects…",
  "cta.quitHomeConfirm": "Leave this editor? Your saved work stays on this device.",
  "assess.backHome": "Back to home",
  "status.coreLabPassPid":
    "Law: PASS is lamp-held program truth. Core lab PASS · {pid} · Living Device held the program.",
  "core.passRegs":
    "Law: PASS means x-regs match on lamps. PASS · x-regs match · CPI {cpi} · Living Device register file honest.",
  "arch.help": "Insert a working circuit, explore its implementation, or export its HDL.",
  "core.title": "RISC-V simulator",
  "status.coreLabExpectFailed":
    "Law: x5 miss is lamp truth on the datapath. Core lab expect failed · Living Device path or x5 miss — open Arch tab → Core lab.",
  "core.failRegs":
    "Law: register miss is lamp truth on the RF. FAIL · {detail} · Living Device register miss.",
  "status.coreLabRunFailed":
    "Law: Core lab expect fail — open the path, not the toast. Core lab run failed expect — open Arch tab → Core lab · check Living Device path.",
  "arch.status":
    "Law: arch workbench is factories and Core lab on lamps. Architecture workbench on Living Device — factories & Core lab.",
  "clear.reviewBoard":
    "Law: review lamps before path ahead. Review Living Device lamps or open Mission for the path ahead.",
  "cta.openQuestHint":
    "Law: Mission hint is coach — lamps still decide. Open Mission hint · Living Device coach.",
  "cta.openQuestLock":
    "Law: lock prediction before Test — Living Device mirrors after. Open Mission · lock prediction · Living Device mirrors after Test.",
  "cta.openCmosForge":
    "Law: CMOS depth is inside the part — double-click NOT. Open CMOS depth · double-click NOT on Living Device.",
  "cta.offlineBackup": "Local backup · Living Device Settings",
  "cta.writeInQuest": "Write in Mission",
  "empty.thinkingBody":
    "Law: sim is paused so you can reason first — open Mission to write your plan, then run it on Living Device when you resume.",
  "fail.openQuestLock":
    "Law: prediction is the commit. Open Mission · lock prediction · Living Device mirrors.",
  "fail.supportFaq": "Support FAQ · Living Device recovery",
  "fail.predictNext":
    "Law: Predict → Test structure. Lock your forecast in Mission, then Test structure — Living Device shows pass/miss lamps.",
  "path.shapez":
    "Law: early track shared; now pick a machine story — lamps still decide. Like shapez2 after the tutorial: the early track was shared. Now pick a machine story — Living Device still enforces physics. Support FAQ → path choice.",
  "rail.backToQuest": "Law: back to Mission keeps the path. Back to Mission · Living Device path.",
  "rail.placeTrafficFsm": "Insert traffic controller",
  "research.lockTipBlurb": "Complete these items first.",
  "research.lockSupport": "View help",
  "research.requiresTitle": "Requires {list}",
  "research.earlier": "earlier research",
  "research.tip": "Complete prerequisites before spending stars on a research item.",
  "research.supportFaq": "About research",
  "spine.nextExplainTip":
    "Law: next is EXPLAIN — open Mission notes / blueprint. Wiring alone is not the whole Living Device lab.",
  "status.connectedMatches":
    "Law: match then lock prediction, then Test. Connected · circuit matches — lock prediction in Mission, then Test structure. Living Device lamps agree.",
  "status.questArchCards":
    "Law: architecture cards still run the factory on every ISA. Mission → Architecture path cards · Living Device factory on every ISA.",
  "status.questPickY":
    "Law: pick stimulus, lock prediction, then Test. Mission → pick Y for the first stimulus, then Lock prediction — Living Device will mirror after Test.",
  "status.questReviewSubmit":
    "Law: review notes, then Submit static — lamps stay dark. Mission — review teaching notes, then Submit static answer · Living Device stays dark until leave.",
  "stuck.failNext":
    "Law: reverse from the bad lamp. Watch Living Device lamps, ask Why on the bad net, Restore seed, open Mission coach, or Support FAQ.",
  "stuck.openQuest":
    "Law: open Mission for coach when stuck — lamps still decide. Open Mission · Living Device coach.",
  "stuck.predictNext":
    "Law: coach locks predict, then build. Use the center coach (locks predict + builds), open Mission, then watch Living Device match the forecast.",
  "tab.arch": "Examples",
  "tab.quest": "Quest",
  "rail.cpuFactories": "Processor examples",
  "status.stampDone":
    "Law: after stamp, Wire ports so lamps can light. Stamped {n}× into Living Device fabric — Wire tool armed; connect ports, then optional demand.",
  "status.stampPartial":
    "Law: partial stamp is progress — wire what you have. Stamped {n}/{need}× — keep placing or wire what you have into the Living Device.",
  "cta.continueBoolean": "Continue · Boolean craft · Living Device",
  "cta.continueBooleanRec": "Continue · Boolean craft (recommended) · Living Device",
  "cta.seeAllPaths":
    "Law: all paths are factory depth choices on honest lamps. See all paths in Mission · Living Device factory.",
  "dock.clearedPathTip":
    "Law: cert track done — pick depth; lamps still decide. Cert track done — pick Logic craft or open Mission for CPU/HDL/silicon depth on Living Device. Optional Demand Dial is when you want pressure, not a fail timer. Support FAQ · path choice.",
  "dock.primaryNextSupport":
    "Law: next step keeps the Living Device loop warm. Support FAQ · Living Device next step.",
  "mission.fillFirstRow":
    "Law: expected bits come after a failed check. Fill first-row expected bits (after a failed check) — match Living Device lamps.",
  "rail.unlockStage1Mit":
    "Law: Stage 1 Boolean craft is the MIT-default continue. Unlock Stage 1 labs — Boolean craft is the MIT-default continue on Living Device.",
  "research.factoryPreview": "Factory preview · research {name} · Living Device fabric",
  "research.factoryPreviewRec": "Factory preview · research recommended · Living Device fabric",
  "status.kmapTransfer":
    "Law: K-map groups must still prove Y on lamps. K-map transfer pass — Stage 1 continues · prove Y on Living Device lamps.",
  "status.pathChosen":
    "Law: path choice still starts on the spine. Path chosen — open Stage 1 from Mission · Living Device spine first.",
  "status.pathLogicCraft":
    "Law: Logic craft keeps Boolean Stage 1 and factory. Path: Logic craft — Stage 1 Boolean craft · Living Device + Make Chip stay on.",
  "status.progressResetQuest":
    "Law: progress reset restarts the spine after reload. Progress reset — reload to refresh Mission state · Living Device spine restarts.",
  "syllabus.week4Title":
    "Law: week 4 is datapath + exam readiness on fabric. Datapath + exam · Living Device.",
  "toast.pathChoiceBlurb":
    "Law: path is depth; Boolean craft stays on lamps. Logic craft keeps Boolean/ALU depth on the Living Device. Open Mission for CPU, HDL, and silicon stories. Support FAQ · path choice.",
  "toast.pathChoiceSupport":
    "Law: path choice is depth, not a wall. Support FAQ · path choice on Living Device.",
  "track.run": "Law: track · RUN (core lab) · Living Device execute.",
  "home.climbLabs":
    "Law: climb labs is boolean→seq→width→structure→RV→pipe on lamps — CMOS/hazard/bus/Mealy/predict electives along the way. Certify the first hour, then climb six labs — boolean → sequential → width → structure → RV → pipe · Living Device spine.",
  "home.beatsComplete": "{n} beats complete · Living Device",
  "home.beatsAhead":
    "Law: beats ahead are curriculum remaining. {n} MIT beats{theme} · Living Device.",
  "core.modeSingle": "Single cycle",
  "cta.nestRv32i":
    "Law: nest into RV32I single-cycle on the Living Device spine. Nest into RV32I single-cycle · Living Device spine.",
  "lock.finishGate1": "Law: finish Gate-1 certification before this lab stage on Living Device.",
  "status.bossNotesIncomplete":
    "Law: finish teaching notes before Submit — fabric stays dark. Boss notes incomplete ({n} hits) · finish teaching notes before Submit · Living Device still dark on purpose.",
  "status.bossStaticDeskMissing":
    "Law: boss static desk needs Blueprint Desk — fabric stays dark here. Boss static desk missing · open Blueprint Desk · Living Device stays dark here.",
  "status.bossStaticNotes":
    "Law: boss static finale is closed-tool dark desk on purpose — teaching notes then Submit. Boss STATIC FINALE — teaching notes ready, then Submit · Living Device stays dark on purpose.",
  "status.coreLabPassCpi":
    "Law: CPI is priced after the program held. Core lab PASS · x5={x5} · CPI {cpi} — cert finale… Living Device held the program.",
  "status.coreLabPassX5":
    "Law: PASS means the program held on lamps. Core lab PASS · x5={x5} — cert finale… Living Device held the program.",
  "status.gate1BossCleared":
    "Law: boss clear returns lamps to the spine. Gate-1 boss cleared — post-boss cert continues · Living Device lamps back on the spine.",
  "status.setupHoldPass":
    "Law: setup/hold pass means capture edges were honest. Setup/hold transfer pass — UART boss next · Living Device still shows capture edges.",
  "status.staticFinaleQuest":
    "Law: static boss is Mission design review offline. STATIC FINALE — submit design review in Mission to finish boss · Living Device offline until leave.",
  "status.staticFinaleSubmit":
    "Law: static finale is closed-tool — lamps dark until leave. STATIC FINALE — submit the design review in Mission (no sim) · Living Device stays dark until leave.",
  "arch.tipBlurb": "Insert a circuit, then edit and test it on the canvas.",
  "arch.supportFaq": "Support FAQ · Arch tab on Living Device",
  "coach.gate1Boss":
    "Law: NAND = NOT(A∧B). Living NAND first (truth table on Living Device), then Blueprint static finale on the skeleton desk in Mission.",
  "core.stalls": " · stalls {n}",
  "mission.blueprintDesk": "Blueprint desk · Living Device",
  "status.blueprintDeskOffline":
    "Law: closed-tool desk stays dark on purpose. Blueprint Desk — sim and live values offline · Living Device stays dark on purpose.",
  "status.livingHalfCleared":
    "Law: living half clear unlocks STATIC FINALE — fabric goes dark for notes. Living half cleared — STATIC FINALE unlocked in Blueprint Desk · Living Device goes dark for notes on purpose.",
  "coach.forwarding":
    "Law: later-stage value can bypass the regfile wait. Forwarding mux names EX/MEM→EX paths; load-use still needs a stall bubble on Living Device.",
  "coach.rvBody":
    "Law: decode → assemble → explain control → summarize. RV coach — the board must execute a real slice on Living Device, not a screenshot.",
  "core.stallMark": " · stall",
  "home.feat2b":
    "Law: seal once, stamp width. Make Chip a proven region into a reusable chip, stamp instances on Living Device, open any abstraction level.",
  "settings.cleanMode":
    "Law: clean mode hides rails; lamps still prove. Screenshot clean mode (hide rails) · Living Device lamps still prove the circuit.",
  "status.aiDisabledHardline":
    "Law: Hardline turns AI off — Predict and Why stay. Hardline path — AI agent is off. Predict, build, and use Why? on Living Device instead.",
  "status.assist.hardlineLiving":
    "Law: Hardline = Predict first. Hardline Living Device — Predict before Test; assist stays minimal.",
  "status.cycleDifficultyTip":
    "Law: Hardline is Predict-first; demand is optional honesty. Cycle path difficulty (gentle → standard → hardline). Hardline is Predict-first; Living Device demand is optional honesty, not FOMO.",
  "coach.demoRise": "Demo rise · Living Device",
  "coach.demoShift": "Demo <<1 · Living Device",
  "coach.nextDemo": "Next demo · Living Device",
  "coach.nextHazard":
    "Law: next hazard — name it before you price it. Next hazard · Living Device.",
  "coach.pipeBody":
    "Law: name the hazard, price it in CPI, then defend the path. Pipeline coach — speed without accounting fails on Living Device.",
  "coach.pipeTitle":
    "Law: hazards cost bubbles; CPI = average cycles per instruction. Pipeline factory pressure still rewards clean Make Chip slices on Living Device.",
  "core.cyclesLine":
    "Law: CPI/IPC price the program on lamps. Cycles {cycles} · inst {inst} · CPI {cpi} · IPC {ipc} · Living Device.",
  "core.ranNoExpect":
    "Law: ran without expect table — CPI is still priced. Ran on Living Device · CPI {cpi} (no expect table on this demo).",
  "core.runTip": "This tests the example processor, not a processor you have built.",
  "core.labSupport": "Simulator help",
  "home.feat1b":
    "Law: Demand Dial is optional throughput pressure on Living Device — not XP bars. Throughput pressure from a real display Demand Dial — not XP bars. Correct first, then Flowing and Empty on Living Device fabric.",
  "status.factoryCpi":
    "Law: factory CPI/IPC price the program on lamps. Factory · {isa} · {cpi} · IPC≈{ipc} · Living Device.",
  "syllabus.week4Focus":
    "Law: week 4 prices ALU hazards, then rebuilds. ALU, hazards, single-cycle map, held-out exam · Living Device rebuild after.",
  "status.widthOpen":
    "Law: width lab seals one bit-slice, then stamps. Width lab: {title} · Make Chip one bit-slice, stamp width, chain carry — Living Device checks the chain.",
  "status.pipeOpen":
    "Law: name the hazard, price CPI bubbles. Pipe lab: {title} · name the hazard, price CPI bubbles — Living Device coach strip is the instrument.",
  "status.cacheOpen":
    "Law: cache lab is tag+valid, HIT/MISS, AMAT on lamps. Cache lab: {title} · tag+valid, HIT/MISS, AMAT — Living Device coach is the instrument.",
  "status.datapathOpen":
    "Law: single-cycle path is IF→ID→EX→MEM→WB; name the long path. Datapath lab: {title} · IF→ID→EX→MEM→WB on one cycle — Living Device coach names the long path.",
  "status.handshakeOpen":
    "Law: valid∧ready fires the transfer beat. Handshake lab: {title} · valid/ready fire when both 1 — Living Device coach walks the skid.",
  "status.fsmOpen":
    "Law: name state, input, next, output before lamps. FSM lab: {title} · name state, input, next, output — Living Device coach is the state machine.",
  "status.branchPcOpen":
    "Law: control hazard is next-PC uncertainty. Branch PC lab: {title} · taken vs +4 next-PC mux — Living Device coach prices control hazard.",
  "status.rvOpen":
    "Law: decode lanes stay honest under ISA pressure. RV lab: {title} · decode lanes and Y — Living Device coach keeps the ISA honest.",
  "status.coachTabOpen":
    "Law: coach tab names the law, then Test. Lab: {title} · Living Device coach “{tab}” is the instrument — name the law, then Test.",
  "status.clearNextLab":
    "Law: next lab is continue when ready — no rush. Next on Living Device path: {title} — Continue lab or open from still-required.",
  "status.relatedLockedTip":
    "Law: related chips wait on required stage labs. Living Device path waits on stage required labs first.",
  "coach.pipeline":
    "Law: load-use needs stall/bubble; forwarding helps ALU; CPI rises with stalls. Clean Make Chip after the hazard story holds on Living Device.",
  "coach.structBody":
    "Law: paper map → PC mux → regfile → ready/valid. Structure coach — blueprints first, living boards for contracts on Living Device.",
  "coach.structTitle":
    "Law: IF/ID/EX/MEM/WB jobs even in single-cycle; ready/valid for flow control. Living Device still proves the labeled datapath spine.",
  "coach.transferIff":
    "Law: transfer iff VALID ∧ READY same cycle. Living Device handshake lamps must agree.",
  "core.help": "Run an assembly program and inspect registers, cycles, and stalls.",
  "core.modePipe5": "5-stage pipeline",
  "path.pickerTip":
    "Law: depth track, not a permanent lock. Depth track, not a permanent lock. Logic craft stays Boolean/ALU-heavy; CPU paths still reuse Living Device + Make Chip. Support FAQ · path choice.",
  "path.pickerSupport":
    "Law: path picker deepens Living Device labs after cert. Support FAQ · path picker on Living Device.",
  "path.enterPath":
    "Law: enter path still scales on honest lamps. Enter path — {name} · Living Device still scales.",
  "path.isaSkinLine":
    "Law: ISA skin changes the lab lens, not the honesty engine. Current ISA lab skin: {isa}. Harder paths keep the same tools — they ask more of your reasoning. Living Device remains the honesty engine, not a FOMO timer.",
  "coach.applyLabSeed":
    "Law: seed sets a fair start. Apply lab seed to board · Living Device starts from the scaffold.",
  "coach.dockSupport":
    "Law: lab coach points at Support FAQ on Living Device. Support FAQ · Living Device lab coach.",
  "coach.dockTestSupport":
    "Law: Test structure coach points at Support FAQ on Living Device. Support FAQ · Test structure coach on Living Device.",
  "stuck.restoreSeed": "Restart this circuit",
  "status.seedRestored":
    "Law: restore seed rebuilds from taught parts. Lab seed restored — rebuild from the taught parts; Living Device waits for wires.",
  "status.seedApplied":
    "Law: seed places taught parts — you still wire. Lab seed applied — wire into Living Device lamps.",
  "blueprint.emptyTip":
    "Law: EXPLAIN track — the fabric stays dark until you write the rule in words. Mission notes are graded against Living Device law.",
  "blueprint.emptySupport": "Support FAQ · blueprint desk on Living Device",
  "code.tip":
    "HDL/export view is read-out of the netlist. Edit structure on the board or in Mission code blocks — this pane does not silently rewrite Living Device circuit. Softlock? Support FAQ.",
  "mission.blueprintTipBlurb":
    "Law: write the rule in words; exams grade reasoning. Write the rule in words, then Fill model notes. MIT exams grade reasoning, not only the netlist. Living Device stays dark on closed-tool desks.",
  "share.generatedNetlist":
    "Law: generated netlist mirrors live fabric topology. Generated from the live Living Device netlist.",
  "spine.nextRunTip":
    "Law: next is RUN — Core lab program pass on Living Device, not another netlist trophy.",
  "status.bluespecNetlist":
    "Law: netlist skeleton is not lamp truth. Bluespec netlist skeleton copied · Living Device still the lamp truth.",
  "status.copyBluespecNetlist": "Copy Bluespec",
  "status.noNetlist":
    "Law: netlist needs parts and wires first. No netlist yet — place parts and wires on Living Device first.",
  "toast.ioReady":
    "Law: I/O is seeded — you still build the taught gate. Place it, then wire so Living Device can light.",
  "coach.andBuild":
    "Law: Y = A∧B. I/O is seeded — you still build the gate. Palette → Gates → AND, then W for pin-to-pin wires. Living Device Y lights only when both inputs are 1.",
  "coach.blinkNot":
    "Law: Y=¬A. First light: place NOT between A and Y, then W-wire pin-to-pin (A→NOT.in, NOT.out→Y). Watch Living Device lamps flip when you toggle A.",
  "canvas.selectToolHint":
    "Law: Place/Wire light Living Device. Select a tool, then click the Living Device board · Place/Wire light Living Device.",
  "canvas.clickInputToggle":
    "Law: toggle inputs, then Run. Click an Input to toggle 0/1, then Run sim — Living Device mirrors Y.",
  "chrome.canvasControls": "Board controls · Living Device board",
  "coach.placeNot":
    "Law: Y=¬A. Palette → Gates → NOT. Click the Living Device board between A and Y, then arm W for wires — Living Device needs the inverter path.",
  "debug.fanout": "Drives {n} {gates}.",
  "dock.commentOn":
    "Law: comments ride fabric notes, not sim values. Comment mode — click Living Device fabric · notes ride Living Device fabric, not the sim.",
  "project.emptyCircuitBody":
    "Add or select a circuit in the project. Empty projects cannot open the studio board. Living Device needs a board.",
  "project.emptySupport": "Support FAQ · empty project on Living Device",
  "status.blankCanvas":
    "Law: blank board is free play — light Living Device when ready. Blank board — free play · light Living Device when ready.",
  "status.clickPlace":
    "Law: place first; lamps need Wire + Run. Click the Living Device board to place {name} · lamps light after Wire + Run.",
  "status.armPlacement":
    "Law: arm placement, then click fabric. Arm {name} placement on Living Device.",
  "status.clickPlaceWire":
    "Law: place, then wire pin-to-pin. Click the Living Device board to place {name} · then wire pin-to-pin for Living Device light.",
  "toast.gateArmed":
    "Law: armed gate waits for board click, then pin-to-pin. {gate} is armed (sky ring in Gates). Click the Living Device board, then drag pin to pin — Living Device lights after Wire + Run.",
  "coach.rvTitle":
    "Law: decode control, assemble spine, prove a program. RV32I on Living Device — not a screenshot.",
  "home.backupRestored":
    "Law: restore may need reload. Backup restored — reload if the Living Device home spine looks stale. Still stuck? Support FAQ → progress disappeared.",
  "home.pathsUnlockBlurb":
    "Law: one Boolean spine unlocks multi-ISA paths after cert. RV32I, LC-3, ARM, and friends unlock after Gate-1 cert on Living Device — one shared Boolean spine first. Support FAQ · path choice.",
  "home.scaleUnlockBlurb":
    "Law: scale ladder opens after Boolean spine cert. Device → gate → block → core → machine — opens after you certify the Boolean spine on Living Device. Support FAQ · path choice.",
  "home.spineLabel": "Your progress · ",
  "home.teachingSpine": "Teaching path",
  "rail.curriculumSpine":
    "Law: curriculum spine is the MIT-aligned Living Device path. Curriculum spine · Living Device MIT path.",
  "rail.curriculumSpinePlain":
    "Law: curriculum spine is the MIT path on Living Device. Curriculum spine · Living Device.",
  "rail.spineComplete":
    "Law: teaching spine complete — free build; fabric grows free. Teaching spine complete · Living Device fabric grows free.",
  "spine.nextBuildTip":
    "Law: next is BUILD — assemble spine wires on Living Device before you claim the machine.",
  "lab.hintSupport": "Support FAQ · next lab on Living Device",
  "status.rvSpineTesting":
    "Law: RV spine test is lamp truth on Core x5. RV spine wired · Core lab x5={x5} — testing on Living Device…",
  "home.sharedSpine":
    "Law: one Boolean spine, then architecture paths. One shared Boolean spine on Living Device. Architecture paths open after you certify — CMOS to machines. Support FAQ · path choice.",
  "dock.centerToastNext": "Choose Next in the completion card when you are ready.",
  "ghost.bestLine": "Best {gates}g · {wires}n · τ{delay} · Living Device bill",
  "celebrate.tipSupport": "Support FAQ · clear path on Living Device",
  "railHost.spineDone":
    "Law: teaching spine done on Living Device — electives and architecture keep the loop warm, not a credits wall.",
  "status.bridgeHolds":
    "Law: bridge holds when lamps stay green under load. Bridge holds — {title} · {gates}g/{wires}n · Living Device lamps green.",
  "home.steamLiveBlurb":
    "Law: store page is live ops; offline build matches lab spine. Open the Steam store page — offline desktop build matches this Living Device lab spine. AppID set is still required for depot upload. Support FAQ · achievements.",
  "home.steamPending":
    "Law: play now — AppID is ops, not a content lock. Depot AppID is not live yet. Play the web or desktop build now — Living Device + achievements unlock locally. Support FAQ · achievements.",
  "studio.freePlayHint":
    "Law: spine done still enforces physics — empty endgame is not credits. Teaching spine done. Living Device still enforces physics. Keep the ritmo with electives, Arq paths, and free play; empty endgame is a review killer only if you stop. Support FAQ · emptyEndgame.",
  "toast.stageClearedSpine":
    "Law: spine clear opens electives, not the end. Stage {index} {cleared} cleared — spine complete. Electives next; Living Device factory still runs. Support FAQ · path choice + softlock rescue Gate-2 path quiz and specialty electives stay open on Living Device.",
  "rail.spineFree":
    "Law: teaching spine complete — free build on Living Device; specialty electives stay valid. Teaching spine complete · free build on Living Device · hazards/buses/Mealy/predict still open.",
  "status.spineComplete":
    "Law: teaching spine complete unlocks free build on honest fabric — specialty electives stay open. Teaching spine complete — free build unlocked · Living Device fabric grows free · hazard/bus/Mealy/predict desks remain.",
  "toast.spineComplete":
    "Law: teaching spine done unlocks electives & free build — fabric stays honest. Teaching spine complete — electives & free build unlocked (hazards, buses, Mealy/Moore, branch-predict). Living Device fabric stays honest. Empty endgame keeps specialty desks open. Support FAQ · electives & free build.",
  "rail.freePlayTip":
    "First light: connect A to Y, predict the light, then test the machine. Support FAQ if the board feels blank.",
  "coach.gate2Transfer":
    "Law: Gate-2 path quiz is optional MIT transfer after cert — practice draws mix domains (boolean/FSM/CMOS through microarch) so fundamentals stay visible; full depth list is under Support → MIT topics catalog on Living Device — not a second wall.",
  "rail.gate2Tip":
    "Law: post-cert Gate-2 transfers memory/μarch depth (MESI, AMAT, ROB, BTB) while lamps still decide on Living Device.",
  "rail.freePlayGate2":
    "Law: free play keeps specialty electives open; Gate-2 path quiz adds MESI/3C/fence transfer without a credits roll on Living Device.",
  "home.gate2AfterCert":
    "Law: cert is readiness, not the end — Gate-2 path quiz transfers scoreboard, MESI, page faults, and Harvard vs von Neumann on Living Device.",
  "mission.gate2PathTip":
    "Law: path quiz grades phrases on Living Device — Gate-2 items cover set-associative AMAT, write policies, and out-of-order ROB commit.",
  "living.gate2Elective":
    "Law: sealed chips stay honest; Gate-2 electives deepen CMOS ratioed/TG, static discipline, and bus fight X without reopening width on Living Device.",
  "rail.freePlaySupport":
    "Law: free play still runs Living Device physics. Support FAQ · free play on Living Device.",
  "share.sandboxMode":
    "Law: free play keeps lamps as truth. Sandbox mode — build anything. Electives, factories, and Core lab stay open. Living Device still the lamp truth.",
  "studio.sandboxFirstLightHint":
    "Law: first light teaches predict → build → test on Living Device lamps. Free play is open. First light teaches predict → build → test — start there. Stuck empty? Support FAQ · softlock.",
  "home.certSpineBlurb":
    "Law: generic skills before ISA — NOT → AND → half-adder → CODE → CMOS → valid levels on Living Device. Generic skills every path needs. No ISA commitment yet. Support FAQ if the spine feels blank after clear.",
  "cmos.nestAlu":
    "Law: nest the 1-bit ALU before width stamp. Nest 1-bit ALU block (Sum/Carry) · Living Device.",
  "status.blockNestAlu":
    "Law: nest the 1-bit ALU before the RV factory. Block nest · 1-bit ALU (Sum/Carry) — drop into RV32I factory next · Living Device still the lamp truth.",
  "pred.sum_0_carry_0_if_a_b_0": "Sum=0 Carry=0 if A=B=0",
  "pred.sum_0_cout_0_if_all_inputs_0": "Sum=0 Cout=0 if all inputs 0",
  "pred.sum_1_carry_1_if_a_b_0": "Sum=1 Carry=1 if A=B=0",
  "pred.sum_1_cout_1_if_all_inputs_0": "Sum=1 Cout=1 if all inputs 0",
  "core.sumPass":
    "Law: Sum 1..3 PASS means the program held. Sum 1..3 → PASS · Living Device held the program.",
  "coach.rv32iSum":
    "Law: x5=6 proves the path. Open Arch tab → Core lab and Run Sum 1..3. The board check is the program, not paper — Living Device spine must execute.",
  "status.coreLabHint":
    "Law: Arch tab runs Sum 1..3; lamps execute. Core lab · Arch tab → Run Sum 1..3 (x5=6) · Living Device executes the program.",
  "status.runCoreLabSum":
    "Law: Core lab runs the program on lamps until x5=6. Run Core lab · Sum 1..3 until x5=6 (Arch tab) · Living Device must match.",
  "coach.datapath1":
    "Law: PC→IMEM→REGFILE→ALU→DMEM→WB spine. Wire the labeled path on Living Device fabric, then Core lab Sum 1..3.",
  "coach.aluBit":
    "Law: OP selects the lane — OP=0 is A⊕B (sum bit), OP=1 passes B. Check the mux select pin — Living Device Y must follow OP.",
  "coach.blinkBackward":
    "Law: Y=¬A. Trace Y backward: check NOT orientation and pin-to-pin wires (A→NOT.in, NOT.out→Y). Living Device Y should flip when A toggles.",
  "coach.fullAdd":
    "Law: Sum=A⊕B⊕Cin; Cout=majority(A,B,Cin). Check the failing output pin first on Living Device lamps, then the half-adder join.",
  "status.checkFailingRow":
    "Law: first failing row is the lamp miss to debug. Check the first failing row on Living Device lamps.",
  "status.gate1BossStatic":
    "Law: Gate-1 boss is Blueprint Desk only — sim frozen on purpose. Gate 1 boss · STATIC FINALE — Blueprint Desk only, sim frozen · Living Device offline on purpose.",
  "status.scaffoldPaused":
    "Law: paused frame keeps fabric dark until resume. Lab frame: {title} — sim paused · Living Device dark until you resume.",
  "status.chainDone":
    "Law: chain carry, then finish bit I/O on lamps. Chained {n} carry/link wire(s) — finish bit I/O on Living Device.",
  "coach.halfAdd":
    "Law: Sum=A⊕B, Carry=A∧B. Two outputs: XOR for Sum, AND for Carry. Fan-out A and B to both gates — check Living Device Sum/Carry lamps together.",
  "coach.rule.addStamp":
    "Law: Sum = A⊕B(+Cin) · Carry = majority. Build the bit, then stamp width — do not redraw every column. Prove one slice on Living Device first.",
};

export type MessageKey = keyof typeof en;

const ptBR: Record<MessageKey, string> = {
  "home.scoreMachineEntry": "Construir uma máquina de pontuação",
  "home.scoreMachineCouldNotOpen": "Não foi possível abrir a máquina",
  "home.scoreMachineOpening": "Abrindo a máquina…",
  "home.scoreMachineUnavailable":
    "Não foi possível abrir esta máquina. Atualize Projetos para encontrar seu trabalho salvo.",
  "home.scoreMachineEntryHint":
    "Já conhece portas lógicas? Construa um contador, conecte um display e adicione pausa e reinício.",
  "home.scoreMachineProject": "Máquina de pontuação",
  "home.scoreMachineContinue": "Continuar a jornada da máquina",
  "home.scoreMachineProgress": "{done}/{total} construções testadas",
  "play.scoreMachine.title": "Máquina de placar",
  "play.scoreMachine.summary": "{stage}/{total} · {goal}",
  "play.scoreMachine.purpose": "Construa um contador, mostre o placar e adicione pausa e reinício.",
  "play.scoreMachine.current": "Construção atual",
  "play.scoreMachine.passing": "Passando agora",
  "play.scoreMachine.tested": "Construção testada",
  "play.scoreMachine.saved": "Construção salva",
  "play.scoreMachine.ahead": "Mais adiante",
  "play.scoreMachine.revisit": "Revisitar construção",
  "play.scoreMachine.open": "Abrir construção",
  "play.scoreMachine.revisitLabel": "Abrir {stage}: {name}",
  "play.scoreMachine.savedAs": "Salvo como {name}",
  "play.scoreMachine.next": "Próximo: {goal}",
  "play.scoreMachine.complete":
    "As três construções foram testadas. Revisite qualquer uma e continue experimentando.",
  "play.scoreMachine.checkAgain":
    "Você já testou esta construção. Verifique novamente após alterações.",
  "play.scoreMachine.saveFailed":
    "Seu circuito passou, mas não foi possível salvar a etapa da jornada. Libere espaço e execute o teste novamente.",
  "play.scoreMachine.takeaway.counter":
    "Seu contador avança uma vez por borda de subida e volta de F para 0.",
  "play.scoreMachine.takeaway.display":
    "Os mesmos quatro bits agora têm um display legível. Em seguida, adicione pausa e reinício ao placar.",
  "play.scoreMachine.takeaway.controls":
    "Sua pontuação é mantida durante a pausa. O reinício tem prioridade na próxima borda de subida.",
  "hud.cpiHelp": "Ciclos por instrução — quanto menor, melhor",
  "hud.ipcHelp": "Instruções por ciclo — quanto maior, melhor",
  "hud.overBudget": "Limite excedido",
  "hud.passed": "Teste aprovado",
  "hud.untested": "Ainda não testado",
  "hud.empty": "Comece a construir",
  "hud.nextEmpty":
    "Coloque uma entrada, uma porta lógica e uma saída. Conecte seus pinos para criar um caminho de sinal.",
  "hud.nextTest": "Conecte os componentes e execute um teste para verificar as saídas.",
  "hud.nextBudget": "Reduza o custo destacado de portas, área ou atraso e teste novamente.",
  "hud.nextFailed":
    "{passed} de {total} casos passaram. Inspecione as saídas que falharam e suas conexões e teste novamente.",
  "hud.nextPassed":
    "Todos os casos passaram. Continue experimentando ou avance para o próximo desafio.",
  "hud.nextHierarchy":
    "As saídas correspondem. Transforme a lógica exigida em um chip reutilizável para concluir.",
  "hud.nextCmos": "As saídas correspondem. Conclua a implementação CMOS exigida para finalizar.",
  "canvas.startTitle": "Crie um caminho de sinal",
  "canvas.startBody":
    "Escolha uma entrada, uma porta lógica e uma saída em Peças. Conecte os pinos e execute o circuito.",
  "canvas.liveSignals": "Sinais ao vivo",
  "canvas.noSignals": "Nenhum sinal ainda. Conecte uma entrada para observar os valores.",
  "canvas.signal": "Sinal {n}",
  "canvas.low": "Baixo",
  "canvas.high": "Alto",
  "canvas.unknown": "Desconhecido",
  "canvas.floating": "Flutuante",
  "canvas.toggleInput": "Clique em uma entrada para alternar seu valor.",
  "canvas.activeLayer": "Camada ativa",
  "canvas.fit": "Enquadrar circuito ou seleção",
  "canvas.suggested": "Sugerido",
  "agent.logAccepted": "Aceitou {n} partes + {w} fios (desfazível).",
  "agent.logRejectedN": "Rejeitou {n} partes ghost.",
  "agent.logRejected": "Rejeitado.",

  "common.close": "Fechar",
  "common.save": "Salvar",
  "common.next": "Próximo",
  "common.help": "Ajuda",
  "chrome.mobileCode": "Código · Dispositivo Vivo",
  "insp.code": "Código · Dispositivo Vivo",
  "insp.function": "Função · Dispositivo Vivo",
  "insp.layer": "Camada · Dispositivo Vivo",
  "insp.position": "Posição · Dispositivo Vivo",
  "insp.align": "Alinhar · Dispositivo Vivo",
  "lab.resume": "Retomar · Dispositivo Vivo",
  "tour.skip": "Pular · Dispositivo Vivo",
  "mission.testFail":
    "Lei: FALHOU é desacordo das lâmpadas. FALHOU · o Dispositivo Vivo mostra o erro.",
  "mission.testBudget":
    "Lei: corte antes do Make Chip. ORÇAMENTO · corte antes do Make Chip · o Dispositivo Vivo ainda conta portas.",
  "mission.testPass":
    "Lei: PASSOU significa que as lâmpadas batem. PASSOU · lâmpadas do Dispositivo Vivo batem.",
  "mission.testLabel": "Teste",
  "toast.stageKicker": "Estágio · Dispositivo Vivo",
  "toast.stageOpens":
    "Lei: desbloqueios listam o próximo lab no Dispositivo Vivo — não é tela de créditos · abre {list} no Dispositivo Vivo · FAQ de Suporte",
  "toast.stageClearedNext":
    "Lei: limpar estágio abre o próximo; sem timer de pressa. Estágio {index} {cleared} limpo → {next}{opens} · caminho do Dispositivo Vivo (sem pressa).",
  "toast.beatCleared":
    "Lei: clear de batida é lâmpadas segurando a lei do tema. Batida {beat}/{beats} completa · {theme} · caminho do Dispositivo Vivo.",
  "toast.nextMission":
    "Lei: próxima missão quando pronto — sem pressa. Próximo: {title} — continue quando pronto no Dispositivo Vivo.",
  "toast.nextMissionBeat":
    "Lei: próxima batida quando pronto — lâmpadas ainda decidem. Seguinte: {title} · batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "toast.stageStart": "Começar · Dispositivo Vivo",
  "toast.stageStartBeat":
    "Lei: Prever → testar cada batida. Comece batida {beat}/{beats}{theme} · Dispositivo Vivo · Prever → testar",
  "toast.gateFallback":
    "Lei: Prever primeiro quando travado. Próxima porta · bandeja Portas do Dispositivo Vivo (Prever primeiro quando travado).",
  "layers.active": "Ativo · Dispositivo Vivo",
  "agent.proposedWires": "+ {n} fio(s) proposto(s)",
  "agent.draftReady":
    "Lei: revise o diff semântico antes de aceitar. Rascunho de proposta pronto na área isolada: {parts} partes, {wires} fios — revise o diff semântico antes de aceitar no Dispositivo Vivo.",
  "agent.reject":
    "Lei: rejeitar mantém o tecido igual. Rejeitar proposta · manter o Dispositivo Vivo inalterado.",
  "agent.accept":
    "Lei: aceitar aplica como transação rotulada desfazível. Aceitar proposta · aplicar no Dispositivo Vivo.",
  "agent.acceptAll":
    "Lei: aceitar tudo grava a proposta nas lâmpadas. Aceitar tudo · gravar proposta no Dispositivo Vivo.",
  "agent.acceptSelected":
    "Lei: aceite parcial ainda é sua escolha nas lâmpadas. Aceitar selecionados · aplicar parcial no Dispositivo Vivo.",

  "studio.crashTitle": "O Studio tropeçou",
  "studio.crashRetry": "Tentar studio de novo",

  "status.groupMove":
    "Lei: mover grupo é layout no tecido do Dispositivo Vivo. Grupo · {name} · layout do Dispositivo Vivo.",

  "status.codeIoSummary":
    "Lei: portas de código ainda ligam no tecido. {name} · {ins} in / {outs} out · portas do Dispositivo Vivo.",
  "status.codeError": "Código · Dispositivo Vivo: {msg}",
  "status.codeDetail": "Dispositivo Vivo · {detail}",
  "status.codeOk": "Dispositivo Vivo · {detail}",

  "lock.generic": "Bloqueado · porta do currículo do Dispositivo Vivo",
  "mission.prereqSoftGapHint":
    "Lei: lacuna suave é jogável, mais dura. Ainda jogável; espere luta mais dura no Dispositivo Vivo — preencha pré-reqs quando puder.",
  "mission.prereqSupport":
    "Lei: pré-requisitos mantêm o eixo do Dispositivo Vivo honesto. FAQ de Suporte · pré-requisitos no Dispositivo Vivo.",
  "mission.prereqSoftGap":
    "Lei: lacuna suave é jogável; o tecido ainda roda. Lacuna suave de pré-req · o Dispositivo Vivo ainda roda.",
  "mission.difficultyLabel": "Dificuldade · Dispositivo Vivo",
  "lock.curriculumStage": "Lei: travado pelo estágio do currículo no caminho do Dispositivo Vivo.",

  "status.partsWires":
    "Lei: contagem do tecido é peças e fios sob o Teste. {p} peça(s), {w} fio(s) · tecido do Dispositivo Vivo.",
  "a11y.selectedCount": "{n} selecionado(s)",
  "status.partsWiresPlus":
    "Lei: o tecido cresceu; o Teste ainda dona a honestidade. {p} peça(s), {w} fio(s) (+) · tecido do Dispositivo Vivo.",
  "status.foldRelief":
    "Lei: carimbar cresce o tecido sem redesenhar. Alívio Make Chip · o tecido do Dispositivo Vivo pode crescer quando você carimba.",
  "status.hierarchyFoldHint":
    "Lei: sele um recorte que funciona antes da largura. Selecione um recorte do Dispositivo Vivo que funciona, depois Make Chip quando quiser largura — hierarquia convida carimbo, não redesenho.",
  "status.crystallizedNamed":
    "Lei: cristalizar destrava um batimento nomeado. Cristalizado · {title} · desbloqueio do Dispositivo Vivo.",
  "status.codeBlackbox":
    "Lei: estrutura desconhecida fica honesta. Não deu para elaborar a estrutura — caixa-preta honesta C-CODE · o Dispositivo Vivo ainda mostra pinos externos.",
  "status.factoryIsa":
    "Lei: ISA da fábrica é a lente do lab, não outro motor de honestidade. Fábrica · {isa} · Dispositivo Vivo.",

  "layers.showFloor": "Mostrar andar · Dispositivo Vivo",
  "layers.hideFloor": "Ocultar andar · Dispositivo Vivo",

  "app.crashTitle": "Algo deu errado",
  "app.crashRetry": "Tentar novamente",

  "common.copy": "Copiar",
  "status.partsCopied": "Copiou {n} partes · Dispositivo Vivo",
  "share.fmtTxt": "TXT",
  "share.classSummary":
    "Lei: resumo de classes é honestidade de classificação na importação. Classes {summary} · relatório de importação do Dispositivo Vivo.",
  "share.classUnsupported":
    "Lei: sem suporte é nomeado — nada some em silêncio. Sem suporte · nada some em silêncio no Dispositivo Vivo.",
  "share.classOpaque":
    "Lei: caixas opacas são preservadas, não apagadas. Opaco preservado · o Dispositivo Vivo mantém a caixa-preta.",
  "share.classApproximated":
    "Lei: aproximado é melhor esforço, não exato. Aproximado · melhor esforço do Dispositivo Vivo.",
  "share.classEquivalent": "equivalente · comportamento do Dispositivo Vivo",
  "share.classExact": "exato · mapeia a uma peça do Dispositivo Vivo",
  "share.warnTag": "AVISO",
  "share.errTag": "ERRO",
  "share.placeCount":
    "Lei: contagem de colocação é atividade da paleta no tecido. Colocar {n} · paleta do Dispositivo Vivo.",
  "share.ok": "OK",
  "share.fmtJson": "JSON",

  "home.allProjects": "Todos os projetos",
  "home.showAllProjects": "Ver todos os {count} projetos",
  "home.showRecentProjects": "Mostrar projetos recentes",
  "home.searchProjects": "Buscar projetos",
  "home.noMatchingProjects": "Nenhum projeto corresponde a “{query}”. Tente outro nome.",
  "home.playProject": "Primeira luz",
  "home.studioProject": "Circuito sem título",
  "home.experience.playHint": "Sua primeira conquista em 5–8 minutos",
  "home.experience.studioHint": "Uma tela em branco. Suas regras.",
  "home.experience.classroomHint": "Comece com uma tarefa guiada",
  "stuck.recovery": "Opções para recomeçar",

  "home.previewTitle": "Experimente um circuito ao vivo",
  "home.previewToggle": "Alternar entrada A",
  "home.previewHint": "Alterne A. O inversor produz o oposto em Y.",
  "home.previewLightOn": "A é 0. Y é 1. A luz está acesa.",
  "home.previewLightOff": "A é 1. Y é 0. A luz está apagada.",

  "home.crashSummary":
    "Uma sessão anterior encontrou um problema. Seus circuitos salvos ainda devem estar aqui.",
  "home.crashDetails": "Detalhes do erro",
  "mission.noResults":
    "Nenhuma lição corresponde à busca. Tente o nome de uma porta ou limpe a busca.",
  "hud.freeBuild": "Criação livre",
  "hud.nextFreeBuild":
    "Alterne uma entrada para acompanhar os sinais. Abra o depurador para inspecionar um valor.",

  "home.crashTitle": "Recupere seu trabalho local",
  "home.support": "FAQ de Suporte",
  "home.destinationNav": "Destinos do início",
  "home.productSubtitle": playerBrand("pt-BR").tagline,
  "home.experienceEyebrow": "Escolha como entrar",
  "home.experienceTitle": "Um circuito. Três formas de usá-lo.",
  "home.experience.playLabel": "Jogar",
  "home.experience.playPromise": "Faça uma máquina funcionar e depois escale-a.",
  "home.experience.studioLabel": "Estúdio",
  "home.experience.studioPromise": "Projete, inspecione e reutilize um circuito sério.",
  "home.experience.classroomLabel": "Sala de aula",
  "home.experience.classroomPromise": "Aprenda construindo, testando e enviando.",
  "home.experience.playAction": "Iniciar uma máquina",
  "home.experience.studioAction": "Abrir o estúdio",
  "home.experience.classroomAction": "Entrar na sala de aula",
  "home.projectsDestination": "Projetos",
  "home.learnDestination": "Aprender",
  "home.supportDestination": "Suporte",
  "home.recoveryDestination": "Recuperação",
  "home.storeDestination": "Loja e status",
  "home.learnDestinationBlurb":
    "Monte com orientação, experimente livremente ou crie sua própria máquina. Seu circuito acompanha você.",
  "learn.optionalClassroom": "Prática opcional no Classroom",
  "learn.classroomTitle": "Monte seu primeiro circuito com feedback",
  "learn.classroomSummary":
    "Monte um inversor, teste sua previsão e mantenha o circuito e as evidências juntos.",
  "learn.classroomAction": "Começar tarefa introdutória",
  "learn.classroomMeta": "Mantenha seu circuito e tudo o que você construir",
  "learn.sharedArtifact": "Continue de onde parou",
  "learn.sharedArtifactSummary":
    "Seus projetos salvos ficam neste dispositivo. Abra Projetos quando quiser continuar o trabalho.",
  "learn.playAction": "Abrir prática no Play",
  "learn.playMeta": "Montagem e escala sem roteiro obrigatório",
  "learn.studioAction": "Abrir o Studio",
  "learn.studioMeta": "Projetar, inspecionar e reutilizar",
  "home.supportDestinationBlurb":
    "Encontre respostas sobre tarefas, projetos, configuração e solução de problemas.",
  "home.recoveryDestinationBlurb": "Faça backup, restaure ou reinicie o progresso local.",
  "home.storeDestinationBlurb": "Confira o lançamento na Steam e o status do produto.",
  "home.openProject": "Abrir",
  "home.openExistingInPlay": "Abrir este projeto no Play",
  "home.openExistingInStudio": "Abrir este projeto no Studio",
  "home.projectsTitle": "Seus projetos de circuitos",
  "home.projectsBlurb":
    "Continue um trabalho recente ou comece um novo circuito salvo neste dispositivo.",
  "home.newProject": "Novo projeto",
  "home.creatingProject": "Criando projeto…",
  "home.startLearning": "Começar a aprender",
  "home.crashDismiss": "Dispensar aviso",
  "home.crashReset": "Reiniciar certificação…",
  "studio.resetProgress": "Zerar progresso…",
  "studio.restoreLocalBackup":
    "Lei: restaurar é progresso local-primeiro do Dispositivo Vivo. Restaurar backup local… · progresso do Dispositivo Vivo.",

  "cmd.home": "Ir para o início",
  "cmd.new": "Novo projeto",
  "cmd.analytics": "Abrir análises",
  "cmd.toolMove": "Ferramenta de seleção",
  "cmd.toolPlace": "Colocar componente",
  "cmd.toolWire": "Ferramenta de fio",
  "cmd.runSim": "Executar simulação",
  "cmd.debug": "Abrir depurador",
  "cmd.share": "Compartilhar projeto",
  "cmd.paletteAria": "Paleta de comandos",
  "cmd.placeholder": "Buscar comandos…",
  "cmd.noResults": "Nenhum comando encontrado",
  "wire.connectionValid": "Conexão de {width} bit(s)",
  "wire.samePin": "Escolha outra porta",
  "wire.noDriver": "Conecte a uma porta capaz de dirigir este sinal",
  "wire.multipleDrivers": "Duas portas de saída não podem dirigir a mesma conexão",
  "wire.widthMismatch": "Largura de barramento incompatível: {sourceWidth} para {targetWidth}",
  "status.packedMixed": "Partes packed e escalares precisam de adaptador explícito: {detail}",
  "status.packedUnsupported": "Esta parte packed ainda não é simulada: {detail}",
  "status.packedWidth": "Largura incompatível na rede packed: {detail}",
  "status.packedEndpoint": "Um fio aponta para um pino inexistente. Reconecte-o.",
  "status.packedInput": "{name} = {value}",
  "packedInput.label": "Valor packed",
  "packedInput.empty": "Digite um valor.",
  "packedInput.invalid": "Use hexadecimal, binário, decimal ou bits 0/1/X/Z.",
  "packedInput.overflow": "O valor não cabe nesta largura de porta.",
  "packedInput.unknown-width": "Padrões com X/Z devem incluir todos os bits.",
  "wire.keyboardSelectEndpoints": "Selecione uma origem e um destino",
  "wire.keyboardNoOutput": "A seleção não tem porta de saída",
  "wire.keyboardSelectTarget": "Selecione também um componente de destino",
  "wire.keyboardTargetInput": "Selecione um destino com porta de entrada",
  "wire.keyboardNoFreeInput": "O destino selecionado não tem entrada desconectada",
  "wire.nameTitle": "Nome da rede",
  "wire.nameCancel": "Cancelar",
  "wire.nameSave": "Salvar",
  "wire.rerouteSegment": "Redirecionar segmento {n}",

  "welcome.title": "Monte seu primeiro circuito funcional",
  "welcome.playTitle": "Acenda a luz",
  "welcome.playBody":
    "Comece com uma luz apagada e um interruptor. Ligue o sinal, veja o que muda e preveja o que acontece ao virar o interruptor.",
  "welcome.startPlay": "Jogar primeira luz",
  "welcome.firstLight": "Primeira luz · Jogar",
  "welcome.playProject": "Primeira luz",
  "play.onboarding.beat1": "Ligue A diretamente a Y para acender a luz.",
  "play.onboarding.beat2": "Agora faça a luz apagar quando o interruptor estiver ligado.",
  "welcome.body":
    "Coloque peças, ligue-as, Preveja o resultado e Teste no Dispositivo Vivo; use Make Chip ou o Seletor de demanda opcional quando quiser escalar.",
  "welcome.bodyShort":
    "Aprenda o ciclo principal montando um inversor real. Você vai colocar, conectar, prever e testar cada etapa.",
  "welcome.firstLesson": "Primeira lição · Inversor",
  "welcome.stepBuild": "Monte o circuito",
  "welcome.stepPredict": "Preveja a saída",
  "welcome.stepTest": "Teste cada entrada",
  "play.stepConnect": "Ligue o interruptor",
  "play.stepPredict": "Preveja a luz",
  "play.stepRun": "Execute a máquina",
  "play.goal": "Objetivo · faça a máquina funcionar",
  "play.evidence": "Observe o sinal viajar de A até Y.",
  "play.railHint":
    "Ligue A diretamente a Y e execute a máquina. A luz mostra o que seu circuito faz.",
  "play.campaignProgress": "Primeira hora · {done}/{total} · {goal}",
  "play.campaignComplete": "Primeira hora · 8/8 · Próximo: {direction}",
  "mission.predChooseAll": "Escolha 0 ou 1 para cada saída ({outputs}) antes de salvar.",
  "mission.predConceptHelp":
    "Acompanhe a entrada por cada porta e pense na regra de cada uma. A previsão é o que você espera; o teste mostrará o que o circuito faz.",
  "coach.inverterWire": "Ligue A → NOT → Y",
  "coach.inverterWireHelp": "Ajuda para ligar este circuito",
  "coach.inverterBuildHelp": "Ajuda para montar este circuito",
  "play.inverterComplete": "Inversor concluído",
  "play.next.repetition":
    "Selecione o circuito e use Duplicar três vezes para criar quatro cópias.",
  "play.next.makeChip":
    "Selecione uma cópia que funciona e escolha Make Chip para reutilizá-la como uma única peça.",
  "play.next.displayWorkload":
    "Alterne uma entrada e execute o display. Observe quantos pixels o circuito entrega.",
  "play.next.displayPressure":
    "Aumente a demanda, execute novamente e use os pixels ausentes ou o atraso medido para melhorar o circuito.",
  "play.next.ownership":
    "Escolha uma direção no menu de progresso da primeira hora para começar sua próxima máquina.",
  "play.beat.firstLight": "Ligue A a Y",
  "play.beat.inversion": "Ligue e teste o inversor",
  "play.beat.prediction": "Trave uma previsão",
  "play.beat.repetition": "Repita o padrão quatro vezes",
  "play.beat.makeChip": "Torne-o reutilizável",
  "play.beat.displayWorkload": "Execute uma carga real de display",
  "play.beat.displayPressure": "Aumente a demanda do display",
  "play.beat.ownership": "Revise a fronteira da máquina",
  "play.direction.failed":
    "Não foi possível iniciar a próxima máquina. Seu circuito atual está intacto; tente novamente.",
  "play.direction.choose": "Escolher o próximo passo",
  "play.direction.title": "Faça esta máquina ser sua",
  "play.direction.blurb":
    "Comece um novo circuito. Sua primeira máquina e seus chips reutilizáveis continuam neste projeto.",
  "play.direction.visual": "Máquina visual",
  "play.direction.visualHint": "Anime padrões de luz com contadores e timing.",
  "play.direction.sound": "Máquina sonora",
  "play.direction.soundHint": "Transforme um sinal em ritmo e tom com PWM.",
  "play.direction.programmable": "Máquina programável",
  "play.direction.programmableHint":
    "Passe de portas para um núcleo RISC-V controlado por programa.",
  "classroom.evidence": "Evidência · execute os testes e envie seu resultado",
  "classroom.testAndSubmit": "Testar e enviar",
  "classroom.assignmentTitle": "Primeira luz",
  "classroom.assignmentLocal": "Construa o inversor, execute o teste e envie o projeto salvo.",
  "classroom.allowedParts": "Tipos de componente permitidos",
  "classroom.visibleTests": "Testes que você pode executar",
  "classroom.rubric": "Pontuação total",
  "classroom.points": "pontos",
  "classroom.openStarter": "Abrir projeto inicial",
  "classroom.part.input": "Entrada",
  "classroom.part.not": "NOT",
  "classroom.part.output": "Saída",
  "classroom.partUnavailable": "Esse componente não está disponível nesta tarefa.",
  "classroom.editorStatus": "Projeto da tarefa · monte aqui e volte para Testar e enviar.",
  "classroom.workspaceTitle": "Monte, teste, envie",
  "classroom.workspaceBlurb": "Uma tarefa, um projeto, uma trilha honesta de evidências.",
  "classroom.workflow": "Fluxo da tarefa",
  "classroom.stepBuild": "Montar",
  "classroom.stepBuildHint": "Abra o início e termine o circuito no estúdio.",
  "classroom.stepTest": "Testar",
  "classroom.stepTestHint": "Execute cada vetor visível contra o mesmo projeto salvo.",
  "classroom.stepSubmit": "Enviar",
  "classroom.stepSubmitHint": "Envie o projeto e os testes aprovados como evidência local.",
  "classroom.noProject": "Comece pelo projeto da tarefa",
  "classroom.noProjectHint":
    "O início fica salvo localmente para manter montagem e evidências juntas.",
  "classroom.projectLabel": "Seu projeto",
  "classroom.openProject": "Abrir projeto",
  "classroom.evidenceTitle": "Lista de evidências",
  "classroom.evidenceReady": "Pronto",
  "classroom.evidencePending": "Pendente",
  "classroom.attempts": "tentativas",
  "classroom.testResults": "Resultados dos testes visíveis",
  "classroom.explanationLabel": "Explique seu projeto",
  "classroom.explanationHint": "Descreva o caminho do sinal em uma ou duas frases.",
  "classroom.runTests": "Executar testes visíveis",
  "classroom.submit": "Enviar tarefa",
  "classroom.submitted": "Tarefa enviada",
  "classroom.working": "Verificando…",
  "classroom.testRunPassed": "Todos os testes visíveis passaram. Suas evidências estão prontas.",
  "classroom.testRunFailed":
    "O circuito não produziu a saída esperada. Abra o projeto, corrija-o e execute o teste novamente.",
  "classroom.testFailureDetail":
    "Em “{test}”, {output} deveria ser {expected}, mas o circuito produziu {actual}. Abra o projeto, corrija-o e execute o teste novamente.",
  "classroom.testsPassedTitle": "Testes aprovados",
  "classroom.testFailedTitle": "O circuito precisa de correção",
  "classroom.submittedTitle": "Tarefa enviada",
  "classroom.startFailedTitle": "Não foi possível abrir a tarefa",
  "classroom.startFailedBody":
    "Tente abrir o projeto inicial novamente. Se continuar falhando, use a Recuperação para baixar um backup.",
  "classroom.checkUnavailableTitle": "Não foi possível verificar este projeto",
  "classroom.checkUnavailableBody":
    "Seu projeto continua disponível. Tente os testes visíveis novamente ou abra o projeto para revisá-lo.",
  "classroom.saveFailedTitle": "Não foi possível salvar suas evidências",
  "classroom.saveFailedBody": "Mantenha esta página aberta e tente novamente antes de sair.",
  "classroom.nextTestHint": "Próximo passo: execute os testes visíveis no circuito salvo.",
  "classroom.nextExplanationHint": "Próximo passo: explique seu projeto antes de enviar.",
  "classroom.readyHint":
    "Suas evidências estão prontas. Envie quando estiver satisfeito com o trabalho.",
  "classroom.attemptLimitHint": "Não há mais tentativas de envio para esta tarefa.",
  "quiz.assignmentUnavailableTitle": "Esta tarefa não está disponível",
  "quiz.assignmentUnavailableBody":
    "Confira o link da tarefa ou abra a tarefa introdutória da Sala de aula.",
  "quiz.openIntroAssignment": "Abrir a tarefa introdutória",
  "settings.languageDisplay": "Idioma e visualização",
  "settings.backupsData": "Backups e dados salvos",
  "settings.privacyLocal":
    "Os registros de falha ficam neste dispositivo. Nada é enviado sem você compartilhar.",
  "settings.restoringBackup": "Restaurando backup…",
  "settings.aboutPrivacy": "Sobre e privacidade",
  "debug.signalsEmpty":
    "Execute o circuito ou avance um passo para descobrir sinais. Escolha um sinal para explicar seu valor.",
  "debug.showAllDiagnostics": "Mostrar todos os {n} diagnósticos",
  "debug.showFewerDiagnostics": "Mostrar menos diagnósticos",
  "debug.waveSummary": "Mostrando {shown} de {total} amostras · {signals} de {totalSignals} sinais",
  "debug.waveMissing": "Não registrado nesta amostra",
  "history.emptyHint":
    "Dê um nome a este circuito acima e salve uma versão para comparar ou restaurar.",
  "share.saveImage": "Salvar imagem do circuito",
  "share.imageHint":
    "Salve a vista atual como imagem ou copie um snapshot editável deste circuito.",
  "share.snapshotHint":
    "Arquivos de circuito editáveis incluem os chips vinculados. Um backup completo preserva todos os projetos e circuitos.",
  "share.openRecovery": "Fazer backup do projeto",
  "share.saveSnapshot": "Salvar circuito editável (.json)",
  "share.openSnapshot": "Abrir circuito editável (.json)…",
  "share.openSnapshotHint":
    "Substitui este circuito pelo arquivo salvo. Desfazer restaura o circuito anterior.",
  "share.openSnapshotFailed":
    "Não foi possível abrir o arquivo. Tente novamente ou confira o formato.",
  "status.saveFailed":
    "Não foi possível salvar o arquivo. Seu projeto continua disponível neste dispositivo.",
  "status.modulesMissing":
    "Este circuito precisa de módulos que não estão neste projeto. Restaure o backup completo do projeto. Seu trabalho atual não mudou.",
  "share.summaryHint":
    "O resumo descreve este circuito em texto. Seu projeto salvo fica neste dispositivo.",
  "share.copyFailed": "Não foi possível copiar. Tente novamente ou salve uma imagem.",
  "share.copying": "Copiando…",
  "share.systemFailed":
    "Não foi possível abrir o compartilhamento. Tente copiar um resumo ou salvar uma imagem.",
  "palette.clearSearch": "Limpar busca",
  "palette.searchResults": "Resultados da busca",
  "palette.results": "{n} peças encontradas",
  "palette.keyboardChoice": "{name} · Enter para posicionar",
  "classroom.submissionBlockedTitle": "Envio bloqueado",
  "classroom.submissionSaved":
    "Tarefa enviada localmente. Suas evidências estão salvas neste projeto.",
  "classroom.guidanceGoal":
    "Monte o comportamento pedido no projeto inicial e prove-o com os vetores visíveis.",
  "classroom.guidanceBlurb":
    "A tarefa nunca usa o banco de prática. Os testes leem o projeto que você abriu e salvou.",
  "classroom.integrityNote":
    "A evidência local inclui o instantâneo do projeto e sua execução determinística.",
  "welcome.tipShort": "A orientação permanece ao lado da tela enquanto você trabalha.",
  "welcome.enter": `Entrar na fundição ${playerBrand("pt-BR").name} · Dispositivo Vivo`,
  "welcome.startCert": "Começar sua primeira montagem",
  "home.welcomeAria": `Boas-vindas à ${playerBrand("pt-BR").name}`,
  "home.hero1": "Modele sinais ao vivo",
  "home.hero2": "Monte, observe, adicione demanda, redesenhe e use Make Chip para escalar.",
  "home.hero3": "Faça lâmpadas virarem computadores de verdade.",
  "home.lede":
    "Monte um circuito funcional, observe-o no Dispositivo Vivo, adicione demanda, redesenhe e use Make Chip para escalar.",
  "home.how1": "1 · Monte um circuito e veja seus sinais mudarem.",
  "home.how2": "2 · Teste suas ideias e aumente a demanda quando quiser.",
  "home.how3": "3 · Transforme um circuito funcionando em um chip reutilizável.",
  "home.loopTipGoal": "Montar → observar → demanda → redesenhar → Make Chip → escalar",
  "home.loopTipBlurb":
    "Monte e observe o Dispositivo Vivo, Preveja e Teste, adicione demanda, redesenhe e use Make Chip para escalar.",
  "home.loopTipSupport": "Abrir ajuda do Play",
  "home.examTip":
    "Lei: passar é recuperação, não speedrun de coach. Exame Gate-1 fechado. Pratique domínios fracos antes — passar é recuperação, não speedrun de coach. Labs do Dispositivo Vivo ficam abertos para reconstruir · FAQ de Suporte.",
  "home.examTipSupport": "FAQ de Suporte · exame no Dispositivo Vivo",
  "home.delayedTip":
    "Lei: checagem espaçada prova retenção. Checagem espaçada — espere o timer. Maestria MIT é o que gruda após uma noite no Dispositivo Vivo, não o que você decorou. FAQ de Suporte se a espera parecer vazia.",
  "home.delayedTipSupport":
    "Lei: recuperação espaçada é maestria com intervalo no Dispositivo Vivo. FAQ de Suporte · recuperação espaçada no Dispositivo Vivo.",
  "mission.blueprintTipGoal":
    "Lei: cert estática escreve a regra; lâmpadas ficam apagadas até Enviar. Cert estática — escreva a regra · o Dispositivo Vivo fica apagado até Enviar.",
  "toast.stageGateGoal":
    "Lei: portão de estágio limpo mantém labs abertos. Portão de estágio limpo · labs do Dispositivo Vivo ficam abertos.",
  "toast.stageUnlocksLabel":
    "Lei: estágios desbloqueados são profundidade de caminho em lâmpadas honestas. Desbloqueados no caminho do Dispositivo Vivo.",
  "glossary.tip":
    "Passe o cursor num termo para a definição MIT. Glossário é consulta, não substitui prever a linha no Dispositivo Vivo.",
  "glossary.tipSupport": "FAQ de Suporte · glossário do lab no Dispositivo Vivo",
  "chrome.keyboardTipBlurb":
    "V seleciona · H move a tela · W conecta · R gira · ⌘/Ctrl Enter testa · ? abre os atalhos.",
  "chrome.keyboardTipSupport": "FAQ de Suporte · teclado no Dispositivo Vivo",
  "chrome.controllerTipBlurb":
    "Lei: o Dispositivo Vivo fica no canto superior direito; trava tem FAQ. Mostrado uma vez por perfil na primeira conexão do pad. O Dispositivo Vivo fica no canto superior direito. Travou? FAQ de Suporte → Deck/trava.",
  "chrome.steamInputMap":
    "Lei: o loop de fábrica fica no canto superior direito. Mapeie botões no Steam Input. O Dispositivo Vivo fica no canto — demanda + Make Chip selam o loop de fábrica.",
  "chrome.controllerTipSupport":
    "Lei: FAQ de Suporte cobre mapa do controle no Dispositivo Vivo. FAQ de Suporte · controle no Dispositivo Vivo",
  "pause.tipGoal": "Loop do Play · montar → observar → demanda → redesenhar → Make Chip → escalar",
  "quit.tipGoal": "Chips e progresso permanecem neste aparelho · Dispositivo Vivo local primeiro",
  "quit.tipBlurb":
    "Autosave local mantém o projeto e os chips selados. Baixe um backup em Ajustes antes de apagar um perfil. O eixo do Dispositivo Vivo viaja no arquivo — FAQ de Suporte se o progresso sumir.",
  "quit.tipSupport":
    "Lei: sair com segurança mantém o progresso local do Dispositivo Vivo. FAQ de Suporte · sair com segurança no Dispositivo Vivo.",
  "fail.predictTipBlurb":
    "Lei: trave a previsão antes de montar. Preveja primeiro — depois monte. O Dispositivo Vivo espelha sua previsão. {blurb}",
  "fail.notTipSupport": "FAQ de Suporte · falha de Teste no Dispositivo Vivo",
  "fail.predictTipSupport": "FAQ de Suporte · trava de previsão no Dispositivo Vivo",
  "freePlay.tipBlurb":
    "Tabelas-verdade, orçamentos, hierarquia e Prever→testar ainda valem no Dispositivo Vivo. Jogo livre não é ignorar regras — monte sua máquina sob a mesma física. Travou? FAQ de Suporte.",
  "freePlay.tipSupport": "FAQ de Suporte · jogo livre no Dispositivo Vivo",
  "spine.tipGoal": "Eixo primeiro no Dispositivo Vivo, eletivas depois",
  "related.lockTip":
    "Chips relacionados esmaecidos ficam travados de propósito — passe o mouse ou clique para o motivo da trava de estágio. O caminho do Dispositivo Vivo permanece honesto.",
  "mission.relatedSupport":
    "Lei: labs relacionados aprofundam a mesma lei no Dispositivo Vivo. FAQ de Suporte · labs relacionados no Dispositivo Vivo.",
  "seq.tip":
    "Dica sequencial: um motor no tempo no Dispositivo Vivo — bordas mudam estado; níveis entre bordas seguram.",
  "seq.tipSupport": "FAQ de Suporte · bordas sequenciais no Dispositivo Vivo",
  "status.edgeStepSupport": "Entender a temporização do clock",
  "arch.tipGoal":
    "Lei: escolha de ISA é lente, não core pronto. Escolha de ISA é lente no Dispositivo Vivo, não um core pronto.",
  "why.emptyTip":
    "Execute ou avance o circuito e selecione um sinal para conferir suas entradas e fontes.",
  "why.emptySupport": "Ajuda para inspecionar sinais",
  "exam.delayedTipGoal":
    "Lei: recuperação espaçada é o exame — tecido offline de propósito. Recuperação espaçada é o exame · Dispositivo Vivo offline de propósito.",
  "volt.tipGoal":
    "Lei: níveis válidos são trilhos, não símbolos ideais. Níveis válidos ≠ símbolos ideais 0/1 · trilhos do Dispositivo Vivo.",
  "volt.tipBlurb":
    "Lei: varra Vin; margens de ruído nomeiam a janela válida. Varra Vin na profundidade do Dispositivo Vivo. Olhe Vout, margens de ruído e qual caminho FET está on. Leia a pilha CMOS estática antes de confiar num 0/1 digital.",
  "volt.panelSupport": "Abrir ajuda de tensão",
  "quiz.modeExamGoal":
    "Lei: exame fechado — Dispositivo Vivo offline de propósito. Exame Gate-1 fechado · Dispositivo Vivo offline de propósito.",
  "quiz.modeExamBlurb":
    "Lei: raciocine de livro fechado, depois envie. Sem espiar a placa. Raciocine por tabelas-verdade e timing, depois envie no relógio. Labs do Dispositivo Vivo reabrem depois.",
  "quiz.modeDelayedGoal":
    "Lei: recuperação espaçada — Dispositivo Vivo offline de propósito. Checagem de recuperação espaçada · Dispositivo Vivo offline de propósito.",
  "quiz.modePracticeWeakGoal":
    "Lei: pratique domínios fracos, depois reconstrua nas lâmpadas. Praticar domínios fracos · reconstruir no Dispositivo Vivo em seguida.",
  "quiz.modePracticeGoal":
    "Lei: prática aberta; labs continuam a checagem honesta. Prática aberta · labs do Dispositivo Vivo continuam a checagem honesta.",
  "exam.tipPracticeGoal": "Prática = diagnosticar domínios fracos · reconstrua no Dispositivo Vivo",
  "exam.tipExamGoal":
    "Lei: exame closed-book é commit sob tempo — tecido offline de propósito. Exame closed-book = commit sob tempo · Dispositivo Vivo offline de propósito.",
  "exam.panelSupport": "Abrir ajuda do exame",
  "exam.tipExamBlurb":
    "Lei: sem espiar a placa — raciocine com tabelas-verdade, timing e codificação. Sem espiar a placa. Raciocine por primeiros princípios — tabelas-verdade, timing e codificação — depois envie. O Dispositivo Vivo fica offline de propósito.",
  "exam.resultFailGoal":
    "Lei: falha é mapa, não parede — labs ficam abertos. Falha é mapa, não parede · labs do Dispositivo Vivo ficam abertos.",
  "layers.tip":
    "Ghost outras camadas para focar um fatia do barramento no Dispositivo Vivo. Camadas organizam o desenho — não mudam a conectividade da simulação.",
  "layers.tipSupport": "FAQ de Suporte · andares no Dispositivo Vivo",
  "module.tip":
    "Caminho de hierarquia — use Subir para sair de um chip caixa-preta. Make Chip cedo em fatias que funcionam (abstração MIT). O Dispositivo Vivo continua uma máquina só.",
  "module.tipSupport": "FAQ de Suporte · hierarquia de chip no Dispositivo Vivo",
  "debug.tip": "Selecione um sinal para conferir suas fontes e entender seu valor.",
  "debug.supportFaq": "Ajuda com a depuração",
  "debug.supportFaqShort": "Ajuda do depurador",
  "cmos.forgeTip":
    "Lei: pMOS sobe, nMOS desce — nunca ambos ligados com força. CMOS complementar na profundidade do Dispositivo Vivo: pMOS puxa para cima, nMOS puxa para baixo — nunca deixe ambos ligados com força (briga = X). FAQ de Suporte · profundidade CMOS.",
  "cmos.forgeSupport": "FAQ de Suporte · profundidade CMOS no Dispositivo Vivo",
  "cmos.networkTip":
    "Lei: VDD em cima, GND embaixo; Y briga se ambos os caminhos on. Esquema didático do Dispositivo Vivo: VDD em cima, GND embaixo. pMOS acima, nMOS abaixo. Y briga se ambos os caminhos ligados com força — isso é X, não nível legal.",
  "cmos.networkSupport": "FAQ de Suporte · esquemático CMOS de ensino no Dispositivo Vivo",
  "dock.clearedTip":
    "Tente explicar por que funciona. Você pode continuar experimentando ou criar um chip reutilizável antes de avançar.",
  "dock.clearedSupport": "Ajuda com os próximos passos",
  "budget.failTipGoal": "Fique no orçamento no Dispositivo Vivo — coloque a peça ensinada",
  "budget.failTipBlurb":
    "Restrição MIT no Dispositivo Vivo: correto e barato. Apague portas sobrando e reteste.",
  "budget.failTipSupport": "FAQ de Suporte · muro de orçamento no Dispositivo Vivo",
  "hierarchy.tipBlurb":
    "Hierarquia no Dispositivo Vivo — faça Make Chip de uma fatia que funciona numa caixa-preta (abstração MIT) e continue montando o tecido quando quiser largura. Subir volta à placa pai.",
  "hierarchy.tipSupport": "FAQ de Suporte · hierarquia no Dispositivo Vivo",
  "ghost.tipGoal": "Custo fantasma — prévia antes de colocar · conta do Dispositivo Vivo",
  "ghost.tipBlurb":
    "Veja a conta antes de colocar. Projetos MIT contam portas cedo. O Dispositivo Vivo cobra cada porta sob demanda.",
  "ghost.tipSupport": "FAQ de Suporte · conta fantasma no Dispositivo Vivo",
  "width.tipSupport": "FAQ de Suporte · muro de largura no Dispositivo Vivo",
  "research.lockTipGoal": "Travado — termine os pré-requisitos · eixo do Dispositivo Vivo primeiro",
  "stage.requiredTip":
    "Lei: chips obrigatórios abrem labs; eletivas esperam — lâmpadas ainda decidem o desbloqueio. Toque um chip para abrir aquele lab no Dispositivo Vivo. O desbloqueio do estágio espera estes — eletivas (hazards, barramentos, Mealy/Moore, preditor) podem esperar.",
  "stage.requiredSupport":
    "Lei: labs obrigatórios do estágio são portões de honestidade no Dispositivo Vivo. FAQ de Suporte · labs obrigatórios de estágio no Dispositivo Vivo.",
  "stage.labCoachSupport":
    "Lei: coach do estágio aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · coach de estágio no Dispositivo Vivo.",
  "stage.narrativeSupport":
    "Lei: história do estágio é narrativa de caminho MIT no Dispositivo Vivo. FAQ de Suporte · história de estágio no Dispositivo Vivo.",
  "analytics.tip":
    "Lei: telemetria só local — nada sobe; travas ficam no aparelho. Telemetria só local — tempo de jogo, clears, crashes neste aparelho. Nada sobe. Travas? FAQ de Suporte no Início · Dispositivo Vivo fica local.",
  "analytics.supportFaq": "FAQ de Suporte · analytics no Dispositivo Vivo",
  "analytics.crashLogTip":
    "Lei: log de crash é só no aparelho — resgate de trava via FAQ de Suporte. Buffer em anel no aparelho. Compartilhe só se abrir bug. Resgate de trava: Início/Ajustes → FAQ de Suporte · Dispositivo Vivo fica local.",
  "analytics.crashSupport": "FAQ de Suporte · log de crash no Dispositivo Vivo",
  "home.steamLabel": "STEAM",
  "home.steamSoon": "Página Steam em breve · Dispositivo Vivo jogável agora",
  "home.feat1t":
    "Lei: fábrica de sinais vivos é honestidade de lâmpada no tecido. Fábrica de sinais vivos · Dispositivo Vivo.",
  "home.feat2t": "Automação Make Chip · Dispositivo Vivo",
  "home.feat3t": "Studio + Academy + Steam · um Dispositivo Vivo",
  "home.feat3b":
    "Lei: fábrica zen por padrão; prontidão de ferramenta fechada é opcional. Jogo de fábrica zen por padrão; prontidão opcional de ferramenta fechada alinhada ao MIT; saves offline no desktop no Dispositivo Vivo.",
  "home.stageCaption": "Mesmo circuito · Projete + teste",
  "home.syllabusTitle":
    "Lei: plano de quatro semanas anda no eixo do Dispositivo Vivo. Plano Gate 1 de quatro semanas · eixo do Dispositivo Vivo.",
  "home.pathsTitle":
    "Lei: caminhos de arquitetura são escolhas de profundidade da fábrica. Caminhos de arquitetura · fábrica do Dispositivo Vivo.",
  "home.studioTime": "Tempo de estúdio ·",
  "home.backupTitle": "Fazer backup ou restaurar progresso",
  "home.backupExport": "Baixar backup…",
  "home.backupImport": "Restaurar backup…",
  "home.startGate1": "Começar certificação Gate-1",
  "home.certProgress":
    "Lei: progresso de cert conta cápsulas do eixo no Dispositivo Vivo. Progresso {done}/{total} · eixo do Dispositivo Vivo.",
  "home.pathLabName": "Lab {short}",
  "home.pathDifficultyLabel":
    "Lei: dificuldade de caminho é profundidade; demanda do Dispositivo Vivo continua a checagem honesta. Dificuldade de caminho · a demanda do Dispositivo Vivo continua a checagem honesta.",
  "home.certificationProject": "Certificação",
  "home.untitledProject": "Projeto sem título",
  "home.pathGatesSuffix":
    "Lei: sufixo de portas é pressão de caminho no tecido. · portas no Dispositivo Vivo",
  "home.gate1Exam":
    "Lei: exame cronometrado mantém o Dispositivo Vivo offline no livro fechado. Exame Gate 1 cronometrado · Dispositivo Vivo offline no livro fechado.",
  "home.gate1ExamPassed":
    "Lei: passar no exame ainda usa labs como checagem honesta. Exame Gate 1 cronometrado · passou · caminhos de lab do Dispositivo Vivo ainda são a checagem honesta.",
  "home.foundryBasics": `Lei: bases do ${playerBrand("pt-BR").name} começam nas lâmpadas da fábrica do Dispositivo Vivo. Bases do ${playerBrand("pt-BR").name} · fábrica do Dispositivo Vivo.`,
  "analytics.title": "Analytics · Dispositivo Vivo",
  "analytics.crashes": "Log local de crashes · Dispositivo Vivo",
  "analytics.noCrashes": "Sem crashes registrados no Dispositivo Vivo.",
  "analytics.placed":
    "Lei: contagem colocada é atividade de construção no tecido. Componentes colocados · Dispositivo Vivo.",
  "analytics.placeHint":
    "Lei: coloque peças para popular as lâmpadas do tecido. Coloque peças para popular o Dispositivo Vivo.",
  "analytics.activity": "Atividade recente · Dispositivo Vivo",
  "analytics.noActivity": "Sem atividade ainda no Dispositivo Vivo.",
  "analytics.heading": "Analytics · Dispositivo Vivo",
  "analytics.studioLabel": "Estúdio · Dispositivo Vivo",
  "analytics.sub":
    "Resumo local de eventos deste perfil no Dispositivo Vivo (QA Steam — nada enviado).",
  "analytics.home": "Início · Dispositivo Vivo",
  "analytics.clear": "Limpar · Dispositivo Vivo",
  "analytics.refresh": "Atualizar · Dispositivo Vivo",
  "analytics.sim":
    "Lei: analytics de simulação acompanham corridas no tecido. Simulação · Dispositivo Vivo.",
  "analytics.runs": "Execuções · Dispositivo Vivo",
  "analytics.avgDeltas": "Deltas médios · Dispositivo Vivo",
  "analytics.comments": "Comentários · Dispositivo Vivo",
  "analytics.crashHint":
    "Buffer circular para diagnóstico Steam no Dispositivo Vivo (desktop também grava userData/crashes.jsonl).",
  "analytics.studioTime": "tempo de estúdio · Dispositivo Vivo",
  "analytics.missionsCleared":
    "Lei: clears são leis que seguraram nas lâmpadas. Missões limpas · Dispositivo Vivo.",
  "analytics.achievements": "conquistas · Dispositivo Vivo",
  "quiz.examTitle": "Exame Gate 1 cronometrado",
  "quiz.delayedTitle": "Revisão adiada",
  "quiz.practiceTitle": "Prática",
  "quiz.focusing":
    "Lei: foque domínios, depois reconstrua nas lâmpadas. Foco: {domains} · depois labs do Dispositivo Vivo.",
  "quiz.practiceWeakTitle":
    "Lei: prática de domínios fracos, depois reconstruir no Dispositivo Vivo. Prática · domínios fracos · reconstruir no Dispositivo Vivo em seguida.",
  "quiz.disclaimer":
    "Lei: não são questões oficiais MIT — auto-nota por palavras/frases é feedback de prática, não nota de exame com fiscal humano. Não são questões oficiais de exame MIT — prática de maestria alinhada a tópicos públicos estilo 6.1910. Labs do Dispositivo Vivo continuam o caminho honesto. FAQ de Suporte · MIT.",
  "quiz.foundry": `${playerBrand("pt-BR").name} · Dispositivo Vivo`,
  "quiz.closedTool": "Ferramenta fechada: sem simulação, forge ou IA.",
  "quiz.itemProgress": "Item {n} / {total} · {domain}",
  "quiz.newForm": "Começar novo formulário",
  "quiz.timeRemaining": "Tempo restante: {t}",
  "quiz.draftRestored": "Rascunho restaurado com respostas e tempo restante.",
  "quiz.submit": "Enviar respostas",
  "quiz.answerRequired": "Escreva uma resposta para continuar.",
  "quiz.retry": "Refazer exame",
  "quiz.practiceWeak": "Praticar áreas fracas",
  "quiz.passBadge": "APROVADO",
  "quiz.notYetBadge": "AINDA NÃO",
  "quiz.overallNeed":
    "Lei: pisos de nota ainda deixam cert de lab como destravar caminho. Geral {pct}% (precisa {need}%, piso de domínio {floor}%) · cert de lab do Dispositivo Vivo ainda destrava caminhos.",
  "quiz.weakDomains": "Domínios fracos: {list} · reconstrua no Dispositivo Vivo",
  "exam.rebuildLabsBlurb":
    "Lei: o quiz nomeia a lacuna; lâmpadas provam a reconstrução — handoff multi-lab por domínio. A prática do quiz nomeia a lacuna; as lâmpadas do Dispositivo Vivo provam a reconstrução. Abra o living primário, depois eletivas de especialidade (hazards static/dinâmico, tri-state/open-drain, Mealy/Moore, preditor) quando listadas. Prever, Testar estrutura, depois Por quê.",
  "exam.rebuildLabCta": "Abrir {lab} · {kind}",
  "exam.rebuildKindPredict": "mesa de prever",
  "exam.rebuildKindBlueprint": "mesa fechada",
  "exam.rebuildKindLiving": "placa viva",
  "exam.rebuildLabsGoal": "Reconstruir domínios fracos",
  "home.rebuildLabProject":
    "Lei: reconstrua lab nomeado nas lâmpadas — placa viva ou mesa fechada de especialidade. Reconstruir · {lab} · Dispositivo Vivo.",
  "quiz.readinessBadgeSaved": "Selo de prontidão salvo",
  "quiz.rowOk": "ok · Living Device",
  "quiz.rowWeak": "fraco · reacenda o Dispositivo Vivo",
  "quiz.home": "Início · eixo do Dispositivo Vivo",
  "quiz.supportTipGoal":
    "Lei: Por quê? na placa, depois FAQ. Travou após falha? · Por quê? no Dispositivo Vivo, depois FAQ de Suporte",
  "quiz.modeSupport":
    "Lei: FAQ de Suporte nomeia modos de quiz no Dispositivo Vivo. FAQ de Suporte · modos de quiz no Dispositivo Vivo.",
  "quiz.sessionComplete": "Revisão concluída",
  "quiz.delayedRemaining":
    "Lei: timer até a bateria atrasada destravar. {time} restantes · Dispositivo Vivo.",
  "quiz.nextReview": "Próxima revisão: {date} ({days}d)",
  "quiz.notYet": "Ainda não — revise os domínios fracos primeiro.",
  "quiz.priorPass": "Aprovação anterior salva",
  "quiz.finishCertFirst":
    "Lei: termine o eixo de certificação antes de caçar selo de exame. Termine a certificação primeiro · eixo do Dispositivo Vivo antes do exame.",
  "quiz.retakeMastery": "Refazer para dominar",
  "quiz.reasoning": "Explique seu raciocínio…",
  "quiz.readinessDisclaimer":
    "Lei: prontidão interna só — não é crédito MIT; cert de lab é honestidade. Prontidão interna só — não é crédito MIT. Cert de lab do Dispositivo Vivo é o caminho honesto.",
  "clear.nextMission":
    "Lei: próxima missão ainda aplica física nas lâmpadas. Próxima missão · continue o Dispositivo Vivo crescendo.",
  "clear.keepReviewing":
    "Lei: continue revisando as lâmpadas antes de Próximo — a lei só segura se o tecido segurar. Continue revisando as lâmpadas do Dispositivo Vivo.",
  "clear.missionCleared":
    "Lei: clear de missão significa que a lei segurou nas lâmpadas. MISSÃO LIMPA · o Dispositivo Vivo segurou a lei.",
  "clear.kicker":
    "Lei: missão limpa significa que a lei segurou nas lâmpadas. MISSÃO LIMPA · Dispositivo Vivo.",
  "clear.nextUp": "A seguir no Dispositivo Vivo:",
  "clear.certPickPath":
    "Lei: cert completo libera profundidade de arquitetura — lâmpadas ainda decidem. Certificação completa — escolha um caminho de arquitetura abaixo · a fábrica do Dispositivo Vivo continua.",
  "clear.whyHolds":
    "Lei: por quê do clear é a lei que segurou nas lâmpadas. Por que segura no Dispositivo Vivo.",
  "clear.nextLabStep":
    "Lei: próximo passo do lab é o próximo checkpoint honesto. Próximo passo do lab · Dispositivo Vivo.",
  "clear.nextLabBeat":
    "Lei: próxima batida é o próximo checkpoint honesto. Próximo · batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "clear.nextMissionBtn":
    "Lei: próxima missão após clear ainda aplica física. Próxima missão · Dispositivo Vivo.",
  "clear.certComplete":
    "Lei: cert completo libera caminhos mais profundos — motor de honestidade igual. Certificação completa · o Dispositivo Vivo liberou caminhos mais profundos.",
  "mission.ownership":
    "Lei: fronteira de posse é hierarquia no tecido. Fronteira de posse · hierarquia do Dispositivo Vivo.",
  "mission.ownershipSupport":
    "Lei: fronteira de posse é selar uma vez e carimbar largura no Dispositivo Vivo. FAQ de Suporte · fronteira de posse no Dispositivo Vivo.",
  "mission.ownedBorrowed":
    "Próprios {owned}/{total} · emprestados {borrowed} · tecido do Dispositivo Vivo",
  "mission.lockPredict":
    "Lei: trave a previsão antes do Teste olhar as lâmpadas. Travar previsão · depois olhe o Dispositivo Vivo.",
  "mission.testStructure":
    "Lei: Teste estrutura compara com as lâmpadas. Testar estrutura · Dispositivo Vivo.",
  "mission.fillNotes":
    "Lei: preencha notas para defender o caminho nas lâmpadas. Preencher notas de ensino · defender o caminho do Dispositivo Vivo.",
  "mission.submitStatic":
    "Lei: envie a resposta estática, depois defenda nas lâmpadas. Enviar resposta estática · defender o caminho do Dispositivo Vivo.",
  "mission.predLocked":
    "Lei: commit-then-verify. Previsão travada · o Dispositivo Vivo espelha após o Teste.",
  "mission.predictBefore":
    "Lei: Prever antes de Testar. Preveja antes do teste — o Dispositivo Vivo espelha após travar.",
  "mission.predCommitVerify":
    "Lei: commit-then-verify estilo MIT. Nomeie cada bit de saída do primeiro estímulo, depois trave antes do Teste no Dispositivo Vivo.",
  "mission.predSupport":
    "Lei: Prever antes de Testar no Dispositivo Vivo. FAQ de Suporte · Prever antes de Testar no Dispositivo Vivo",
  "mission.failCoachSupport":
    "Lei: coach de falha nomeia a próxima reconstrução no Dispositivo Vivo. FAQ de Suporte · coach de falha no Dispositivo Vivo.",
  "mission.certCount":
    "Lei: contagem de cert acompanha cápsulas do eixo no Dispositivo Vivo. Cert {done}/{total} · eixo do Dispositivo Vivo.",
  "coach.stepPredict":
    "Lei: Prever primeiro fecha o loop de honestidade. 1. Prever · Dispositivo Vivo.",
  "coach.stepToggle":
    "Lei: alterne entradas e olhe as lâmpadas. 2. Alterne A · olhe o Dispositivo Vivo.",
  "coach.clickToWire":
    "Lei: lâmpadas precisam de caminho contínuo. Clique nos pinos para ligar · o Dispositivo Vivo precisa de um path.",
  "exam.readyLabel":
    "Lei: prontidão de exame é interna; cert de lab libera caminhos. Prontidão de exame (interna) · caminho honesto do Dispositivo Vivo é cert de lab.",
  "exam.readinessSupport":
    "Lei: prontidão de exame é caminho de reconstrução, não muro. FAQ de Suporte · prontidão de exame no Dispositivo Vivo.",
  "exam.badgeOnFile":
    "Lei: selo de exame está no arquivo; cert de lab ainda libera caminhos. Selo de exame no arquivo · cert de lab do Dispositivo Vivo ainda libera caminhos.",
  "exam.takeGate1":
    "Lei: exame Gate 1 é opcional; labs ficam abertos de qualquer forma. Opcional: fazer exame Gate 1 · labs do Dispositivo Vivo ficam abertos.",
  "coach.missionFallback": "missão",
  "toolbar.testStructure": "Testar estrutura · Dispositivo Vivo",
  "mission.desireLabel": "Desejo · meta no Dispositivo Vivo",
  "mission.centerCoach":
    "Lei: botão central é trave-e-verifique num passo. O botão central trava Y e monta a porta — trave-e-verifique MIT num passo. Lâmpadas do Dispositivo Vivo ainda decidem.",
  "mission.scaffoldSupport":
    "Lei: nível de esqueleto é modo de honestidade do Dispositivo Vivo. FAQ de Suporte · esqueleto no Dispositivo Vivo.",
  "mission.predictHelp":
    "Lei: estilo MIT trave-e-verifique — nomeie bits, trave, olhe lâmpadas. Estilo MIT trave-e-verifique: nomeie cada bit de saída do primeiro estímulo, trave, depois olhe as lâmpadas do Dispositivo Vivo antes de Testar estrutura.",
  "mission.capsules":
    "Lei: cápsulas são unidades de caminho no tecido. Cápsulas · caminho do Dispositivo Vivo.",
  "rail.certPath":
    "Lei: caminho de cert é o eixo Gate-1 no tecido. Caminho de cert · Dispositivo Vivo.",
  "rail.oneCapsule":
    "Lei: uma cápsula por vez — termine o coach central; o Dispositivo Vivo espelha a placa. Uma cápsula por vez — termine o coach central. O Dispositivo Vivo espelha a placa. Abra Detalhes só quando precisar de profundidade.",
  "rail.compactSupport":
    "Lei: trilho compacto mantém o chrome do Dispositivo Vivo calmo. FAQ de Suporte · trilho compacto no Dispositivo Vivo.",
  "rail.less": "Menos · trilho do Dispositivo Vivo",
  "rail.details": "Detalhes · Dispositivo Vivo",
  "rail.oneCapsuleShort": "Uma cápsula por vez — termine o coach central.",
  "coach.firstHour":
    "Lei: a primeira hora é colocar → ligar → prever → testar. Primeira hora · Dispositivo Vivo.",
  "mission.signalFoundry": `Lei: ${playerBrand("pt-BR").name} é a marca de lab do Dispositivo Vivo. ${playerBrand("pt-BR").name} · lab do Dispositivo Vivo.`,
  "mission.searchLabs": "Buscar labs · Dispositivo Vivo",
  "mission.searchLabsPh": "Buscar labs (arquivo)… · Dispositivo Vivo",
  "mission.labBeat":
    "Lei: batida de lab é o checkpoint honesto atual. Batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "spine.finishGate1":
    "Cert {done}/{total} · feche o Gate-1 antes dos estágios lab no Dispositivo Vivo",
  "spine.stagesComplete":
    "Cert {done}/{total} · Estágios completos · o tecido do Dispositivo Vivo segura",
  "spine.stageLine":
    "Cert {done}/{total} · Estágio {index}/{stages} · {reqDone}/{reqTotal} obrigatórios · caminho do Dispositivo Vivo",
  "mission.scaffoldLiving": "tecido Dispositivo Vivo",
  "mission.scaffoldBlueprint":
    "Lei: blueprint planeja antes das edições no tecido. Blueprint · planeje antes do Dispositivo Vivo.",
  "tab.design": "Desenho",
  "tab.code": "Código",
  "tab.why": "Por quê",
  "tab.tree": "Árvore",
  "tab.share": "Compartilhar",
  "palette.search": "Buscar componentes…",
  "palette.searchLabel": "Buscar uma peça",
  "palette.searchHint": "/ ou P · Enter",
  "palette.chooseAction": "Escolha uma peça ou arraste-a direto para a placa.",
  "palette.placeAction":
    "Clique na placa para colocar {name} uma vez. Shift-clique para continuar colocando.",
  "palette.dragHelp":
    "Clique para armar, pressione Enter para escolher ou arraste esta peça até a placa.",
  "cmd.editProperties": "Editar propriedades selecionadas",
  "cmd.makeChip": "Criar chip da seleção",
  "cmd.enterModule": "Entrar no módulo selecionado",
  "cmd.exitModule": "Sair para o módulo pai",
  "cmd.openLayers": "Abrir árvore de objetos",
  "cmd.toggleInput": "Alternar entrada selecionada",
  "cmd.stepClock": "Avançar borda do clock",
  "palette.supportFaq": "FAQ de Suporte · paleta no Dispositivo Vivo",
  "palette.tip":
    "A busca coloca peças no Dispositivo Vivo — E/S primeiro, depois portas, depois fio (W). Travou? FAQ de Suporte.",
  "palette.recents": "Recentes · Dispositivo Vivo",
  "palette.basics": "Básicos · primeira luz do Dispositivo Vivo",
  "palette.fullCatalog": "busca o catálogo completo do Dispositivo Vivo",
  "palette.noMatches": "Nenhum componente corresponde a “{query}”",
  "palette.noMatchesBody": "Tente um termo mais curto ou limpe a busca (Esc).",
  "palette.recommended": "Próximo recomendado · missão",
  "palette.neededNow": "Necessário agora",
  "status.paletteDropPlaced": "{name} colocada. As propriedades estão abertas.",
  "arrange.rotateCw": "Rotacionar 90° horário",
  "arrange.rotateCcw": "Rotacionar 90° anti-horário",
  "arrange.flipH": "Espelhar horizontalmente",
  "arrange.flipV": "Espelhar verticalmente",
  "arrange.snapToGrid": "Ajustar à grade",
  "arrange.bringToFront": "Trazer para frente",
  "arrange.sendToBack": "Enviar para trás",
  "status.place":
    "Lei: colocar arma a peça no tecido. Colocar {name} · tecido do Dispositivo Vivo.",
  "status.hierarchySupportFaq":
    "Lei: hierarquia é selar uma vez e carimbar largura no Dispositivo Vivo. FAQ de Suporte · hierarquia no Dispositivo Vivo.",
  "status.placeClockRegister":
    "Lei: borda precisa de clock. Coloque C-CLOCK e depois um registrador · o Dispositivo Vivo precisa da borda.",
  "status.armedModule":
    "Lei: carimbo coloca largura selada. Carimbo armado · {ref} — clique na placa (tecido do Dispositivo Vivo). Esc cancela.",
  "status.armModule":
    "Lei: armar carimbo prepara módulo selado para o tecido. Armar carimbo · {ref} → Dispositivo Vivo.",
  "status.moduleName": "Chip {n} · módulo do Dispositivo Vivo",
  "status.addClock": "Adicionar clock",
  "status.ready": "Pronto · Dispositivo Vivo ocioso",
  "status.stampWidth":
    "Lei: largura vem de carimbos Make Chip. Largura por carimbo · Make Chip no Dispositivo Vivo.",
  "status.wallMeterSupport":
    "Lei: parede de largura convida Make Chip no Dispositivo Vivo. FAQ de Suporte · largura / Make Chip no Dispositivo Vivo.",
  "status.clockTreeEmpty":
    "Lei: borda precisa de árvore de clock. Árvore vazia — coloque um clock e células FF/registrador primeiro · o Dispositivo Vivo precisa de uma borda.",
  "status.clockTreeDone":
    "Lei: uma borda amostra todas as folhas. Árvore de clock · {n} ramo(s) roteado(s) — confira se uma borda amostra todas as folhas no Dispositivo Vivo.",
  "status.focusOn": "Foco · seleção do Dispositivo Vivo",
  "status.ghostKicker": "Fantasma · prévia IA no Dispositivo Vivo",
  "status.runStarlarkNamed": "Rodar {name} · gerador do Dispositivo Vivo",
  "status.fullCircuitExport":
    "Lei: exportação completa é snapshot local de netlist. Exportação completa do circuito… · snapshot de netlist do Dispositivo Vivo.",
  "status.copyBluespecFsm":
    "Lei: as lâmpadas continuam a verdade. Copiar Bluespec (regras FSM) · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.copyVerilogStructural":
    "Lei: Verilog estrutural é snapshot de netlist do tecido. Copiar Verilog (estrutural) · snapshot de netlist do Dispositivo Vivo.",
  "status.failingVectorRow":
    "Lei: linhas de falha são verdade das lâmpadas. Vetor falhando · linha {n} · lâmpadas do Dispositivo Vivo.",
  "status.mismatchedOuts":
    "Lei: descompasso nomeia o erro. Divergente: {outs} · o Dispositivo Vivo mostra o erro.",
  "status.failWaveSupport":
    "Lei: um vetor falhando ensina — Por quê no Dispositivo Vivo. FAQ de Suporte · vetor falhando no Dispositivo Vivo.",
  "status.pocketModulesTitle": "Chips de bolso (SoC) · hierarquia do Dispositivo Vivo",
  "status.pocketSupport":
    "Lei: módulos de bolso ficam no tecido do Dispositivo Vivo. FAQ de Suporte · módulos de bolso no Dispositivo Vivo.",
  "status.propsEmptyHdl":
    "Lei: uma peça, um esboço estrutural. Selecione uma única peça para ver o esboço estrutural das portas (nomes de rede vivos quando ligadas). HDL segue a fiação do Dispositivo Vivo.",
  "code.supportFaq": "FAQ de Suporte · Código / HDL no Dispositivo Vivo",
  "status.edgeStepBtn": "Avançar clock",
  "status.seqCoachTitle": "Clock e temporização",
  "play.scoreMachine.continue": "Continuar: {title}",
  "hud.delayScore": "Custo de atraso",
  "hud.simTime": "Tempo sim.",
  "hud.metrics": "Métricas",
  "hud.checkFailed": "Teste falhou",
  "hud.buildRequired": "Requisito de construção",
  "status.clockSetup": "Configurar clock e obter ajuda",
  "status.traceRestartTip": "Limpar o traçado e amostrar o estado atual sem alterar o clock.",
  "status.moreCircuitTools": "Mais ferramentas do circuito",
  "status.backToClock": "Voltar ao clock",
  "status.seqCoachSupport": "Resolver problemas do circuito",
  "status.seqEdgeOpen":
    "Lei: setup antes da subida, hold depois. Lab seq: {title} · pressione passo de Borda para o Dispositivo Vivo amostrar D→Q (setup antes da subida, hold depois).",
  "status.failLampsSelected":
    "Lei: volte das lâmpadas que falham. Lâmpadas em falha selecionadas no Dispositivo Vivo · compare chips do vetor, depois Por quê?.",
  "status.edgeStepTip":
    "Cada clique alterna o clock. A subida captura o próximo estado; a descida mantém o estado.",
  "status.edgeStepAria": "Avançar uma borda do clock",
  "status.makeChipArmedStamp":
    "Lei: selar arma o carimbo para largura. Make Chip · {name} selado e armado — clique na placa do Dispositivo Vivo para carimbar largura.",
  "status.foldedPorts":
    "Lei: portas são o contrato. Make Chip · {name} selado — {n} portas promovidas · carimbe, ligue ou abra entranhas no Dispositivo Vivo.",
  "status.foldedOpen":
    "Lei: chip selado é reutilizável. Make Chip · {name} selado — carimbe no Dispositivo Vivo ou clique duplo nas entranhas.",
  "status.waveIdle": "Ainda sem amostras",
  "status.focusFull": "Placa completa · Dispositivo Vivo",
  "status.foundryInvTitle":
    "Lei: inventário carimba chips selados. Chips — clique para carimbar no Dispositivo Vivo.",
  "status.foundryStampTitle":
    "Lei: carimbo da foundry coloca chip selado no tecido. Carimbar {name} no Dispositivo Vivo.",
  "status.foundryInvHint":
    "Lei: o último selo arma o carimbo. Depois do Make Chip, o último selo arma sozinho. Clique na placa para carimbar cópias no tecido do Dispositivo Vivo.",
  "status.foundryInvSupport":
    "Lei: Make Chip / carimbo é hierarquia no Dispositivo Vivo. FAQ de Suporte · Make Chip / carimbo no Dispositivo Vivo.",
  "status.edgeRise":
    "Lei: Q⁺ = D no 0→1. Passo de borda · subida 0→1 — amostra D em Q nos registradores · o Q do Dispositivo Vivo atualiza.",
  "status.edgeFall":
    "Lei: hold no 1→0. Passo de borda · descida 1→0 — caminho de hold; a próxima subida amostra · o Q do Dispositivo Vivo segura.",
  "status.edgeHold":
    "Lei: sem borda, sem amostra. Passo de borda · sem transição — alterne de novo para uma borda limpa · o Dispositivo Vivo espera.",
  "status.stampNoBoard":
    "Lei: carimbos precisam de tecido aberto. Abra uma placa de circuito primeiro — carimbos caem no tecido do Dispositivo Vivo.",
  "status.stampNeedFold":
    "Lei: sele antes de carimbar. Carimbo precisa de chip selado — Make Chip primeiro, depois carimbe do inventário no Dispositivo Vivo.",
  "status.chainNeedStamps":
    "Lei: coloque carimbos antes da cadeia. Nenhum elo colocado — carimbe chips em fila no tecido do Dispositivo Vivo primeiro.",
  "coach.seq.dMatchesQ":
    "Lei: Q⁺ = D na subida do CLK. D já iguala Q — a próxima subida é um hold quieto nas lâmpadas do Dispositivo Vivo.",
  "coach.seq.dDiffersQ":
    "Lei: Q⁺ = D na subida do CLK. D difere de Q — a próxima borda de subida amostra o novo D em Q no Dispositivo Vivo.",
  "status.chainWidth":
    "Lei: corrente alarga o caminho no tecido. Corrente · alargar caminho do Dispositivo Vivo.",
  "coach.rule.seqEdge":
    "Lei: só a borda de subida amostra. Nível alto não fica rastreando D — o Q do Dispositivo Vivo congela entre bordas.",
  "status.simIdle":
    "Lei: Executar acende as lâmpadas. Sim ocioso — Executar para acender lâmpadas do Dispositivo Vivo.",
  "status.simFrozenNote":
    "Lei: sim congelado precisa de Executar de novo. Simulação congelada — Executar de novo para atualizar o Dispositivo Vivo.",
  "status.clockTree": "Conectar clock",
  "status.settledDeltas": "Estável · {n}Δ · Dispositivo Vivo estável",
  "status.oscillationDeltas":
    "Lei: oscilação é turbulência, não assentamento. Oscilação · {n}Δ · turbulência do Dispositivo Vivo.",
  "status.placeQ":
    "Lei: Q coloca a próxima peça no caminho. Colocar {name} (Q) · Dispositivo Vivo.",
  "aria.designPanel": "Desenho",
  "rail.shapes": "Peças",
  "rail.layers": "Camadas",
  "rail.history": "Histórico",
  "chrome.theme": "Tema · Dispositivo Vivo",
  "chrome.share": "Compartilhar · placa do Dispositivo Vivo",
  "chrome.toggleTheme": "Alternar tema · Dispositivo Vivo",
  "palette.io": "E/S",
  "hud.coreEfficiency": "Eficiência do core",
  "hud.cpiFallbackTitle": "Mini RV32I",
  "hud.cpiStall": "{n} pausa",
  "hud.cpiStalls": "{n} pausas",
  "hud.cpiStage": "{n} estágio",
  "hud.cpiStages": "{n} estágios",
  "hud.delay": "Atraso",
  "palette.debug": "Debug",
  "palette.gates": "Portas",
  "palette.arith": "Aritmética",
  "palette.hdl": "Código",
  "palette.sequential": "Sequencial",
  "palette.wiring": "Fiação",
  "palette.memory": "Memória",
  "palette.plexers": "Roteamento",
  "palette.other": "Outros",
  "lens.label": "Lente",
  "lens.why": "Por quê?",
  "lens.whyTitle": "Explicar causalidade do sinal selecionado",
  "lens.vizAria": "Lente de visualização",
  "lens.logic_propagation.title": "Propagação de sinal",
  "lens.logic_propagation.legend": "Frentes de causalidade — ideal para “por que mudou?”",
  "lens.teaching_electrons.title": "Elétrons didáticos",
  "lens.teaching_electrons.legend":
    "Pontos em movimento para intuição. Pedagógico — não física de partículas.",
  "lens.power.title": "Atividade de potência",
  "lens.instruction_transaction.title": "Instruções e transações",
  "lens.instruction_transaction.legend":
    "Tokens arquiteturais (instr, linha de cache) — claramente não elétrons.",
  "lens.conventional_current.title": "Corrente convencional",
  "lens.conventional_current.legend": "Maior → menor potencial quando há modelo analógico.",
  "lens.voltage.title": "Tensão",
  "lens.voltage.legend": "Cor/padrão do net como tensão com limiares.",
  "hud.parts": "Peças",
  "hud.gates": "Portas",
  "hud.area": "Área",
  "status.whySelect":
    "Lei: Por quê? precisa de valor vivo. Por quê? · selecione uma peça ou rode a sim primeiro — o Dispositivo Vivo deve mostrar um valor.",
  "status.whyCausal":
    "Lei: Por quê? traça a causa até a lâmpada. Por quê? · explicação causal · Dispositivo Vivo.",
  "status.whyDriver":
    "Lei: nomeie o driver que contribui. Driver Por quê? · {kind} contribui {val} no Dispositivo Vivo.",
  "module.up": "Subir · tecido pai do Dispositivo Vivo",
  "module.path": "Hierarquia de chip · entranhas do Dispositivo Vivo",
  "clear.foldModule": "Make Chip",
  "clear.foldHint":
    "Lei: sele/carimbe e demanda opcional após clear — quando quiser. Sele num chip, carimbe no tecido do Dispositivo Vivo, suba a demanda só quando quiser mais pressão.",
  "clear.tipSupport": "FAQ de Suporte · limpar e avançar no Dispositivo Vivo",
  "clear.factoryTipSupport": "FAQ de Suporte · Make Chip no Dispositivo Vivo",
  "clear.explainDeskBlurb":
    "Lei: só fiação não é o lab inteiro — abra o blueprint desk. Abra o blueprint desk — só fiação não é o lab inteiro do Dispositivo Vivo.",
  "clear.explainTipSupport": "FAQ de Suporte · mesa de explicar no Dispositivo Vivo",
  "stuck.kicker":
    "Lei: Travado — três falhas idênticas → resgate, não raiva. Coach · Restaurar placa inicial · Missão · caminho do lab · o Dispositivo Vivo ainda mostra o erro.",
  "stuck.predictTitle":
    "Lei: trave a previsão antes do Teste. Teste bloqueado {n}× — trave a previsão primeiro · o Dispositivo Vivo espera.",
  "stuck.failTitle":
    "Lei: o mesmo erro pede mudar a placa, não o toast. A mesma placa falhou {n}× · o Dispositivo Vivo ainda mostra o erro · FAQ de Suporte.",
  "stuck.oscTitle":
    "Lei: oscilação é turbulência — quebre o loop de feedback. Oscilação {n}× · Dispositivo Vivo em turbulência — quebre o loop de feedback.",
  "stuck.oscNext":
    "Lei: quebre o laço de realimentação. Mate clocks livres ou anéis, abra Por quê?/Debug na rede em thrash, ou restaure a placa inicial no Dispositivo Vivo.",
  "stuck.jumpPath":
    "Lei: pular caminho ainda segue o Dispositivo Vivo. Pular caminho lab · o Dispositivo Vivo acompanha.",
  "stuck.labPath":
    "Lei: caminho lab é o eixo nas lâmpadas. Caminho lab · eixo do Dispositivo Vivo.",
  "stuck.labPathBeat":
    "Lei: batida de lab MIT é coach → placa inicial → caminho. Use o coach da missão (texto/CODE num clique), Restaurar placa inicial, ou caminho da Missão no Dispositivo Vivo.",
  "stuck.dismiss": "Dispensar · voltar ao Dispositivo Vivo",
  "stuck.supportFaq": "FAQ de Suporte · resgate no Dispositivo Vivo",
  "stuck.notTipSupport": "FAQ de Suporte · coach travado no Dispositivo Vivo",
  "chrome.notTipPrimarySupport": "FAQ de Suporte · coach da placa no Dispositivo Vivo",
  "stuck.resetProgress": "Redefinir progresso",
  "why.title": "Inspetor de sinais",
  "why.blurb": "Inspecione um sinal para entender seu valor.",
  "why.supportFaq": "Ajuda com a depuração",
  "why.explainSelected":
    "Lei: explique o selecionado contra a verdade das lâmpadas. Explicar peça selecionada · bater com lâmpadas do Dispositivo Vivo.",
  "why.runExplain":
    "Lei: rode o sim, depois explique um sinal. Rodar sim · explicar um sinal no Dispositivo Vivo.",
  "why.empty": "Selecione uma peça ou sinal para ver o que define seu valor.",
  "why.placeholder": "Selecione uma peça e escolha Explicar peça selecionada.",
  "why.thisValue": "Por que este valor",
  "why.walkIn": "Inspecionar porta",
  "why.drivers": "Fontes deste sinal",
  "why.drivenHigh": "O sinal resulta em 1. Confira suas fontes para ver como produzem esse valor.",
  "why.drivenLow": "O sinal resulta em 0. Confira suas fontes para ver como produzem esse valor.",
  "why.unknown":
    "X indica um valor desconhecido; Z indica que não há fonte ativa. Confira as entradas e fontes do sinal.",
  "why.statXTip":
    "X: valor desconhecido. Confira fontes em conflito, entradas desconhecidas ou estado não inicializado.",
  "why.statZTip":
    "Z: nenhuma fonte ativa. Confira as fontes do sinal e os controles de habilitação.",
  "why.statX": "X",
  "why.statZ": "Z",
  "why.xzSplitTip":
    "X indica um valor desconhecido; Z indica que não há fonte ativa. Selecione um sinal para investigar a causa.",
  "why.xzTipSupport": "Ajuda com X e Z",
  "why.summary": "{name} está em {val}. {detail}",
  "empty.noSelection": "Nada selecionado · clique numa peça do Dispositivo Vivo",
  "empty.designBody":
    "Desenho edita uma peça por vez — rótulos, rotação, portas. Lei: uma peça de cada vez. Clique uma peça na placa, ou selecione a primeira. O Dispositivo Vivo é a verdade das lâmpadas.",
  "empty.designSupport":
    "Lei: FAQ de Suporte cobre seleção de design no Dispositivo Vivo. FAQ de Suporte · seleção de design no Dispositivo Vivo",
  "empty.codeSupport":
    "Lei: FAQ de Suporte cobre Code vazio no Dispositivo Vivo. FAQ de Suporte · Code vazio no Dispositivo Vivo",
  "empty.noShapes": "Sem formas no Dispositivo Vivo",
  "empty.noShapesBody":
    "Lei: coloque uma porta ou LED para acender o tecido. Tente AND, LED ou um TTL — acenda o Dispositivo Vivo.",
  "empty.noPart": "Nenhuma peça selecionada no Dispositivo Vivo",
  "empty.noPartBody": "Selecione uma peça do Dispositivo Vivo para ver HDL estrutural.",
  "empty.boardEmpty": "Comece seu circuito",
  "empty.selectFirst": "Selecionar primeira peça",
  "empty.newBoard": "Circuito sem título",
  "empty.insideChip": "Dentro do chip",
  "empty.insideChipBlurb":
    "Lei: entranhas editam a caixa-preta; Subir volta. Construa o interior deste chip aqui — Subir leva você de volta ao tecido pai do Dispositivo Vivo.",
  "empty.thinkingDesk": "Mesa de raciocínio · plano do Dispositivo Vivo",
  "research.title": "Árvore de pesquisa",
  "research.help":
    "Desbloqueios estilo Factorio rumo ao RISC-V. Limpe missões ou nós de pesquisa — gaste estrelas para abrir trilhas cedo. O Dispositivo Vivo continua a checagem honesta.",
  "research.crystallized": "Componentes cristalizados · desbloqueios do Dispositivo Vivo",
  "research.foldHint": "Monte → teste → Make Chip num bloco reutilizável no Dispositivo Vivo.",
  "research.status": "Árvore de pesquisa — cristalize desbloqueios · fábrica do Dispositivo Vivo",
  "arch.title": "Bancada de arquitetura",
  "arch.isaFamily": "Família ISA",
  "menu.runSim":
    "Lei: rodar simulação acende lâmpadas do Dispositivo Vivo. Rodar simulação · Dispositivo Vivo.",
  "menu.mission": "Missão · Dispositivo Vivo",
  "menu.debugger": "Debugger (depurador) · Dispositivo Vivo",
  "menu.exportVhdl":
    "Lei: exportar VHDL é prova de netlist fora do aparelho. Exportar VHDL… · netlist do Dispositivo Vivo.",
  "menu.copyVerilog":
    "Lei: copiar Verilog é snapshot de netlist do tecido. Copiar Verilog · netlist do Dispositivo Vivo.",
  "menu.copyBlif": "Copiar BLIF · Dispositivo Vivo",
  "menu.aiAssist": "Assistente IA · Dispositivo Vivo",
  "menu.saveBlueprint": "Salvar esqueleto · o Dispositivo Vivo estressa depois",
  "menu.foldModule": "Make Chip",
  "menu.achievements": "Conquistas · Dispositivo Vivo",
  "menu.settings": "Ajustes do estúdio… · Dispositivo Vivo",
  "menu.supportFaq": "FAQ de Suporte · ajuda no Dispositivo Vivo",
  "menu.checkpoint": "Checkpoint (ponto de verificação) · Dispositivo Vivo",
  "menu.achievementsStatus": "Conquistas no painel Camadas · progresso do Dispositivo Vivo",
  "menu.more": "Mais · Dispositivo Vivo",
  "settings.aria": "Ajustes do estúdio · Dispositivo Vivo",
  "settings.studio": "Estúdio · Dispositivo Vivo",
  "settings.title": "Ajustes · estúdio do Dispositivo Vivo",
  "settings.close": "Fechar · voltar ao Dispositivo Vivo",
  "settings.closeAria": "Fechar ajustes · voltar ao Dispositivo Vivo",
  "settings.web": " · web Living Device",
  "settings.keymap.move": "Mover · Dispositivo Vivo",
  "settings.keymap.wire":
    "Lei: W arma o fio para pinos acenderem o tecido. Ligar pinos / portas de chip (W) · acender o Dispositivo Vivo.",
  "settings.keymap.placeLast":
    "Lei: colocar último repete a peça anterior no tecido. Colocar último · Dispositivo Vivo.",
  "settings.keymap.palette": "Buscar paleta · peças do Dispositivo Vivo",
  "settings.keymap.run":
    "Lei: R roda a sim e acende lâmpadas. Rodar sim — acender Dispositivo Vivo (R).",
  "settings.keymap.freeze":
    "Lei: congelar segura o tempo da sim no tecido. Congelar · sim do Dispositivo Vivo.",
  "settings.keymap.undo":
    "Lei: desfazer é histórico por usuário no tecido. Desfazer · Dispositivo Vivo.",
  "settings.keymap.redo":
    "Lei: refazer restaura a edição desfeita no tecido. Refazer · Dispositivo Vivo.",
  "settings.keymap.test":
    "Lei: T roda Teste estrutura contra as lâmpadas. Testar estrutura — comparar ao Dispositivo Vivo (T).",
  "settings.keymap.pan": "Lei: pan move a viewport, não as redes. Pan · vista do Dispositivo Vivo.",
  "settings.keymap.cancel": "Cancelar/Pausar · congelar Dispositivo Vivo",
  "settings.keymap.thisHelp": "Esta ajuda · teclas do Dispositivo Vivo",
  "settings.keymap.controller":
    "Controle: siga as dicas das ferramentas na tela. Teclado: V Selecionar · H Mover tela · W Fio · R Girar.",
  "settings.achievements":
    "Lei: ajustes de conquistas espelham maestria do caminho. Conquistas · caminho do Dispositivo Vivo.",
  "settings.perfMode":
    "Lei: menos animações; lâmpadas ainda acendem. Modo desempenho (menos animações) · o Dispositivo Vivo ainda acende.",
  "settings.stayOnClear":
    "Lei: fique na placa para revisar lâmpadas antes de Seguinte. Ficar na placa após clear da missão · revise as lâmpadas do Dispositivo Vivo antes de Seguinte.",
  "settings.reduceMotion":
    "Lei: reduzir movimento; o tecido fica calmo. Reduzir movimento (mestre) · o Dispositivo Vivo fica calmo; prefira a configuração do sistema quando disponível.",
  "settings.deck": "Layout Deck (dock inferior para polegares · Dispositivo Vivo legível)",
  "settings.cloud":
    "Lei: sem save na nuvem — progresso é local primeiro. Ainda sem save na nuvem — progresso do Dispositivo Vivo é local neste aparelho. Exporte um backup antes de trocar de máquina. FAQ de Suporte · progresso.",
  "comment.newDefault": "Novo comentário no Dispositivo Vivo",
  "comment.byAuthor": "Comentário de {name} no Dispositivo Vivo",
  "settings.backupOk":
    "Lei: backup baixado — progresso seguro localmente. Backup local baixado · progresso do Dispositivo Vivo seguro.",
  "settings.exportBackup":
    "Lei: exporte backup antes de trocar de máquina. Exportar backup local · progresso do Dispositivo Vivo.",
  "settings.backupFail":
    "Lei: backup falhou — progresso ainda local. Backup falhou · progresso do Dispositivo Vivo ainda local.",
  "settings.unmuteSounds": "Reativar sons · sinos do Dispositivo Vivo",
  "settings.muteSounds": "Silenciar sons",
  "settings.downloadBackup":
    "Lei: baixe backup antes de trocar de máquina. Baixar backup local… · progresso do Dispositivo Vivo.",
  "share.badge": "compartilhar · Dispositivo Vivo",
  "share.panelAria":
    "Lei: compartilhar/exportar é prova do Dispositivo Vivo fora do aparelho. Compartilhar e exportar · prova do Dispositivo Vivo.",
  "share.cardLine":
    "Lei: cartão de compartilhar é prova de lab do Dispositivo Vivo. {project} · {circuit} — {parts} partes, {wires} fios · lab do Dispositivo Vivo · Signal Foundry.",
  "share.quick":
    "Lei: compartilhar rápido é prova de lab do Dispositivo Vivo. Compartilhar rápido · lab do Dispositivo Vivo.",
  "share.copyCard":
    "Lei: cartão de lab é prova local, não post na nuvem. Copiar cartão do lab · prova do Dispositivo Vivo.",
  "share.copyRemix":
    "Lei: JSON de remix é snapshot local, sem nuvem. Copiar JSON de remix · snapshot local do Dispositivo Vivo (sem nuvem).",
  "share.copied": "Copiado · Dispositivo Vivo",
  "share.export":
    "Lei: exportar é prova de netlist fora do aparelho. Exportar · netlist do Dispositivo Vivo.",
  "share.png":
    "Lei: PNG leva a prova das lâmpadas para fora do aparelho. Baixar snapshot PNG · lâmpadas do Dispositivo Vivo viajam com a prova.",
  "share.svg":
    "Lei: SVG é exportação do contorno do tecido. Baixar SVG (vetor) · contorno do tecido do Dispositivo Vivo.",
  "share.git":
    "Lei: pasta Git é arquivos determinísticos do projeto. Exportar pasta Git · arquivos determinísticos do Dispositivo Vivo (circuit-project.json + circuits/).",
  "share.vhdl":
    "Lei: exportação é estrutural, não substituto de sim completa. Exportar VHDL · netlist estrutural do Dispositivo Vivo (não substitui sim completa).",
  "share.verilog":
    "Lei: exportação é estrutural, não substituto de sim completa. Exportar Verilog · netlist estrutural do Dispositivo Vivo (não substitui sim completa).",
  "share.circStandard": "Exportar para Logisim (.circ)",
  "status.logisimStandardExported":
    "Exportado {name} para Logisim. Layout e nomes dos pinos foram normalizados.",
  "share.circ":
    "Exportar um arquivo .circ para reabrir aqui com layout nativo e caminhos dos fios.",
  "share.logisim":
    "Lei: importação Logisim cai no tecido para Teste. Importação Logisim · tecido do Dispositivo Vivo.",
  "share.logisimHelp":
    "Lei: cada objeto é classificado — nada some em silêncio. Varredura segura .circ — cada objeto é classificado (exato / equivalente / aproximado / opaco / sem suporte) no Dispositivo Vivo. FAQ de Suporte · Logisim.",
  "share.logisimSupport": "FAQ de Suporte · importação Logisim no Dispositivo Vivo",
  "share.scanning": "Analisando Dispositivo Vivo…",
  "share.importCirc":
    "Lei: classifique no tecido, depois Teste. Importar relatório .circ… · classificar no tecido do Dispositivo Vivo.",
  "share.importReport":
    "Lei: relatório de importação é honestidade de classificação. Relatório de importação · classificação do Dispositivo Vivo.",
  "share.errors":
    "Lei: erros de importação são classificados, não silenciosos. ERROS · importação do Dispositivo Vivo.",
  "share.system": "Compartilhar do sistema · Dispositivo Vivo…",
  "pause.kicker": "Pausado · Dispositivo Vivo · Esc/Start",
  "pause.title": "Pausado",
  "pause.body": "Continue quando estiver pronto.",
  "pause.deck": " Deck: Start alterna a pausa · o loop do Dispositivo Vivo é o mesmo.",
  "pause.resume": "Continuar · Dispositivo Vivo",
  "pause.supportFaq": "Ajuda",
  "pause.settings": "Ajustes · Dispositivo Vivo",
  "pause.aria": "Editor pausado",
  "banner.offlineAria": "Offline · só local no Dispositivo Vivo",
  "banner.viewerAria":
    "Lei: modo visualizador é somente leitura no Dispositivo Vivo. Modo visualizador · Dispositivo Vivo somente leitura.",
  "banner.viewer": "Só leitura — mude o papel para editar o tecido do Dispositivo Vivo",
  "banner.viewerStatus": "Só leitura — edição do Dispositivo Vivo desligada",
  "banner.viewerNoAccept": "Só leitura — não dá para aceitar propostas no Dispositivo Vivo",
  "workspace.statusAria": "Status da área de trabalho",
  "workspace.loading": "Carregando circuito",
  "workspace.saved": "Salvo localmente",
  "workspace.saving": "Salvando localmente",
  "workspace.persistenceError": "Não foi possível salvar este circuito",
  "workspace.retry": "Tentar novamente",
  "workspace.retrying": "Tentando salvar",
  "workspace.offline": "Offline",
  "workspace.backup": "Exportar backup",
  "workspace.readOnly": "Somente leitura",
  "workspace.largeDocument": "Este circuito pode ficar mais lento",
  "workspace.enablePerformance": "Manter a edição fluida",
  "collab.title": "Colaboração",
  "collab.state.local": "Somente local",
  "collab.state.connecting": "Conectando",
  "collab.state.connected": "Conectado",
  "collab.state.reconnecting": "Reconectando",
  "collab.state.error": "Erro de conexão",
  "collab.server": "Servidor",
  "collab.displayName": "Nome de exibição",
  "collab.guestHint":
    "Uma identidade temporária de convidado é criada por servidores que permitem convidados.",
  "collab.signedInAs": "Conectado como {name}",
  "collab.create": "Criar sala",
  "collab.reconnect": "Reconectar",
  "collab.inviteToken": "Token de convite",
  "collab.join": "Entrar na sala",
  "collab.error": "Pedido de colaboração rejeitado. A edição local continua disponível.",
  "collab.room": "Sala",
  "collab.role": "Papel",
  "collab.role.owner": "Proprietário",
  "collab.role.editor": "Editor",
  "collab.role.viewer": "Visualizador",
  "collab.presence": "Pessoas aqui",
  "collab.inviteEditor": "Convidar editor",
  "collab.inviteViewer": "Convidar visualizador",
  "collab.copyInvite": "Copiar convite",
  "collab.revokeInvite": "Revogar",
  "collab.workOffline": "Trabalhar offline",
  "collab.leave": "Sair da sala",
  "collab.identityType": "Identidade",
  "collab.guest": "Convidado",
  "collab.organization": "Organização",
  "collab.guestLimits":
    "O acesso de convidado expira e pode não ser recuperável em outro dispositivo.",
  "collab.presenceCount": "{count} pessoas aqui",
  "collab.recoverGuest": "Recuperar acesso de convidado",
  "collab.recoveryKey": "Chave de recuperação",
  "collab.recover": "Recuperar sala",
  "collab.exportRecovery": "Exportar recuperação",
  "collab.forgetGuest": "Sair e esquecer",
  "collab.confirmForget": "Confirmar saída",
  "fail.predictFirst":
    "Lei: Prever antes de Testar quando travado. Preveja primeiro — depois olhe o Dispositivo Vivo.",
  "fail.overBudget":
    "Lei: orçamento é física real. Acima do orçamento — remova portas sobrando antes do selo Make Chip · o Dispositivo Vivo ainda aplica o limite.",
  "fail.bridgeCollapses":
    "Lei: um vetor que falha basta. A ponte cai · confira as lâmpadas do Dispositivo Vivo no vetor que falha, depois Por quê?.",
  "fail.structureFailed":
    "Lei: falha de estrutura é verdade das lâmpadas, não bronca. Estrutura falhou · o Dispositivo Vivo mostra o erro.",
  "fail.rebuild":
    "Lei: volte da lâmpada errada. Veja as lâmpadas do Dispositivo Vivo, abra Por quê? na rede ruim, reconstrua o cone que falha, re-teste a estrutura.",
  "fail.vectorBad": "{out} errado · Dispositivo Vivo",
  "fail.vectorIn": "em {bits} · Dispositivo Vivo",
  "fail.row": "Linha {n} · Dispositivo Vivo",
  "home.timedExam":
    "Lei: abrir exame cronometrado — placa offline de propósito. Abrir exame Gate 1 cronometrado · Dispositivo Vivo offline no livro fechado.",
  "home.delayedQuiz":
    "Lei: quiz de recuperação atrasada é offline de propósito. Abrir quiz de recuperação atrasada · Dispositivo Vivo offline de propósito.",
  "home.steamStore": "Abrir loja Steam · builds do Dispositivo Vivo ainda locais",
  "home.steamBrand": "Steam",
  "home.certifyFirst":
    "Lei: certifique primeiro no eixo do Dispositivo Vivo. Certificar primeiro → · eixo do Dispositivo Vivo.",
  "home.recent": "Projetos recentes",
  "home.enterPath":
    "Lei: entrar no caminho aprofunda labs da fábrica — lâmpadas ainda decidem. Entrar no caminho → · fábrica do Dispositivo Vivo.",
  "dock.tools": "Ferramentas",
  "dock.assets": "Ativos",
  "dock.move": "Mover",
  "dock.place": "Colocar",
  "dock.wire": "Fio",
  "dock.hand": "Mão",
  "dock.comment": "Comentário · Dispositivo Vivo",
  "dock.commentOff": "Modo comentário off · Dispositivo Vivo",
  "dock.delete": "Apagar",
  "dock.run": "Rodar",
  "dock.runAria":
    "Lei: R roda a sim e acende lâmpadas. Rodar sim — acender lâmpadas do Dispositivo Vivo (R).",
  "dock.wireAria": "Lei: ligue pinos nas redes do tecido (W). Ligar pinos no Dispositivo Vivo (W).",
  "dock.placeAria":
    "Lei: coloque peças para construção no tecido (P). Colocar peças no Dispositivo Vivo (P).",
  "sel.actions": "Ações da seleção · Dispositivo Vivo",
  "sel.duplicate": "Duplicar · Dispositivo Vivo",
  "sel.duplicated": "Duplicado · Dispositivo Vivo",
  "sel.flipBit": "Inverter bit · Dispositivo Vivo",
  "sel.group": "Agrupar · Dispositivo Vivo",
  "sel.ungroup": "Desagrupar · Dispositivo Vivo",
  "sel.bringFront": "Trazer para frente · Dispositivo Vivo",
  "sel.sendBack": "Enviar para trás · Dispositivo Vivo",
  "sel.lock": "Travar · Dispositivo Vivo",
  "layers.title": "Andares de camada · Dispositivo Vivo",
  "layers.help":
    "Andares são camadas espaciais reais no Dispositivo Vivo (cada uma com elevação Z). O 2D mostra o andar ativo — oculte um andar para limpar labs multi-folha sem apagar trabalho.",
  "layers.ghost": "Fantasma outros andares · Dispositivo Vivo",
  "layers.solo": "Só andar ativo · Dispositivo Vivo",
  "history.title": "Histórico do circuito · Dispositivo Vivo",
  "history.help":
    "Checkpoints nomeados estilo Figma para este circuito no Dispositivo Vivo. Restaurar substitui a placa — exporte backup antes de experimentar.",
  "chrome.home": "Início · hub do Dispositivo Vivo",
  "chrome.undo": "Desfazer · Dispositivo Vivo",
  "chrome.redo": "Refazer · Dispositivo Vivo",
  "chrome.pause": "Pausar · Dispositivo Vivo",
  "chrome.pauseStudio": "Pausar estúdio · Dispositivo Vivo congela",
  "chrome.rotate": "Girar · Dispositivo Vivo",
  "chrome.rotate90": "Girar 90° · Dispositivo Vivo",
  "chrome.alignLeft": "Alinhar à esquerda · Dispositivo Vivo",
  "chrome.snapGrid": "Encaixar na grade · layout do Dispositivo Vivo",
  "chrome.timedPath":
    "Lei: caminho temporizado usa atraso real de porta no tecido. Caminho temporizado · atraso real de porta no Dispositivo Vivo.",
  "chrome.showValues":
    "Lei: mostrar valores sonda redes no tecido. Mostrar valores nas redes do Dispositivo Vivo.",
  "chrome.debugger": "Depurador · sondar nets do Dispositivo Vivo",
  "chrome.moreTools": "Mais ferramentas · Dispositivo Vivo",
  "chrome.zoomOut": "Afastar · Dispositivo Vivo",
  "chrome.zoomIn": "Aproximar · Dispositivo Vivo",
  "chrome.resetZoom": "Zoom 100% · Dispositivo Vivo",
  "chrome.collapseInspector": "Recolher inspetor · placa do Dispositivo Vivo em largura total",
  "chrome.newCircuit": "Novo circuito · Dispositivo Vivo",
  "chrome.switchCircuit": "Trocar circuito · Dispositivo Vivo",
  "chrome.budget": "Orçamento do circuito",
  "chrome.stampModeBlurb":
    "Lei: carimbar copia a lei selada. Clique na placa para colocar cópias no tecido do Dispositivo Vivo. Esc cancela o armamento.",
  "chrome.blueprintStampArm":
    "Lei: coloque o símbolo selado, não redesenhe. Clique na placa do Dispositivo Vivo para colocar “{name}” no tecido · Esc cancela.",
  "chrome.codeLang": "Linguagem de código · Dispositivo Vivo",
  "board.title": "Placa · Dispositivo Vivo",
  "board.parts": "Peças · Dispositivo Vivo",
  "board.wires": "Fios · Dispositivo Vivo",
  "props.label": "Rótulo",
  "props.rotation": "Rotação",
  "props.type": "Tipo",
  "props.locked": "Travado",
  "design.liveSignals": "Sinais ao vivo · Dispositivo Vivo",
  "design.count": "Contagem · Dispositivo Vivo",
  "design.name": "Nome · Dispositivo Vivo",
  "design.namePlaceholder": "Nome da peça · Dispositivo Vivo",
  "insp.typeIdAria": "{name} (tipo {id})",
  "design.variant": "Variante · Dispositivo Vivo",
  "design.value": "Valor · Dispositivo Vivo",
  "design.child": "Chip filho · Dispositivo Vivo",
  "design.open": "Abrir entranhas do chip · Dispositivo Vivo",
  "code.lines": "{n} linhas",
  "code.titleFallback": "CÓDIGO",
  "code.empty": "// vazio",
  "debug.title": "Depurador de sinais",
  "debug.simulationDetails": "Detalhes da simulação",
  "debug.explanationUnavailable":
    "O rastreamento de sinais ainda não está disponível para este circuito. Os valores e as formas de onda continuam disponíveis.",
  "debug.whyBadge": "Por quê?",
  "debug.close": "Fechar",
  "debug.deltaCycles": "Etapas de propagação",
  "debug.drivenHigh": "Sinais em 1",
  "debug.drivenLow": "Sinais em 0",
  "debug.unknownFloat": "Desconhecido (X) ou sem fonte ativa (Z)",
  "debug.oscillation":
    "O circuito ainda não estabilizou. Confira os laços de realimentação e os clocks.",
  "debug.watchlist": "Sinais observados",
  "debug.watchEmpty":
    "Marque um sinal com a estrela para observá-lo. Selecione um sinal para explicar seu valor.",
  "debug.allSignals": "Todos os sinais",
  "debug.waveform": "Forma de onda",
  "debug.signal": "Sinal",
  "debug.exportVcd": "Exportar VCD",
  "debug.clearWave": "Limpar",
  "debug.waveEmpty": "Execute ou avance o circuito para registrar o histórico dos sinais.",
  "debug.addBreakpoint": "Pausar quando este sinal mudar",
  "debug.removeBreakpoint": "Remover breakpoint do sinal",
  "debug.explainValue": "Explicar este valor",
  "debug.watch": "Observar",
  "debug.unwatch": "Parar de observar",
  "debug.whyValue": "Por que este valor",
  "debug.drive": "acionamento",
  "debug.gate": "porta",
  "debug.gates": "portas",
  "debug.erc": "Verificação de regras elétricas",
  "debug.ercCount": "{n} diagnósticos",
  "debug.ercLocate": "Localizar objeto do diagnóstico",
  "debug.ercWaived": "Dispensado: {reason} · {author}",
  "chrome.alignRight": "Alinhar à direita · Dispositivo Vivo",
  "chrome.alignTop": "Alinhar ao topo · Dispositivo Vivo",
  "chrome.alignBottom": "Alinhar embaixo · layout do Dispositivo Vivo",
  "chrome.distH": "Distribuir H · Dispositivo Vivo",
  "chrome.distV": "Distribuir V · Dispositivo Vivo",
  "chrome.rotateNeg90": "Girar -90° · Dispositivo Vivo",
  "chrome.bringFront": "Trazer para frente · Dispositivo Vivo",
  "chrome.collapseInsp": "Recolher inspetor · placa do Dispositivo Vivo em largura total",
  "props.componentLabel": "Rótulo do componente",
  "props.variant": "Variante",
  "props.componentCode": "Código do componente",
  "props.vhdlExport": "Exportação VHDL",
  "props.logisimImport": "Importação Logisim",
  "props.aiProposal": "Proposta de IA",
  "props.representation": "Modo de representação",
  "props.glossaryExample": "Exemplo do glossário",
  "props.inputWave": "Amostra de forma de onda de entrada · estímulo do Dispositivo Vivo",
  "status.copied": "Copiado · área de transferência do Dispositivo Vivo",
  "status.deleted": "Apagado · placa do Dispositivo Vivo atualizada",
  "status.cut": "Recortar para a área · seleção do Dispositivo Vivo",
  "status.clipboardEmpty": "Área de transferência vazia · o Dispositivo Vivo não tem o que colar",
  "status.clipboardUnavailable":
    "Lei: falha de clipboard mantém a cópia local. Clipboard indisponível · cópia do Dispositivo Vivo fica local.",
  "status.deselectedAll": "Desmarcou tudo · seleção do Dispositivo Vivo vazia",
  "status.fitToView": "Ajustar à vista · quadro do Dispositivo Vivo",
  "status.centered": "Centralizado · viewport do Dispositivo Vivo",
  "status.broughtFront": "Trazido para frente · pilha do Dispositivo Vivo",
  "status.sentBack": "Enviado para trás · pilha do Dispositivo Vivo",
  "status.clockRunning":
    "Lei: bordas batem enquanto o relógio roda. Relógio rodando · bordas do Dispositivo Vivo batem.",
  "status.clockStopped":
    "Lei: relógio parado segura as bordas. Relógio parado · bordas do Dispositivo Vivo seguram.",
  "status.breakpoint":
    "Lei: breakpoint pausa o trem de bordas. Breakpoint atingido — clock pausado · o Dispositivo Vivo segura.",
  "status.vcdExported": "Forma de onda exportada como VCD.",
  "status.commentAdded": "Comentário adicionado · nota do Dispositivo Vivo",
  "status.componentCodeCopied":
    "Lei: copiar código não substitui lâmpadas. Código do componente copiado · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.componentCodeSource":
    "Lei: fonte do componente mapeia portas do Dispositivo Vivo. Fonte {name} {lang} · portas do Dispositivo Vivo.",
  "status.blifCopied":
    "Lei: cópia BLIF é prova de interchange de netlist. BLIF copiado · netlist do Dispositivo Vivo.",
  "status.backupRestored":
    "Lei: restaurar devolve o progresso local. Backup restaurado — recarregue recomendado · o progresso do Dispositivo Vivo volta. FAQ de Suporte → progresso se selos sumirem.",
  "status.editProperties": "Editar propriedades · peça do Dispositivo Vivo",
  "status.achievements":
    "Lei: conquistas espelham maestria no caminho. Conquistas · caminho do Dispositivo Vivo.",
  "status.buttonDown": "Botão pressionado · entrada do Dispositivo Vivo",
  "status.buttonUp": "Botão solto · entrada do Dispositivo Vivo",
  "status.couldNotFold":
    "Lei: Make Chip precisa de um recorte conectado que funciona. Não deu para Make Chip desta seleção · escolha um recorte conectado do Dispositivo Vivo.",
  "status.selectPartsFold":
    "Lei: selecione um recorte que funciona antes do Make Chip. Selecione peças para Make Chip no Dispositivo Vivo.",
  "status.createCircuitFirst":
    "Lei: hierarquia precisa de um circuito filho. Crie outro circuito primeiro, depois coloque um Subcircuito · a hierarquia do Dispositivo Vivo precisa de um filho.",
  "chrome.flipH": "Espelhar horizontalmente (Shift+H)",
  "chrome.flipV": "Espelhar verticalmente (Shift+V)",
  "chrome.activeFloor":
    "Lei: andar ativo é camada de hierarquia, não Z 3D. Andar ativo (camada espacial — Z reservado para 3D) · hierarquia do Dispositivo Vivo.",
  "path.choose":
    "Lei: caminho é profundidade, não parede permanente. Escolha seu caminho de arquitetura · o Dispositivo Vivo fica.",
  "mission.truthTable":
    "Lei: tabela-verdade é o contrato de checagem do Dispositivo Vivo. Tabela-verdade · checagem do Dispositivo Vivo.",
  "mission.readiness":
    "Lei: prontidão é honestidade de eixo, não bloqueio duro. Prontidão · eixo do Dispositivo Vivo.",
  "mission.readinessSupport":
    "Lei: prontidão é honestidade de eixo no Dispositivo Vivo. FAQ de Suporte · prontidão no Dispositivo Vivo.",
  "cmos.push":
    "Lei: empurrar abre profundidade CMOS sob o bloco. Empurre para CMOS · profundidade do Dispositivo Vivo.",
  "cmos.minispec":
    "Lei: minispec é um subconjunto limitado nas lâmpadas. Subconjunto minispec · Dispositivo Vivo.",
  "cmos.stimulus":
    "Lei: acione A, depois observe Y e o caminho FET. Estímulo · acione a entrada A do Dispositivo Vivo.",
  "cmos.pmos":
    "Lei: pMOS é o caminho de pull-up para VDD. pMOS pull-up · caminho VDD do Dispositivo Vivo.",
  "mission.distinctMastery": "Maestria distinta · Dispositivo Vivo",
  "mission.distinctMasteryLine": "{done}/{total} mecânicas únicas concluídas · não eletivas reskin",
  "mission.distinctMasteryNext": "Próxima distinta · {id}",
  "cmos.nmos":
    "Lei: nMOS é o caminho de pull-down para GND. nMOS pull-down · caminho GND do Dispositivo Vivo.",
  "path.certComplete":
    "Lei: cert completo libera caminhos mais profundos — motor de honestidade igual. Certificação completa · o Dispositivo Vivo liberou caminhos mais profundos.",
  "path.difficulty":
    "Lei: rígido trava Prever primeiro. Dificuldade do caminho · Dispositivo Vivo · rígido trava Prever primeiro.",
  "path.path": "Lei: caminho é profundidade do eixo no tecido. Caminho · eixo do Dispositivo Vivo.",
  "rail.error":
    "Lei: erro do trilho — FAQ de Suporte; tecido ainda editável. Erro do trilho de Missão · FAQ de Suporte · Dispositivo Vivo ainda editável.",
  "canvas.tipPlace":
    "Lei: coloque, depois ligue para acender. Colocar: clique na placa para soltar a peça — o Dispositivo Vivo acende quando ligado.",
  "canvas.placeHint": "Clique na placa para colocar {name}",
  "canvas.tipWire":
    "Lei: pino→pino acende lâmpadas. Fio: clique pino → pino (portas de chip também). Esc cancela a banda elástica. O Dispositivo Vivo precisa de redes dirigidas.",
  "chrome.wireModeBlurb":
    "Lei: pino de saída depois pino de entrada; caminhos acendem lâmpadas. Clique no pino de saída, depois no de entrada. Portas de chip contam. Caminhos acendem lâmpadas do Dispositivo Vivo — Esc cancela.",
  "chrome.wireModeSupport": "FAQ de Suporte · pino a pino no Dispositivo Vivo",
  "chrome.placeModeGoal":
    "Lei: modo colocar solta peças no tecido. Modo colocar · solte peças no Dispositivo Vivo.",
  "chrome.placeModeBlurb":
    "Lei: W arma fio depois de colocar. Clique na placa para colocar. Arme W para ligar pinos — lâmpadas do Dispositivo Vivo precisam de caminho. Esc cancela a colocação.",
  "chrome.placeModeSupport": "FAQ de Suporte · colocar peças no Dispositivo Vivo",
  "chrome.wireModeGoal":
    "Lei: modo fio liga pinos em redes. Modo fio · ligue pinos no Dispositivo Vivo.",
  "canvas.tipSelect":
    "Lei: arrastar move; clique duplo abre entranhas. Seleção: arraste para mover · clique duplo abre props ou entranhas do chip · o Dispositivo Vivo fica aceso.",
  "canvas.tipPalette":
    "Escolha uma peça e clique na placa. Prefira E/S rotulada primeiro — placas MIT começam com portas, depois gates. Lâmpadas alimentam o Dispositivo Vivo.",
  "canvas.tipEmpty":
    "Lei: E/S → portas → fios → Preveja. Placa raiz vazia — coloque E/S da paleta, depois portas, depois fio pino a pino. Preveja antes de Testar. O Dispositivo Vivo fica apagado até existir um caminho.",
  "canvas.emptySupport": "FAQ de Suporte · placa vazia no Dispositivo Vivo",
  "canvas.tipEmptyInside":
    "Lei: dentro do chip, pinos de porta são a E/S. Dentro de um chip — placa caixa-preta vazia. Coloque pinos e portas lógicas aqui, não E/S da raiz. Subir volta ao tecido pai do Dispositivo Vivo.",
  "canvas.paletteP0": "Portas e I/O P0 · starters do Dispositivo Vivo",
  "canvas.probesTitle": "Sondas · nets do Dispositivo Vivo",
  "canvas.versionsTitle": "Versões · histórico do Dispositivo Vivo",
  "canvas.paletteTitle": "Paleta · peças do Dispositivo Vivo",
  "canvas.peers": "{n} peer(s) no Dispositivo Vivo",
  "coach.dockTitle":
    "Lei: a mesa do coach espelha lâmpadas, não aulas. Coach do lab · mesa do Dispositivo Vivo.",
  "coach.tab.seq": "Seq",
  "coach.tab.pipe": "Pipe",
  "coach.tab.fsm": "FSM",
  "coach.tab.cache": "Cache",
  "coach.tab.bits": "Bits",
  "coach.tab.kmap": "Mapa-K",
  "coach.tab.cmos": "CMOS",
  "coach.tab.rv": "RV",
  "coach.tab.hs": "HS",
  "coach.tab.gray": "Gray",
  "coach.tab.meta": "Meta",
  "coach.tab.maj": "Maj",
  "coach.tab.delay": "Atraso",
  "coach.tab.volt": "Volt",
  "coach.tab.cla": "CLA",
  "coach.tab.mutex": "1-hot",
  "coach.tab.pri": "Pri",
  "coach.tab.sr": "SR/JK",
  "coach.tab.rom": "ROM",
  "coach.tab.ring": "Anel",
  "coach.tab.fp": "FP",
  "coach.tab.cpi": "CPI",
  "coach.tab.isa": "ISA",
  "coach.tab.mux": "Mux",
  "coach.tab.add": "Soma",
  "coach.tab.rf": "RF",
  "coach.tab.alu": "ALU",
  "coach.tab.mem": "Mem",
  "coach.tab.shl": "Shl",
  "coach.tab.npc": "NPC",
  "coach.tab.hdl": "HDL",
  "coach.tab.rip": "Rip",
  "coach.tab.edge": "Borda",
  "coach.tab.cnt": "Cnt",
  "coach.tab.dp": "DP",
  "coach.tab.su": "S/H",
  "coach.tab.syn": "Syn",
  "coach.tab.nand": "NAND",
  "coach.domain.bool": "Lógica",
  "coach.domain.seq": "Sequencial",
  "coach.domain.arith": "Arit",
  "coach.domain.mem": "Memória",
  "coach.domain.hdl": "HDL",
  "coach.domain.abs": "Abstração",
  "coach.toggleA": "Alternar A no Dispositivo Vivo",
  "coach.toggleB": "Alternar B no Dispositivo Vivo",
  "coach.toggleS": "Alternar S no Dispositivo Vivo",
  "coach.toggleD": "Alternar D no Dispositivo Vivo",
  "coach.toggleDin": "Alternar Din no Dispositivo Vivo",
  "coach.toggleWe": "Alternar WE no Dispositivo Vivo",
  "coach.toggleValid": "Alternar VALID no Dispositivo Vivo",
  "coach.toggleReady": "Alternar READY no Dispositivo Vivo",
  "coach.toggleA0": "Alternar A0 no Dispositivo Vivo",
  "coach.toggleB0": "Alternar B0 no Dispositivo Vivo",
  "coach.toggleAsync": "Alternar async no Dispositivo Vivo",
  "coach.sweepVin": "Varrer Vin · Dispositivo Vivo",
  "coach.posedgePlus1":
    "Lei: borda de subida avança a contagem em um. Borda de subida +1 · Dispositivo Vivo.",
  "coach.pcPlus4": "PC+=4",
  "coach.tgtPlus": "TGT+=0x10 · Dispositivo Vivo",
  "coach.paintAB": "Pintar A+B · Dispositivo Vivo",
  "coach.twoFlopSync":
    "Lei: sincronizador de dois flops. O primeiro FF pode metastabilizar no async; o segundo amostra um nível assentado (MTBF). O Dispositivo Vivo mostra a pista assentada.",
  "coach.illegal11": "11 ilegal · Dispositivo Vivo",
  "coach.s0xor": "S=0 XOR",
  "coach.s1or": "S=1 OR",
  "coach.abEq1": "A=B=1",
  "coach.nand.dmOk": "DM ok",
  "coach.nand.mismatch": "divergente",
  "coach.jkEq1": "J=K=1",
  "coach.abCellsGray":
    "Lei: ordem vizinha Gray. Células AB: 00 01 11 10 · a mesa de mapa-K do Dispositivo Vivo fica apagada até Enviar.",
  "coach.more": "Mais · Dispositivo Vivo",
  "coach.moreCount": "Mais · {n} · Dispositivo Vivo",
  "coach.less": "Menos · Dispositivo Vivo",
  "coach.dockHint":
    "Lei: faces espelham lâmpadas, não aulas. Faces ao vivo · Dispositivo Vivo · não uma aula.",
  "coach.proveS0": "Lei: prove S=0 nas lâmpadas, não em prosa. Prove S=0 · Dispositivo Vivo.",
  "coach.posedgeClk":
    "Lei: borda de subida do CLK é a borda de captura. Borda de subida do CLK · Dispositivo Vivo.",
  "coach.fixLabel": "Correção · Dispositivo Vivo",
  "coach.nextPhase": "Próxima fase · Dispositivo Vivo",
  "coach.nextCase": "Próx. caso · Dispositivo Vivo",
  "coach.nextBeat": "Próx. passo · Dispositivo Vivo",
  "coach.nextOp": "Próx. OP · Dispositivo Vivo",
  "coach.nextSel": "Próx. SEL · Dispositivo Vivo",
  "coach.nextInst": "Próx. inst · Dispositivo Vivo",
  "coach.nextScenario": "Próximo cenário · Dispositivo Vivo",
  "coach.clear": "Limpar · Dispositivo Vivo",
  "coach.step": "Passo · Dispositivo Vivo",
  "coach.eval": "Avaliar · Dispositivo Vivo",
  "coach.holdFail":
    "Lei: falha de hold significa dado mexeu cedo demais após a borda. Falha de hold · Dispositivo Vivo.",
  "coach.setupFail":
    "Lei: falha de setup significa dado tarde demais na borda. Falha de setup · Dispositivo Vivo.",
  "coach.runCore": "Lei: Rodar core · Dispositivo Vivo",
  "coach.force11": "Forçar 11 · Dispositivo Vivo",
  "coach.flipA": "Inverter A · Dispositivo Vivo",
  "coach.accessNext": "Próximo acesso · Dispositivo Vivo",
  "coach.legalWalk": "Caminhada legal · Dispositivo Vivo",
  "coach.bothReq": "Ambos pedem · Dispositivo Vivo",
  "coach.armWrap": "Armar wrap · Dispositivo Vivo",
  "coach.loadXor": "Carregar XOR · Dispositivo Vivo",
  "coach.posedgeCapture":
    "Lei: borda de subida captura D em Q. Captura na borda de subida · Dispositivo Vivo.",
  "coach.proveHold":
    "Lei: hold prova que o dado fica estável após a borda. Prove hold · Dispositivo Vivo.",
  "coach.forceSample": "Forçar amostra · Dispositivo Vivo",
  "coach.forceTaken": "Forçar tomado · Dispositivo Vivo",
  "coach.forceMulti": "Forçar multi · Dispositivo Vivo",
  "coach.stepVin":
    "Lei: passo Vin e olhe a resposta do trilho. Passo Vin · olhe o Dispositivo Vivo.",
  "coach.cycleFunct": "Ciclar funct · Dispositivo Vivo",
  "coach.family": "Família",
  "coach.mode": "Modo · Dispositivo Vivo",
  "coach.beat": "Passo",
  "coach.mealy": "Mealy",
  "coach.set": "Set",
  "coach.clock": "Clock · Dispositivo Vivo",
  "coach.hold00": "Segurar 00 · Dispositivo Vivo",
  "coach.all": "Todos",
  "coach.cache": "Cache · Dispositivo Vivo",
  "coach.dFfEdge":
    "Lei: Q⁺ = D na borda de subida. FF tipo D · amostra na borda · o Q do Dispositivo Vivo atualiza na subida.",
  "coach.posedge": "Borda ↑ · Dispositivo Vivo",
  "coach.modelAnswer": "Resposta modelo · Dispositivo Vivo",
  "coach.revealModel": "Mostrar modelo · Dispositivo Vivo",
  "coach.hideModel": "Ocultar modelo · Dispositivo Vivo",
  "coach.nextPrompt": "Próximo prompt · Dispositivo Vivo",
  "coach.modelShown":
    "Lei: resposta modelo ainda enfrenta demanda. Resposta modelo mostrada · o Dispositivo Vivo vai estressá-la sob demanda.",
  "coach.hideModelStatus": "Ocultar modelo · Dispositivo Vivo",
  "share.tipBlurb":
    "Lei: PNG/SVG/Git saem deste aparelho com o snapshot. Exportação PNG/SVG/Git sai deste aparelho. Lâmpadas do Dispositivo Vivo viajam com o snapshot. Nada sobe em silêncio.",
  "share.supportFaq": "FAQ de Suporte · compartilhar / importar no Dispositivo Vivo",
  "settings.backupTipBlurb":
    "Lei: backup é a troca de máquina. Backup JSON guarda missões, campanha, conquistas, tempo de jogo, preferências. Ainda não há save na nuvem — restaure num perfil novo. O progresso do Dispositivo Vivo anda no arquivo. FAQ de Suporte → progresso.",
  "settings.backupTipSupport":
    "Lei: backup/restauração é progresso local-primeiro do Dispositivo Vivo. FAQ de Suporte · backup/restauração no Dispositivo Vivo.",
  "canvas.wireEndpoint":
    "Lei: feche o caminho para acender. Fio: clique no extremo (Esc cancela) — o caminho acende o Dispositivo Vivo.",
  "canvas.wireAdded": "Fio adicionado — confira as lâmpadas do Dispositivo Vivo",
  "canvas.selectionCleared": "Seleção limpa · multi-seleção do Dispositivo Vivo vazia",
  "canvas.selectTool": "Ferramenta selecionar · Dispositivo Vivo",
  "coach.seqTitle":
    "Lei: Sequencial — o estado muda nas bordas de clock; setup/hold são contratos de timing. O estado do Dispositivo Vivo segura entre bordas.",
  "coach.seqBody":
    "Lei: bordas mudam estado — níveis entre bordas seguram. Ordem do coach sequencial: contagem → Gray → anel no Dispositivo Vivo.",
  "coach.boolTitle":
    "Lei: Booleano é a álgebra de 0/1 — mux seleciona, mapa-K comprime mintermos, shift direciona bits. Prove cada lei no Dispositivo Vivo.",
  "coach.boolBody":
    "Lei: controle uma função (mux/ALU), comprima com mapa-K/PLA, depois direcione bits com shift — o Dispositivo Vivo deve bater com a lei selada no Teste.",
  "coach.widthTitle":
    "Lei: mesmas leis de controle, largura parametrizada. Largura: contagem de fatias — carimbe Make Chip, não redesenhe · pistas do Dispositivo Vivo compartilham OP/WE.",
  "coach.widthBody":
    "Lei: leis OP/WE valem em 4 bits e depois 8. Coach de largura: parametrize, carimbe fatias Make Chip, não redesenhe — o Dispositivo Vivo deve bater em cada pista.",
  "rep.honestyTitle":
    "Modo honestidade HDL no Dispositivo Vivo — não inventamos round-trips arbitrários",
  "rep.kicker": "Representação",
  "layers.onFloor": "Neste andar · Dispositivo Vivo",
  "layers.emptyFloor": "Andar vazio — coloque peças no Dispositivo Vivo com este andar ativo",
  "layers.addFloor": "+ Andar · Dispositivo Vivo",
  "layers.floorName": "Andar {n} · Dispositivo Vivo",
  "layers.logic": "Lógica · Dispositivo Vivo",
  "layers.control": "Controle · Dispositivo Vivo",
  "layers.power": "Potência · Dispositivo Vivo",
  "layers.viaTipBefore": "Dica no Dispositivo Vivo: coloque um",
  "layers.viaWord": "Via",
  "layers.viaTipMid": "para acoplar redes entre andares no Dispositivo Vivo. Teclas",
  "layers.viaTipKeys": "ciclam andares no Dispositivo Vivo.",
  "layers.viaTipSupport": "FAQ de Suporte · vias e andares no Dispositivo Vivo",
  "history.empty": "Ainda sem versões · Dispositivo Vivo",
  "settings.uiScale":
    "Escala de texto da UI (Big Picture / TV) · Dispositivo Vivo legível à distância do braço",
  "settings.uiScaleTip":
    "Lei: escala de UI é conforto de chrome — mesmas leis digitais no Dispositivo Vivo. 130–150% mantém o chrome do Dispositivo Vivo legível à distância do braço (Deck / sofá). Zoom da placa é separado.",
  "settings.uiScaleSupport":
    "Lei: escala Deck é conforto de chrome no Dispositivo Vivo. FAQ de Suporte · escala Deck no Dispositivo Vivo.",
  "ach.savedLocal":
    "Lei: conquistas salvam local-primeiro no Dispositivo Vivo — Steam mapeia depois. Salvo localmente · progresso do Dispositivo Vivo · mapeamento Steam depois.",
  "ach.toastSupport":
    "Lei: conquistas acompanham leis seladas no Dispositivo Vivo. FAQ de Suporte · conquistas no Dispositivo Vivo.",
  "core.asmAria": "Assembly RV32I · Dispositivo Vivo",
  "status.grouped": "Agrupado · seleção do Dispositivo Vivo",
  "status.lockedNotDeleted":
    "Lei: travas protegem trabalho selado. Peças travadas não apagadas · o Dispositivo Vivo mantém trabalho selado.",
  "status.keyboardHelp":
    "V Selecionar · H Mover tela · W Fio · R Girar · ⌘/Ctrl Enter Testar · ? Atalhos",
  "status.moveOverStacked": "Mova o cursor sobre partes empilhadas · seleção do Dispositivo Vivo",
  "status.oneUnderCursor": "1 parte sob o cursor · Dispositivo Vivo",
  "status.nUnderCursor": "{n} partes sob o cursor · Dispositivo Vivo",
  "status.certCompletePath":
    "Lei: cert completo libera profundidade de arquitetura — lâmpadas ainda decidem. Certificação completa — escolha seu caminho de arquitetura · a fábrica do Dispositivo Vivo continua.",
  "status.blueprintSharper":
    "Esqueleto precisa de raciocínio mais afiado — tente de novo · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada",
  "status.deskMissing":
    "Mesa sem esqueleto · abra a Mesa de esqueleto · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada",
  "status.kmapDeskMissing":
    "Lei: mesa K-map de ferramenta fechada precisa de Esqueleto. Mesa K-map sem esqueleto · abra Mesa de esqueleto · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada.",
  "status.bluespecFsm":
    "Lei: o diagrama de bolhas é a fonte da verdade; as lâmpadas ainda rodam. FSM Bluespec copiada · a fonte da verdade é o diagrama de bolhas · o Dispositivo Vivo ainda roda as portas.",
  "status.couldNotPlaceAnd":
    "Lei: o coach não inventa a porta. Não deu para colocar AND — pegue em Portas, depois retente o coach · o Dispositivo Vivo espera a porta.",
  "status.editCodeBody":
    "Lei: o corpo CODE é a equação selada. Edite o corpo Code em Propriedades — troque a equação stub · o Dispositivo Vivo fica caixa-preta honesta até o Teste.",
  "status.needLabels":
    "Lei: precisa de pinos rotulados no tecido. Precisa de {labels} no Dispositivo Vivo.",
  "status.nothingTo": "Nada para {action} · tecido do Dispositivo Vivo intacto",
  "status.noCircuit": "Ainda sem circuito no Dispositivo Vivo",
  "status.noStacked": "Sem peças empilhadas no Dispositivo Vivo",
  "status.noStyleClipboard": "Sem área de estilo · só cromo do Dispositivo Vivo",
  "status.openCanceled": "Abrir cancelado · tecido do Dispositivo Vivo intacto",
  "status.firstLightHint":
    "Lei: Primeira luz · inverta A em Y · o Dispositivo Vivo espelha o LED. Placa inicial inserida — preveja, alterne A, depois Teste estrutura.",
  "status.firstLightWired":
    "Lei: Primeira luz prova o loop antes dos painéis. Primeira luz ligada — testando no Dispositivo Vivo…",
  "status.minispecFail":
    "Lei: elaborar falhou — fica caixa-preta honesta. Subconjunto minispec não pôde elaborar essa função · o Dispositivo Vivo fica caixa-preta honesta.",
  "status.actionCenter": "centralizar · Dispositivo Vivo",
  "status.actionCopy": "copiar · Dispositivo Vivo",
  "status.actionCut": "recortar · Dispositivo Vivo",
  "status.actionDuplicate": "duplicar · Dispositivo Vivo",
  "status.actionFrame": "enquadrar · Dispositivo Vivo",
  "status.actionInvert": "inverter · Dispositivo Vivo",
  "status.placeFirst":
    "Lei: coloque a peça antes do fio. Coloque {what} primeiro · o Dispositivo Vivo precisa da peça.",
  "status.placeBetween":
    "Lei: coloque a peça ensinada no caminho. Coloque {what} entre {a} e {b} primeiro · depois ligue o caminho do Dispositivo Vivo.",
  "status.pickDifferentPort":
    "Lei: extremos devem ser portas distintas. Escolha outra porta · extremo do Dispositivo Vivo.",
  "status.placeComponentFirst":
    "Lei: placa vazia fica apagada. Coloque um componente primeiro · o Dispositivo Vivo fica apagado até existirem peças.",
  "status.placeCodeFirst":
    "Lei: CODE precisa de um bloco antes da lei selada. Coloque um bloco Code primeiro · o Dispositivo Vivo espera a lei selada.",
  "status.predictFirstLock":
    "Lei: Prever antes de Testar. Preveja primeiro — trave Y da primeira linha, depois Teste estrutura (o Dispositivo Vivo espelha as lâmpadas).",
  "status.openCmosFirst":
    "Lei: profundidade CMOS é a rede de chaves sob Y. Abra profundidade CMOS primeiro — clique duplo no NOT (pMOS/nMOS) · o Dispositivo Vivo ainda mostra Y como luz.",
  "status.offlineBackupHint":
    "Lei: progresso offline é local primeiro — exporte antes de trocar. Offline — exporte backup local antes de trocar de máquina · progresso do Dispositivo Vivo fica neste aparelho.",
  "status.openSupportFaq":
    "Lei: FAQ de Suporte é auto-resgate no Dispositivo Vivo sem facilitador. FAQ de Suporte aberto · auto-resgate no Dispositivo Vivo sem facilitador.",
  "status.openedCmos":
    "Lei: CMOS complementar — pMOS sobe, nMOS desce. Profundidade aberta (forja CMOS) — pMOS sobe, nMOS desce · o Y do Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.inverterOpenCmos":
    "Lei: Y aceso, depois nomeie a rede. Inversor ligado — abra a profundidade CMOS em seguida · o Y do Dispositivo Vivo está aceso.",
  "status.pngDownloaded":
    "Lei: export PNG é prova de lâmpada fora do aparelho. PNG baixado · lâmpadas do Dispositivo Vivo viajam com a prova.",
  "status.pngFailed":
    "Lei: falha de export PNG mantém a prova de lâmpada local. Export PNG falhou · snapshot do Dispositivo Vivo ficou local.",
  "status.pathLocked":
    "Lei: trava de caminho destrava cápsulas; a fábrica continua. Caminho travado — próximas cápsulas destravadas · a fábrica do Dispositivo Vivo continua.",
  "status.progressResetFirst":
    "Lei: reset de progresso volta à Primeira luz no eixo. Progresso resetado — de volta à Primeira luz · o eixo do Dispositivo Vivo reinicia.",
  "status.progressResetHome":
    "Lei: reset de progresso reinicia o eixo — recarregue ou Iniciar certificação no Início. Progresso resetado — recarregue ou Iniciar certificação no Início · o eixo do Dispositivo Vivo reinicia.",
  "status.testing":
    "Lei: testar é olhar as lâmpadas. {what} — testando… olhe as lâmpadas do Dispositivo Vivo.",
  "status.selectPartFirst": "Selecione uma parte primeiro · seleção do Dispositivo Vivo vazia",
  "status.selectModuleFirst": "Selecione primeiro um módulo de chip",
  "status.alreadyAtRoot": "Já está no circuito de nível superior",
  "status.selectPartsFirst":
    "Lei: a seleção fica vazia até você clicar. Selecione peças ou fios primeiro · a seleção do Dispositivo Vivo está vazia.",
  "status.select2Align": "Selecione 2+ partes para alinhar · layout do Dispositivo Vivo",
  "status.select2Group": "Selecione 2+ partes para agrupar · layout do Dispositivo Vivo",
  "status.select3Dist": "Selecione 3+ partes para distribuir · layout do Dispositivo Vivo",
  "status.selectCopyStyle": "Selecione uma parte para copiar estilo · só cromo do Dispositivo Vivo",
  "status.selectWireName":
    "Lei: redes nomeadas ficam honestas. Selecione um fio para nomear (N) · as redes do Dispositivo Vivo ficam honestas quando rotuladas.",
  "status.junctionAdded":
    "Lei: junções são explícitas. Junção adicionada · cruzamentos ficam separados até serem unidos.",
  "status.junctionSelected": "Junção selecionada · arraste para mover o ponto de conexão.",
  "wire.addJunction": "Adicionar junção",
  "status.ercLocated": "Diagnóstico ERC localizado: {code}",
  "status.simUnsupported":
    "Lei: simulação não suportada fica visível. {type} não faz parte do contrato comprovado.",
  "status.selectGhost":
    "Lei: aceite fantasmas antes de endurecer. Selecione peças fantasma para aceitar · tecido do Dispositivo Vivo pendente.",
  "status.selectCopyText":
    "Lei: copiar como texto é prova de netlist, não wipe do tecido. Selecione peças para copiar como texto · texto de netlist do Dispositivo Vivo.",
  "status.selectFlip": "Selecione partes para espelhar · pinos do Dispositivo Vivo acompanham",
  "status.selectLock":
    "Lei: trava sela o trabalho contra apagar. Selecione peças para travar/destravar · o Dispositivo Vivo sela o trabalho.",
  "status.selectReorder": "Selecione partes para reordenar · ordem z do Dispositivo Vivo",
  "status.selectReplace":
    "Lei: substituir mantém redes quando possível. Selecione peças para substituir · o Dispositivo Vivo mantém redes quando possível.",
  "status.selectRotate": "Selecione partes para girar · pinos do Dispositivo Vivo acompanham",
  "status.selectSnap": "Selecione partes para encaixar · grade do Dispositivo Vivo",
  "status.selectStamp":
    "Lei: selecione um recorte que funciona antes do carimbo. Selecione peças para carimbar um esboço no tecido do Dispositivo Vivo.",
  "status.selectionCleared":
    "Lei: multi-seleção vazia não é wipe do tecido. Seleção limpa · multi-seleção do Dispositivo Vivo vazia.",
  "status.selectionLocked":
    "Lei: trava sela o trabalho contra apagar. Seleção travada · o Dispositivo Vivo sela o trabalho.",
  "status.sentBackward": "Enviado para trás · pilha do Dispositivo Vivo",
  "status.sentBackCmd": "Enviado para o fundo (⌘[) · Dispositivo Vivo",
  "status.ungrouped": "Desagrupado · Dispositivo Vivo",
  "status.zoom100": "Zoom 100% · Living Device",
  "status.svgDownloaded": "SVG baixado · contorno do tecido do Dispositivo Vivo",
  "status.svgFailed":
    "Lei: falha de export SVG mantém o contorno local. Export SVG falhou · contorno do tecido do Dispositivo Vivo ficou local.",
  "status.saveCanceled": "Salvar cancelado · tecido do Dispositivo Vivo intacto",
  "status.remixCopied":
    "Lei: remix fica local — sem compartilhar na nuvem. JSON de remix copiado localmente · prova do Dispositivo Vivo fica neste aparelho (sem nuvem).",
  "status.verilogCopied":
    "Lei: exportação é estrutural; o sim fica no app. Netlist estrutural Verilog copiada · exportação do Dispositivo Vivo (sim ainda no app).",
  "status.verilogStructural":
    "Lei: Verilog estrutural é snapshot de netlist do tecido. Verilog estrutural copiado · snapshot de netlist do Dispositivo Vivo.",
  "status.verilogFailed":
    "Lei: falha de export Verilog deixa o tecido igual. Export Verilog falhou · tecido do Dispositivo Vivo inalterado.",
  "status.simRunFailed": "A simulação parou após um erro interno. O circuito não foi alterado.",
  "status.studyDataDownloaded": "Dados locais do estudo baixados.",
  "settings.downloadStudyData": "Baixar dados do estudo",
  "settings.studyConsent": "Compartilhar tempos de estudo anônimos (opt-in; desligar apaga)",
  "settings.studyConsentStatus": "Preferência de tempo de estudo salva.",
  "status.hdlExportBlocked":
    "Exportação {language} bloqueada: {count} porta(s) sem suporte ou inválida(s) ({kinds}). Selecione as partes destacadas ou use um destino compatível.",
  "status.starlarkCopied":
    "Gerador Starlark copiado · o tecido do Dispositivo Vivo é o resultado compilado",
  "status.styleCopied":
    "Lei: copiar estilo é só chrome — redes inalteradas. Estilo copiado (rótulo/variante) · só chrome do Dispositivo Vivo.",
  "status.simFrozen":
    "Lei: F8 congela as últimas lâmpadas. Simulação congelada (F8) — o Dispositivo Vivo segura as últimas lâmpadas.",
  "status.proposalRejected": "Proposta rejeitada · Dispositivo Vivo",
  "status.predLockedAssemble":
    "Lei: trave a previsão, depois monte. Previsão travada Y=0 — montando ALU… o Dispositivo Vivo espelha após o Teste.",
  "status.setupHoldDeskMissing":
    "Lei: mesa de ferramenta fechada fica apagada de propósito. Mesa setup/hold sem esqueleto · abra Mesa de esqueleto · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada.",
  "status.staticDeskMissing":
    "Lei: mesa escura de ferramenta fechada precisa do Blueprint Desk — tecido fica escuro de propósito. Mesa estática sem blueprint · abra o Blueprint Desk · o Dispositivo Vivo fica escuro de propósito na ferramenta fechada.",
  "status.structureDeskMissing":
    "Mesa de estrutura sem esqueleto · abra a Mesa de esqueleto · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada",
  "status.placeArmedWire":
    "Lei: pino de saída → pino de entrada fecha o caminho. + {name} · clique no pino de saída, depois no de entrada para ligar — lâmpadas do Dispositivo Vivo precisam de um caminho.",
  "status.placeArmedNext":
    "Lei: colocar fica armado para a próxima peça no caminho. + {name} · próxima: {next} (ainda armado) · caminho do Dispositivo Vivo.",
  "status.placeArmed": "+ {name} · Dispositivo Vivo",
  "status.placeOnce": "{name} colocada. Seleção ativa.",
  "status.placeArmedShift":
    "Lei: shift mantém colocar armado para carimbos repetidos. + {name} · shift continua colocando · caminho do Dispositivo Vivo.",
  "status.connectedPin":
    "Lei: redes ligadas ficam vivas. Ligado → {dst} · sim ao vivo — veja as lâmpadas do Dispositivo Vivo.",
  "status.connectedMsg": "Conectado · {message} · Dispositivo Vivo",
  "status.connectedHolds":
    "Lei: a estrutura segura antes de Avançar. Conectado · a estrutura segura no Dispositivo Vivo — Avançar quando pronto.",
  "status.mission":
    "Lei: título da missão é a checagem honesta atual. Missão: {title} · Dispositivo Vivo.",
  "status.missionCleared":
    "Lei: limpar significa que a lei segurou nas lâmpadas. MISSÃO LIMPA · {title} · o Dispositivo Vivo segurou a lei.",
  "status.notesIncomplete":
    "Notas incompletas ({n} hits) · o Dispositivo Vivo fica apagado até sair da mesa",
  "status.blueprintNeedConcepts":
    "Lei: mesa de ferramenta fechada precisa de conceitos no Dispositivo Vivo. Precisa de conceitos na mesa do Dispositivo Vivo: {list}",
  "status.contractFrame":
    "Quadro de contrato · {title} · o Dispositivo Vivo ainda deve bater com a lei",
  "status.pathCapsules":
    "Lei: novas cápsulas liberam profundidade — pressão é honestidade, não FOMO. Caminho: {name} — novas cápsulas desbloqueadas · pressão do Dispositivo Vivo continua.",
  "status.lockedFixBoard":
    "Lei: corrija a estrutura antes do Teste liberar. Travado — corrija a placa, depois Teste estrutura · o Dispositivo Vivo mostra o erro.",
  "status.oscillation":
    "Lei: oscilação significa que o tecido está instável. Oscilação · Dispositivo Vivo instável.",
  "status.xzUnsettled":
    "Lei: não assentado significa briga ou aberto. Dispositivo Vivo não assentado · X={x} Z={z} — clique chips X/Z ou Por quê? (X=briga, Z=silêncio).",
  "status.assertPlaced":
    "Lei: assert espera alto (1). Assert colocado no Dispositivo Vivo — verde só quando A é 1. Ligue a rede esperada, rode a sim, Por quê? se vermelho.",
  "status.fourStateTip":
    "Lei: 0/1 dirigidos, X=briga, Z=silêncio. Quatro estados no Dispositivo Vivo: 0/1 dirigidos, X=briga, Z=silêncio. Clique chips X/Z ou Por quê?.",
  "status.assertAllOk":
    "Lei: asserts verdes significam que o alto esperado segura. Asserts verdes no Dispositivo Vivo — o alto esperado segura.",
  "status.assertFail":
    "Lei: assert vermelho → Por quê? na rede. {n} assert FALHA no Dispositivo Vivo — esperava alto (1). Clique Por quê? na rede vermelha.",
  "status.predMismatch":
    "Lei: previsão vs lâmpadas é a lição. Previsão {out}={predicted} mas o Dispositivo Vivo mostra {actual}.",
  "status.predMismatchHint":
    "Lei: commit-then-verify — revise ou re-preveja. Commit-then-verify no Dispositivo Vivo: revise a placa ou destrave a previsão e re-preveja · Por quê? no erro.",
  "status.live": "Lei: ao vivo significa sim rodando no tecido. Ao vivo · sim do Dispositivo Vivo.",
  "status.fromPickTarget":
    "Lei: feche o caminho do fio. De {src} → escolha o alvo · caminho de fio do Dispositivo Vivo.",
  "status.savedNamed": "Salvo “{name}” · projeto do Dispositivo Vivo local",
  "status.restoredNamed": "Restaurado “{name}” · Dispositivo Vivo",
  "status.savedFile": "Salvo {name} · projeto do Dispositivo Vivo local",
  "status.codeComponent": "Código · {name} · Dispositivo Vivo",
  "status.achievement":
    "Conquista · {title} · domínio no Dispositivo Vivo (local até AppID Steam ao vivo)",
  "status.restoredSample": "Amostra restaurada t={t} · viagem no tempo do Dispositivo Vivo",
  "status.diffVs": "Diff vs “{name}”: {summary} · delta do tecido do Dispositivo Vivo",
  "status.grewTo":
    "Lei: o tecido cresceu — o Teste ainda dona a honestidade. Cresceu para {parts} peça(s), {wires} fio(s) · tecido do Dispositivo Vivo.",
  "status.cycle": "Ciclo {a}/{b} · Dispositivo Vivo",
  "status.floor": "Andar · {name} · Dispositivo Vivo",
  "status.arrowNext":
    "Lei: seta próxima é o próximo passo do caminho no tecido. {name} → {next} · caminho do Dispositivo Vivo.",
  "status.snapPin": "Encaixe {dst} · pino do Dispositivo Vivo travado",
  "status.copiedLines":
    "Lei: linhas copiadas são prova de texto de netlist fora da seleção. {n} linha(s) copiada(s) como texto · texto de netlist do Dispositivo Vivo.",
  "status.flipped": "Espelhou {n} ({axis}) · pinos do Dispositivo Vivo acompanham",
  "status.rotated": "Girou {n} · {deg}° (R / ⇧R) · pinos do Dispositivo Vivo acompanham",
  "status.selectedOfType": "Selecionados {n} do tipo · multi-seleção do Dispositivo Vivo",
  "status.aligned": "Alinhou {n} ({mode}) · layout do Dispositivo Vivo",
  "status.distributed": "Distribuiu {n} ({axis}) · layout do Dispositivo Vivo",
  "status.logisimImportFailed":
    "Lei: importação falha deixa o tecido igual. Importação Logisim falhou — {err} · tecido do Dispositivo Vivo inalterado.",
  "status.logisimRerouted":
    "Componentes e conexões elétricas importados. Os caminhos dos fios foram refeitos para este editor; esboços de fios soltos ficam apenas no relatório de importação.",
  "status.logisimExported": "Circuito exportado como {name} para reabrir aqui com layout nativo.",
  "status.logisimExportBlocked": "Não foi possível exportar este circuito: {detail}",
  "status.exportedFiles":
    "Lei: exportação Git sai deste aparelho; lâmpadas ficam locais. Exportou {n} arquivos Git · circuit-project.json + circuits/ saíram deste aparelho (Dispositivo Vivo local primeiro).",
  "status.vhdlReady":
    "Lei: exportação é estrutural; o sim fica no app. Netlist estrutural VHDL pronta · exportação do Dispositivo Vivo (sim ainda no app).",
  "status.importedParts":
    "Lei: importe, depois Teste estrutura. Importou {parts} partes · {wires} fios · redes do Dispositivo Vivo precisam de Teste estrutura após importar.",
  "status.acceptedAi": "Proposta de IA aceita ({n} partes) · o tecido do Dispositivo Vivo cresceu",
  "status.assignValue":
    "Lei: atribuir valor é drive de lâmpada no tecido. {pretty} = {value} · Dispositivo Vivo.",
  "status.runningStarlark":
    "Lei: Starlark gera no tecido; o Teste ainda dona a honestidade. Rodando Starlark {label}… · gerando no tecido do Dispositivo Vivo.",
  "status.starlarkResult":
    "Lei: saída do gerador ainda precisa de Teste. Starlark {label}: {parts} partes, {wires} fios · tecido do Dispositivo Vivo cresceu — Prever → Testar.",
  "status.starlarkError": "Erro Starlark: {err} · tecido do Dispositivo Vivo intacto",
  "status.fsmEdit":
    "Lei: bolhas geram o plano AND; lâmpadas após compilar. FSM · {name} (edite bolhas em seguida — o plano AND é gerado) · lâmpadas de estado do Dispositivo Vivo após compilar.",
  "status.fsmFailed":
    "Lei: falha de compile FSM deixa o tecido igual. Compile FSM falhou: {err} · tecido do Dispositivo Vivo inalterado.",
  "status.bsvFailed":
    "Lei: exportação BSV falha deixa o tecido igual. Exportação BSV falhou: {err} · tecido do Dispositivo Vivo inalterado.",
  "status.elaborated":
    "Lei: net elaborada ainda precisa de fio + Teste. Elaborou {expr} + auto-rota rotulada · tecido do Dispositivo Vivo.",
  "status.codeToCircuit": "Código→circuito · {expr} · área≈{area} τ≈{delay} · Dispositivo Vivo",
  "status.pocket":
    "Lei: chip de bolso é instância de hierarquia no tecido. Bolso · {label} ({id}) · hierarquia do Dispositivo Vivo.",
  "status.pocketCoreNote":
    "Lei: core de bolso é caixa-preta até montar RV32I. {label} — caixa-preta honesta até você montar RV32I no caminho de fábrica · o Dispositivo Vivo ainda mostra portas.",
  "status.pocketFrontier":
    "Lei: próprio vs emprestado é honestidade de hierarquia. Próprio {owned}/{total} · emprestado/observado {borrowed} · hierarquia do Dispositivo Vivo.",
  "status.gate1Readiness":
    "Lei: prontidão é lab + exame de ferramenta fechada, não medidor de grind. Prontidão Gate 1 {pct}% · lab do Dispositivo Vivo + exame de ferramenta fechada.",
  "coach.counterSnap":
    "Lei: bits do contador são a contagem viva. Contador → {bits} · Dispositivo Vivo.",
  "coach.ok": "ok",
  "coach.fail": "FALHOU · Dispositivo Vivo",
  "status.scaffoldLabel":
    "Lei: esqueleto do lab é o quadro honesto no tecido. Esqueleto do lab · Dispositivo Vivo.",
  "coach.sec.pipe": "Pipe · Dispositivo Vivo",
  "coach.sec.fsm": "FSM · Dispositivo Vivo",
  "coach.sec.cpi": "CPI · Dispositivo Vivo",
  "coach.sec.core": "Core · Dispositivo Vivo",
  "coach.sec.setupHold": "S/H · Dispositivo Vivo",
  "coach.sec.datapath": "DP · Dispositivo Vivo",
  "coach.sec.hdl": "HDL · Dispositivo Vivo",
  "coach.sec.isa": "ISA · Dispositivo Vivo",
  "coach.tab.counter": "Cnt",
  "coach.tab.datapath": "DP",
  "coach.tab.handshake": "HS",
  "coach.tab.priority": "Pri",
  "coach.tab.setupHold": "S/H",
  "coach.rfWrote":
    "Lei: WE∧CLK escreveu o slot. RF escreveu D no slot {slot} · lâmpadas do banco de regs do Dispositivo Vivo.",
  "coach.rfHold":
    "Lei: WE=0 faz o banco de registradores esperar. RF espera (WE=0) · Dispositivo Vivo.",
  "coach.yEquals": "Y={y}",
  "coach.grayFlips":
    "Lei: Gray muda um bit por passo. bit(s) que viraram: {bits} · caminhada de um bit no Dispositivo Vivo.",
  "coach.grayBin": "bin",
  "coach.grayCode": "gray",
  "coach.grayPrev": "ant",
  "coach.runModeSingle": "ciclo único · Dispositivo Vivo",
  "coach.runModePipe5":
    "Lei: pipeline de 5 estágios paga stalls. O Dispositivo Vivo mostra o custo da bolha — nomeie load-use antes de celebrar vazão.",
  "coach.runInst": "inst",
  "coach.runCyc": "ciclos",
  "coach.runStall": "stall",
  "coach.chip.stall": "stall",
  "coach.chip.state": "estado",
  "coach.chip.in": "ent",
  "coach.chip.miss": "miss",
  "coach.chip.hit": "hit",
  "coach.chip.xfer": "xfer",
  "coach.chip.beats": "batidas",
  "coach.chip.metaEvents": "eventos meta",
  "coach.chip.ones": "uns",
  "coach.chip.sum": "soma",
  "coach.chip.rippleHops": "saltos ripple",
  "coach.chip.pop": "pop",
  "coach.chip.addr": "end",
  "coach.chip.depth": "prof",
  "coach.chip.decode": "decode",
  "coach.decodeCost.low": "baixo",
  "coach.decodeCost.mid": "médio",
  "coach.decodeCost.high": "alto",
  "coach.isa.x86": "x86",
  "coach.isa.rv": "RV",
  "coach.isa.uop": "µop",
  "coach.isa.uops": "µops",
  "coach.mutex.toggle": "Alternar · Dispositivo Vivo",
  "coach.npc.next": "PRÓX",
  "coach.stageN": "Estágio {n} · Dispositivo Vivo",
  "coach.cache.last": "últ",
  "coach.cache.addr": "end",
  "coach.cache.idx": "idx",
  "coach.cache.tag": "tag",
  "coach.npc.tgt": "ALVO",
  "coach.npc.pc": "PC",
  "coach.npc.taken": "tomado",
  "coach.npc.fall": "fall-through · Dispositivo Vivo",
  "coach.fp.rawBits": "bits brutos/int · Dispositivo Vivo",
  "coach.fp.sign": "s",
  "coach.fp.exp": "e",
  "coach.fp.frac": "f",
  "coach.chip.out": "sai",
  "coach.bitFlipped":
    "Lei: bit virado é evento de borda no tecido. {bit} virado · borda do Dispositivo Vivo.",
  "coach.voltageProbe": "{v}V · {note}",
  "coach.lutToggled":
    "Lei: entrada da tabela virou. LUT[{addr}] alternada · tabela do Dispositivo Vivo.",
  "coach.capturedQ":
    "Lei: Q capturado é a verdade do registrador após a borda. Q capturado={q} · borda do Dispositivo Vivo.",
  "status.pathModePredictFirst":
    "Lei: Prever primeiro, depois Testar. Preveja primeiro · Dispositivo Vivo após o Teste.",
  "status.pathChallenge":
    "Lei: pontuação de desafio do caminho é pressão de honestidade, não FOMO. χ{score} · caminho do Dispositivo Vivo.",
  "mission.masterySupport":
    "Lei: dimensões de maestria acompanham leis seladas no Dispositivo Vivo. FAQ de Suporte · dimensões de maestria no Dispositivo Vivo.",
  "status.pathChallengeTip":
    "Lei: pontuação de caminho é dureza; demanda continua honestidade opcional. Pontuação do desafio de caminho (dureza × dificuldade) · demanda do Dispositivo Vivo continua a checagem honesta.",
  "status.difficultyNow":
    "Lei: rígido = Prever primeiro. Dificuldade: {diff} · Rígido = Prever primeiro · demanda do Dispositivo Vivo é checagem honesta opcional.",
  "status.pathModeLiving": "Lab do Dispositivo Vivo",
  "status.assist.living": "Modelo vivo",
  "status.assist.blueprint":
    "Lei: assist estático/ferramenta fechada mantém o tecido escuro de propósito. Estático / ferramenta fechada · Dispositivo Vivo escuro de propósito.",
  "status.assist.timed":
    "Lei: sonda de atraso temporizado é honestidade do caminho de delay da porta. Sonda de atraso temporizado · caminho de delay da porta no Dispositivo Vivo.",
  "status.assist.limited":
    "Lei: assistência limitada; lâmpadas ainda são a verdade. Instrumentação limitada · lâmpadas do Dispositivo Vivo ainda são a verdade.",
  "status.assist.predict":
    "Lei: trava de previsão espera o Teste. Trava de previsão · o Dispositivo Vivo espera o Teste.",
  "status.assist.delayed": "Transferência atrasada · memória do Dispositivo Vivo",
  "status.assist.creative": "Criativo · construção livre do Dispositivo Vivo",
  "status.assist.gentleLiving":
    "Lei: assistência gentil ainda exige Prever quando travado. Gentil — mais assistência do Dispositivo Vivo · ainda Prever antes de Testar quando exigido.",
  "status.unknownMission":
    "Lei: id desconhecido — free build ainda aberto. Missão desconhecida {id} · free build do Dispositivo Vivo ainda aberto.",
  "status.nextMissionKept":
    "Lei: placa mantida para revisão — lâmpadas ficam honestas. Próxima missão carregada — placa mantida para revisão ({title}); mantenha as lâmpadas do Dispositivo Vivo honestas.",
  "status.blueprintSaved": "Esqueleto salvo: {name} · o Dispositivo Vivo vai estressar sob demanda",
  "status.stampName":
    "Lei: nome do carimbo é a instância do chip selado no tecido. Carimbo {n} · chip do Dispositivo Vivo.",
  "status.versionName": "Versão {n} · Dispositivo Vivo",
  "status.groupName": "Grupo {n} · Dispositivo Vivo",
  "status.circuitName": "Circuito {n} · Dispositivo Vivo",
  "status.circuitAria": "Circuito {name} · Dispositivo Vivo",
  "status.openModule":
    "Dentro do chip · {name} — placa caixa-preta do Dispositivo Vivo · Subir volta ao tecido pai",
  "status.chipSelected":
    "Lei: portas da instância ligam no tecido; entranhas abrem a caixa-preta. Instância de chip · ligue portas no Dispositivo Vivo · clique duplo ou Abrir entranhas para o interior.",
  "status.upToParent":
    "Lei: tecido pai ainda é honestidade do Dispositivo Vivo. De volta ao tecido pai · o Dispositivo Vivo mostra este nível.",
  "status.crumbChip":
    "Lei: migalha de hierarquia é tecido do Dispositivo Vivo neste nível. Hierarquia · {name} — tecido do Dispositivo Vivo neste nível.",
  "status.created": "Criou {name}",
  "status.kmapNotesIncomplete":
    "Lei: termine as notas de K-map antes de Enviar em mesas de ferramenta fechada. Notas de K-map incompletas ({n} acertos) · termine antes de Enviar · o Dispositivo Vivo fica apagado até sair.",
  "status.timingNotesIncomplete":
    "Notas de timing incompletas ({n} hits) · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada",
  "status.lensLine": "{title}: {legend} · Living Device",
  "status.blueprintCertified":
    "Esqueleto certificado: {title} · o Dispositivo Vivo vai estressar sob demanda",
  "status.pathLockedLab":
    "Lei: trava de caminho ainda usa a verdade das lâmpadas. Caminho travado — placa do lab: {step} · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.isa": "ISA · {id} · Living Device",
  "status.whyEq":
    "Lei: Por quê? traça a cadeia causal até a lâmpada. Por quê? · {sig} = {val} · cadeia causal do Dispositivo Vivo.",
  "status.selectedName": "Selecionou {name} · Dispositivo Vivo",
  "coach.budgetBroke":
    "Lei: orçamento é restrição real. A ponte quebrou — remova portas sem uso antes de Make Chip, ou compartilhe trabalho entre caminhos. O Dispositivo Vivo ainda roda; a parede é área/atraso, não softlock.",
  "coach.labelPins":
    "Lei: nomes são o contrato. Rotule pinos como na folha da missão antes de confiar na tabela-verdade — o Dispositivo Vivo espelha esses nomes.",
  "coach.muxDrop":
    "Lei: Y = S?B:A. Solte MUX2 da paleta (ou monte com portas). S escolhe A vs B em Y — o Y do Dispositivo Vivo segue a pista selecionada.",
  "coach.buildFirst":
    "Lei: monte o caminho que falta primeiro, depois re-teste. A barra de status nomeia a peça — o Dispositivo Vivo fica apagado até o caminho existir.",
  "coach.regHold":
    "Lei: Q⁺ = D na subida do CLK. FF de borda: Q captura D só no 0→1 do CLK. Entre bordas Q segura mesmo se D mudar — lâmpadas do Dispositivo Vivo congelam até a próxima borda.",
  "coach.timingDelay":
    "Lei: atraso de transporte não é lógica instantânea. Y é NOT A só depois do delay da porta — veja o Dispositivo Vivo no caminho Temporizado, não só o estado final.",
  "coach.muxSelect":
    "Lei: Y = S?B:A. O seletor S escolhe a pista: S=0 → A, S=1 → B. Siga Y de volta à entrada selecionada nas lâmpadas do Dispositivo Vivo.",
  "coach.fsmToggle":
    "Lei: Q⁺ = T⊕Q. Toggle precisa de realimentação: D = T XOR Q. Com T=0, Q deve segurar entre mudanças de CLK — o Q do Dispositivo Vivo congela com T baixo.",
  "mission.predBeforeTest":
    "Lei: previsão antes do teste. Previsão antes do teste — o Dispositivo Vivo espelha depois que você trava.",
  "mission.teachingNotesPh": "Notas de ensino… · Dispositivo Vivo",
  "home.whyCs":
    "Lei: honestidade é prova nas lâmpadas, não aula. Por que Signal Foundry · honestidade do Dispositivo Vivo.",
  "home.fourWeek":
    "Lei: sílabo de quatro semanas anda no eixo do Dispositivo Vivo. Sílabo de quatro semanas · eixo do Dispositivo Vivo.",
  "home.campaign": "Caminhos de certificação",
  "home.recovery": "Ferramentas de recuperação",
  "home.labContinue": "Circuito do lab",
  "home.unlocksAfterCert":
    "Lei: caminhos liberam depois do eixo de certificação primeiro. Desbloqueia após certificação · eixo do Dispositivo Vivo primeiro.",
  "home.couldNotCreate": "Não deu para criar o projeto · tecido do Dispositivo Vivo não abriu",
  "home.failedCreate":
    "Lei: criar falhou — tecido não aberto. Falha ao criar projeto · tecido do Dispositivo Vivo não aberto.",
  "home.backupFailed":
    "Lei: backup falhou — progresso ainda local. Backup falhou · progresso do Dispositivo Vivo ainda neste aparelho.",
  "home.restoreFailed":
    "Lei: restaurar falhou — progresso inalterado. Restauração falhou · progresso do Dispositivo Vivo inalterado.",
  "home.setSteamAppId":
    "Defina VITE_STEAM_APP_ID quando o app Steamworks estiver ao vivo · builds do Dispositivo Vivo ainda locais",
  "home.lightReact":
    "Lei: reagir à luz é lâmpadas respondendo ao drive. Reagir à luz · lâmpadas do Dispositivo Vivo.",
  "coach.cmpEq":
    "Lei: Y=1 sse A==B. XNOR: XOR depois NOT em Y. O Y do Dispositivo Vivo só acende na igualdade.",
  "coach.codeAnd":
    "Lei: Y = A∧B no CODE. Edite o corpo para y = a and b, depois Teste estrutura — portas ficam ligadas. A mesma lei de selo que uma célula de porta no Dispositivo Vivo.",
  "coach.cmosInv":
    "Lei: CMOS complementar — pMOS sobe, nMOS desce. Clique duplo no NOT para abrir a profundidade CMOS — nomeie os dois caminhos. A estrutura do Dispositivo Vivo ainda dona os pinos.",
  "coach.shiftReg":
    "Lei: cadeia D→Q a cada borda. Dois registradores D→r0→r1 com CLK compartilhado. Rótulos r0/r1 ou Q0/Q1. Siga o token no Dispositivo Vivo.",
  "coach.orStatic":
    "Lei: Y = A∨B a partir dos duais. Mesa estática: raciocine a política OR sem valores vivos, depois Enviar. O Dispositivo Vivo fica apagado de propósito.",
  "coach.voltage":
    "Lei: digital é contrato de tensão. Classifique níveis 0/1 legais vs faixas ilegais — os níveis do Dispositivo Vivo devem ficar nos trilhos legais.",
  "coach.fsmDoor":
    "Lei: Y(A) combinacional não tem memória. Uma tabela pura A→Y não guarda sequência secreta — precisa de estado. O Dispositivo Vivo precisa de registrador/latch.",
  "coach.counter":
    "Lei: binário +1 a cada borda. D0=NOT Q0; cada bit superior alterna quando os inferiores são 1. Carimbe o bit uma vez no Dispositivo Vivo, depois alargue.",
  "coach.srLatch":
    "Lei: S seta, R reseta; proíba SR=11. NORs cruzados — hold é 00. Veja Q/Q̅ no Dispositivo Vivo no 11 ilegal.",
  "coach.edgeRise":
    "Lei: borda de subida ≠ nível. Atrase A num registrador; Y = A AND NOT prev no mesmo ciclo. O Dispositivo Vivo pulsa só na borda.",
  "coach.aluOr":
    "Lei: Y = OP ? (A∨B) : (A⊕B). XOR e OR em paralelo; MUX2 em OP escolhe a pista em Y. Siga o Y do Dispositivo Vivo para os dois valores de OP.",
  "coach.branchPc":
    "Lei: próximo PC = tomado?TGT:PC+4. MUX de Próx.-PC escolhe TGT vs PC+4 quando o desvio é tomado. Siga nas lâmpadas do Dispositivo Vivo após Testar.",
  "coach.memBit":
    "Lei: Q⁺ = WE?Din:Q no CLK. Mux Din vs Q com WE, captura na borda. Veja o Q do Dispositivo Vivo mudar só com WE armado.",
  "coach.ring3":
    "Lei: token one-hot roda. Três regs Q0→Q1→Q2→Q0 a cada borda de subida. Exatamente uma lâmpada do Dispositivo Vivo deve estar acesa.",
  "coach.gray2":
    "Lei: só um bit muda por borda. Caminhada Gray — use NOT com cuidado entre bits. O Dispositivo Vivo nunca deve virar dois bits de uma vez.",
  "coach.setupHold":
    "Lei: período ≥ clk→q + lógica_máx + setup; hold vs contaminação. Mesa setup/hold — prove os dois limites, depois sele a história de timing no Dispositivo Vivo.",
  "coach.handshake":
    "Lei: transferência = ready∧valid; contrapressão trava o produtor. Veja o Dispositivo Vivo quando o caminho pausa — esse stall é o contrato, não um freeze.",
  "coach.cmosNand":
    "Lei: NAND = nMOS em série, pMOS em paralelo — Y=0 só quando A=B=1. Siga a linha que falha a partir de Y na profundidade do Dispositivo Vivo e nomeie qual rede perdeu.",
  "coach.rvExplain":
    "Lei: fetch→decode→banco de registradores→ALU→DMEM→WB. Defenda PC→IMEM e quem escreve o banco de registradores, e em qual borda. Os rótulos da espinha no Dispositivo Vivo devem bater com a história.",
  "coach.jkFf":
    "Lei: Q⁺ = (J∧¬Q)∨(¬K∧Q). JK num FF tipo D mapeia 00 hold, 10 set, 01 reset, 11 toggle na borda do clock — prove cada linha no Dispositivo Vivo.",
  "coach.aluWidth":
    "Lei: Y[i] = OP ? (A∨B)[i] : (A⊕B)[i]. A mesma lei de OP em cada bit — fatie uma vez, carimbe a largura; não redesenhe. As pistas do Dispositivo Vivo devem seguir OP juntas.",
  "coach.rippleAdd":
    "Lei: Coutᵢ = Cinᵢ₊₁. Ripple: Cout do bit i é Cin do bit i+1. O caminho crítico cresce com a largura — diga por que CLA encurta o vai-um. Siga o carry nas lâmpadas do Dispositivo Vivo.",
  "coach.regfilePick":
    "Lei: SEL escolhe o slot; WE∧CLK escreve D; a leitura segue SEL. Siga o slot que falha no Dispositivo Vivo antes de redesenhar a árvore.",
  "coach.rv32iBuild":
    "Lei: espinha PC→IMEM→banco de regs→ALU→DMEM→WB. Ligue o caminho rotulado no tecido do Dispositivo Vivo, depois lab central Soma 1..3. Estrutura antes de micro-otimizar.",
  "coach.metaSync":
    "Lei: um FF num botão async pode metastabilizar. Dois flops em série (mesmo clock) é o sync padrão — a pista assentada do Dispositivo Vivo é a meta.",
  "coach.plaMajority":
    "Lei: maioria Y = AB∨AC∨BC. SOP dos três ANDs aos pares — cubra os 1s; não invente um quarto produto. A verdade do Dispositivo Vivo deve bater com a cobertura.",
  "coach.kmapOr":
    "Lei: cubra os 1s com retângulos potência de dois. Mapa-K 2 vars agrupa 1s adjacentes no OR-de-ANDs mais simples — a verdade do Dispositivo Vivo é a cobertura.",
  "coach.shift2":
    "Lei: S escolhe passa vs shift esquerdo com zero. Passe {A1,A0} ou {A0,0}. Confira as linhas S=0 e S=1 no Dispositivo Vivo.",
  "coach.fpOrder":
    "Lei: ordem float IEEE ≠ magnitude inteira. Sinal/expoente/fração + armadilhas NaN/−0. Nomeie uma armadilha de compare na mesa do Dispositivo Vivo.",
  "coach.uartShift":
    "Lei: cada posedge de baud desloca SI→Q0→Q1→Q2. Cadeia UART — siga o bit um sample atrasado no Dispositivo Vivo.",
  "coach.cacheHit":
    "Lei: hit = valid ∧ tag igual. Compare a tag guardada com o campo tag do endereço; o índice escolhe o conjunto. A lâmpada HIT do Dispositivo Vivo é o contrato.",
  "coach.pathSynth":
    "Lei: nomeie seleção de ALU, um limite de timing e um risco. Ligue os pontos na mesa de esqueleto — o Dispositivo Vivo fica apagado até Enviar selar a história.",
  "coach.claIdea":
    "Lei: G=A∧B gera, P=A⊕B propaga. CLA calcula vai-uns de G/P em paralelo — mais curto que ripple. Diga por que o caminho crítico do Dispositivo Vivo encolhe.",
  "coach.dec24":
    "Lei: 2→4 one-hot — exatamente um Yi é 1. Y0=¬A¬B … Y3=A∧B. Multi-hot = inversor faltando — conte as lâmpadas do Dispositivo Vivo.",
  "coach.priEnc":
    "Lei: A vence B. Y1=A, Y0=¬A∧B, V=A∨B. Se ambos pedem, a saída ainda mostra A — confira a prioridade no Dispositivo Vivo.",
  "coach.srNor":
    "Lei: S seta Q, R reseta; 00 segura; 11 proibido. NORs cruzados — a mesma história do lab SR no Q/Q̅ do Dispositivo Vivo.",
  "coach.cmpGt":
    "Lei: A>B só quando A=1,B=0 → Y=A∧¬B. Confira se as linhas A=0 não acendem no Dispositivo Vivo.",
  "coach.setupLive":
    "Lei: Q amostra D só no 0→1. Depois da borda, Q deve segurar enquanto D mexe — essa é a janela de hold do Dispositivo Vivo.",
  "coach.traffic":
    "Lei: fase Q1Q0 → lâmpadas one-hot. G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1. Nunca dois verdes no Dispositivo Vivo.",
  "coach.seq10":
    "Lei: detector Mealy de 10 — lembre A anterior, dispare Y quando a história era 1 e o atual é 0. O estado é o bit anterior no Dispositivo Vivo.",
  "coach.romLut":
    "Lei: ROM é tabela pura endereço→Y. Para Y=A⊕B, entradas 01 e 10 são 1 — não deixe 0. Probe o Y do Dispositivo Vivo nesses endereços.",
  "coach.rvDecode":
    "Lei: o decode escolhe a op da ALU. Pista toy: S=0 → caminho XOR, S=1 → caminho OR. Siga S até o mux no Dispositivo Vivo.",
  "coach.x86Micro":
    "Lei: CISC → micro-ops precisa de mais estado de decode que RV de comprimento fixo. Nomeie uma divisão que o front-end paga na mesa do Dispositivo Vivo.",
  "mission.staticPass":
    "Lei: passe estático ainda enfrenta demanda no Dispositivo Vivo. Passe estático · pontuação {score} · o Dispositivo Vivo vai estressar sob demanda.",
  "mission.staticBadge": "estático · checagem do Dispositivo Vivo",
  "mission.staticNotYet":
    "Lei: falha de ferramenta fechada mantém lâmpadas apagadas até sair. Ainda não · pontuação {score} · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada.",
  "mission.blueprintHintLabel":
    "Lei: dica de blueprint é coach em mesas de ferramenta fechada. Dica do coach · Dispositivo Vivo.",
  "volt.gatehouse":
    "Lei: a portaria nomeia níveis legais vs inválidos. Portaria de tensão · níveis do Dispositivo Vivo.",
  "volt.valid0": "0 válido · Dispositivo Vivo",
  "volt.valid1": "1 válido · Dispositivo Vivo",
  "volt.invalid":
    "Lei: inválido não é 0/1 legal nos trilhos. Inválido · não é nível legal do Dispositivo Vivo.",
  "volt.vin": "Vin · Living Device",
  "volt.specCmos":
    "Lei: níveis CMOS são o contrato de tensão no tecido. Níveis CMOS · Dispositivo Vivo.",
  "volt.specTtl": "Níveis TTL · Dispositivo Vivo",
  "onboard.title": "Primeira hora · Dispositivo Vivo",
  "onboard.dismiss": "Entendi · Dispositivo Vivo",
  "onboard.hide": "Ocultar checklist · Dispositivo Vivo",
  "volt.specCmos5": "CMOS 5V (família lógica)",
  "volt.specTtlLike": "estilo TTL",
  "volt.vinEq": "Vin = {v} V",
  "syllabus.pace":
    "Lei: ritmo do sílabo é horas internas nos labs. Ritmo do sílabo · horas internas · labs do Dispositivo Vivo.",
  "syllabus.certLine":
    "Cert {done}/{total} · ~{doneH}h feitas · ~{leftH}h restantes · eixo do Dispositivo Vivo",
  "syllabus.thisBeat":
    "Lei: horas da batida são guia, não crédito MIT. Esta batida ≈ {h}h · não é crédito MIT · o Dispositivo Vivo ainda é a checagem honesta.",
  "syllabus.pathHours":
    "Lei: horas do arco são estimativa, não timer de falha. {label} · arco ~{h}h · Dispositivo Vivo.",
  "syllabus.pathTrack":
    "Lei: horas da trilha de caminho são após a cert, nas lâmpadas. Trilha de caminho ~{h}+h após cert · labs do Dispositivo Vivo.",
  "path.chooseToast":
    "Lei: o loop de fábrica continua em cada ISA. Escolha seu caminho de arquitetura — o loop de fábrica continua em cada ISA · o Dispositivo Vivo ainda roda as lâmpadas.",
  "path.choiceSupport":
    "Lei: escolha de caminho é profundidade, não parede no Dispositivo Vivo. FAQ de Suporte · escolha de caminho no Dispositivo Vivo.",
  "path.handoffSupport":
    "Lei: caminho pós-cert é profundidade no Dispositivo Vivo — não parede. FAQ de Suporte · caminho pós-cert no Dispositivo Vivo.",
  "toast.levelCleared": "Nível limpo · Dispositivo Vivo aguentou",
  "toast.bridgeHolds":
    "Lei: a ponte segura quando as lâmpadas ficam honestas sob carga. Ponte segura · o Dispositivo Vivo viu as lâmpadas.",
  "toast.truthGreen":
    "Lei: verdade verde significa lâmpadas que seguraram. Tabela-verdade verde · lâmpadas do Dispositivo Vivo seguraram no teste.",
  "toast.celebrateSupport":
    "Lei: próximos labs mantêm o eixo do Dispositivo Vivo em movimento. FAQ de Suporte · próximos labs no Dispositivo Vivo.",
  "toast.nextUnlockSupport":
    "Lei: escolha de caminho é profundidade, não parede. FAQ de Suporte · escolha de caminho no Dispositivo Vivo.",
  "toast.editCodeStub":
    "Edite o bloco Code — corpo ainda é stub · o Dispositivo Vivo fica caixa-preta honesta até preencher",
  "toast.buildNext":
    "Lei: construa o próximo no seu ritmo — labs ficam abertos. Construir seguinte · labs do Dispositivo Vivo ficam abertos no seu ritmo.",
  "cta.escStart": "Esc / Start · pausa do Dispositivo Vivo",
  "chrome.keyboardDeck":
    "Lei: teclado/Deck mapeiam o mesmo loop do Dispositivo Vivo. Teclado · pronto para Deck · loop do Dispositivo Vivo.",
  "chrome.keyboardKeys":
    "Lei: o teclado mapeia o loop MIT. Space pan · W fio · Del apagar · ⌘Z desfazer · ⌘Enter testar · R rodar Dispositivo Vivo · Esc pausar · ? ajuda. FAQ de Suporte → Deck se os controles estranharem.",
  "chrome.keyboardDeckLoop":
    "O mesmo loop do Dispositivo Vivo no Steam Deck pelo mapa do controle na tela.",
  "chrome.partsLibrary": "Biblioteca de peças · Dispositivo Vivo",
  "chrome.whyPanel": "Por quê · Dispositivo Vivo",
  "chrome.overlayDiff": "Diff em overlay · Dispositivo Vivo",
  "chrome.componentCode": "Código do componente · Dispositivo Vivo",
  "chrome.controller": "Controle · mapa do Dispositivo Vivo",
  "cta.cancel": "Cancelar · Dispositivo Vivo",
  "common.on": "Ligado",
  "common.off": "Desligado",
  "common.note": "Nota",
  "core.runProgram": "Rodar programa · Dispositivo Vivo",
  "rail.settings": "Ajustes · Dispositivo Vivo",
  "rail.inspector": "Inspetor · nets do Dispositivo Vivo",
  "rail.toggleIconParts": "Alternar ícones · Dispositivo Vivo",
  "rail.toggleGrid": "Alternar grade · Dispositivo Vivo",
  "rail.frameSelection": "Enquadrar seleção · Dispositivo Vivo",
  "rail.cleared": "Limpo · checagem do Dispositivo Vivo",
  "rail.coreEfficiency":
    "Lei: eficiência do core é honestidade de CPI nas lâmpadas. Eficiência do core · Dispositivo Vivo.",
  "shell.homeAria": `Início da ${playerBrand("pt-BR").name} · lobby do Dispositivo Vivo`,
  "shell.analytics": "Análises",
  "shell.commandPaletteAria": "Paleta de comandos",
  "shell.searchActions": "Buscar ações… · Dispositivo Vivo",
  "project.notFound": "Projeto não encontrado · Dispositivo Vivo offline aqui",
  "project.noActiveCircuit": "Nenhum circuito ativo · Dispositivo Vivo precisa de uma placa",
  "canvas.editorToolsAria": "Ferramentas do editor · Dispositivo Vivo",
  "canvas.paletteAria": "Paleta de componentes · Dispositivo Vivo",
  "versions.namePlaceholder": "Nome da versão · Dispositivo Vivo",
  "versions.kindAuto": "auto · Dispositivo Vivo",
  "versions.kindNamed": "nomeada · Dispositivo Vivo",
  "versions.partsWires": "{parts} peças · {wires} fios · Dispositivo Vivo",
  "versions.diffSummary": "+{added} / −{removed} / ↔{moved} · Dispositivo Vivo",
  "layers.namePlaceholder": "Nome da camada · Dispositivo Vivo",
  "status.seeShareReport": "ver relatório · Dispositivo Vivo",
  "status.logisimWarnSuffix": " · {n} avisos do Dispositivo Vivo",
  "budget.limitGatesArea": "/ limite {g}g · área {a} · Dispositivo Vivo",
  "budget.freeCost": "Custo da ponte no Dispositivo Vivo · {g}g · {w}n · atraso≈{d}",
  "budget.gates": "portas {g}/{max}{over}",
  "budget.delay": "atraso {d}/{max}{over}",
  "budget.area": "teto de área {max}",
  "budget.nets": "{w} redes",
  "budget.over": " ESTOURO",
  "metrics.cps": "CPS",
  "metrics.parts": "Peças",
  "rail.throughput": "Throughput (vazão) · Dispositivo Vivo",
  "rail.activity": "Atividade · Dispositivo Vivo",
  "throughput.bottleneck": "Gargalo: {node} — {reason}",
  "throughput.reason.critical-path": "caminho de maior atraso",
  "throughput.reason.contention": "drivers brigando na mesma rede",
  "throughput.reason.starved": "nada chegando à saída",
  "throughput.reason.none": "fluindo livre",
  "throughput.crossroadsResult": "Resultado da Encruzilhada",
  "throughput.crossroadsMet": "Demanda atendida",
  "throughput.crossroadsNotMet": "Demanda não atendida",
  "throughput.crossroadsItems": "{delivered}/{target} itens · {window} ps",
  "throughput.explain": "Explicar demanda perdida",
  "throughput.explainTitle": "Explicação causal da demanda",
  "throughput.explainClose": "Ocultar explicação",
  "throughput.causalGoal": "Meta perdida: {accepted}/{target} aceitas",
  "throughput.causalNoData": "A meta não tem dados de transação",
  "throughput.causalBackpressure": "Oferta bloqueada em {channel}",
  "throughput.causalAccepted": "Trabalho aceito em {channel}",
  "throughput.causalAcceptedCount": "{accepted} transações aceitas",
  "throughput.causalInspect": "Inspecionar {node}",
  "rail.freePlay": "Jogo livre · Dispositivo Vivo",
  "rail.startFirstLight": "Começar Primeira luz · Dispositivo Vivo",
  "rail.continueBothAgree": "Continuar · Ambos devem bater no Dispositivo Vivo",
  "rail.openElectiveRing":
    "Lei: eletiva ainda roda física no Dispositivo Vivo. Abrir eletiva · Anel de três · o Dispositivo Vivo ainda roda física.",
  "rail.replayFirstLight": "Repetir Primeira luz · Dispositivo Vivo",
  "rail.firstSession": "Primeira sessão · acenda o Dispositivo Vivo",
  "rail.openPathQuiz":
    "Lei: quiz de transferência de caminho é offline de ferramenta fechada de propósito. Abrir quiz de transferência de caminho · Dispositivo Vivo offline durante ferramenta fechada.",
  "rail.pathDelayedSupport":
    "Lei: quiz de caminho atrasado é transferência espaçada no Dispositivo Vivo. FAQ de Suporte · quiz de caminho atrasado no Dispositivo Vivo.",
  "rail.stillRequired": "Ainda obrigatório — clique para abrir · o Dispositivo Vivo espera",
  "rail.requiredBeat":
    "Lei: batida obrigatória está no caminho do eixo. Batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "rail.gate1First":
    "Lei: cert Gate-1 primeiro, depois estágios de lab destravam. Certificação Gate-1 primeiro — o eixo do Dispositivo Vivo destrava estágios de lab após 17/17.",
  "rail.related":
    "Lei: labs relacionados aprofundam a mesma lei no tecido. Relacionados · caminho do Dispositivo Vivo.",
  "glossary.exampleLabel": "Exemplo · Dispositivo Vivo:",
  "rail.labGlossary":
    "Lei: glossário do lab é termos MIT no tecido. Glossário do lab · termos do Dispositivo Vivo.",
  "rail.crystallize":
    "Lei: cristalizar sela uma lei nomeada nas lâmpadas. Cristalizar · selar lei do Dispositivo Vivo.",
  "rail.promise": "Promessa · contrato do Dispositivo Vivo",
  "rail.arrange": "Organizar · layout do Dispositivo Vivo",
  "rail.compare": "Comparar · versões do Dispositivo Vivo",
  "rail.restore": "Restaurar · versão do Dispositivo Vivo",
  "rail.achievement":
    "Lei: trilha de conquista acompanha maestria do caminho. Conquista · caminho do Dispositivo Vivo.",
  "rail.stateMachines":
    "Lei: trilho FSM é máquinas de estado nas lâmpadas. Máquinas de estado · FSM do Dispositivo Vivo.",
  "rail.placeCounterFsm":
    "Lei: FSM contador mostra lâmpadas Q. Coloque FSM contador 2 bits · o Dispositivo Vivo mostra lâmpadas Q.",
  "rail.hdlExport": "Exportar HDL · Dispositivo Vivo",
  "rail.openShareExports":
    "Lei: exportações de Compartilhar saem deste aparelho como arquivos. Abrir exportações de Compartilhar · netlist do Dispositivo Vivo sai deste aparelho.",
  "rail.runInverterStar": "Rodar inverter.star · tecido do Dispositivo Vivo",
  "rail.selection": "Seleção · peças do Dispositivo Vivo",
  "rail.viewStructuralHdl": "Ver HDL estrutural · stub de portas do Dispositivo Vivo",
  "rail.structuralPinStub":
    "Lei: esboço não é export completo. Esboço estrutural de pinos · não export do circuito inteiro · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "mission.firstStimulus": "Primeiro estímulo · entradas do Dispositivo Vivo",
  "mission.yourOutputs": "Suas saídas · pinos do Dispositivo Vivo",
  "mission.demandGoal": "Entregue ≥ {n} itens em {window} ns · demanda do Dispositivo Vivo",
  "mission.demandDelivered": "{n} entregues",
  "assess.simulateClosed": "Simular prova fechada",
  "home.brand": `${playerBrand("pt-BR").name} · Dispositivo Vivo`,

  "living.deviceTitle": "Dispositivo Vivo",
  "play.howItWorks": "Como funciona",
  "mission.reviewTitle": "Último teste comparado à sua previsão",
  "mission.reviewInputs": "Para as entradas:",
  "mission.reviewOutput": "Saída",
  "mission.reviewPredicted": "Previsto",
  "mission.reviewObserved": "Medido",
  "mission.reviewExpected": "Meta",
  "mission.reviewUnknown":
    "Uma saída ainda está indefinida. Confira suas conexões e os sinais de entrada antes de avaliar sua previsão.",
  "mission.reviewCircuit":
    "O circuito difere da meta para estas entradas. Siga o caminho do sinal e ajuste o circuito; coincidir com uma previsão não prova que ele funciona.",
  "mission.reviewRevised":
    "O circuito cumpre a meta para estas entradas, mas sua previsão foi diferente. Compare a entrada e a saída medida para revisar sua explicação. Uma previsão equivocada não bloqueia um circuito correto.",
  "mission.reviewMatched":
    "Sua previsão coincide com a saída medida e a meta para estas entradas. Confira as outras combinações antes de chegar a uma conclusão mais ampla.",
  "living.displayTitle": "Seu display",
  "living.displayPaused": "Pausado",
  "living.displayPixels": "Pixels por execução",
  "living.displayBudget": "Limite de estabilização",
  "living.displayDelivered": "Entregues a tempo",
  "living.displayLegend": "1 aceso · 0 apagado · + ausente · ? indefinido",
  "living.matrixSummary":
    "{lit} acesos, {dark} apagados, {missing} ausentes, {unknown} indefinidos.",
  "living.pixelUnknown": "Sinal indefinido. Conecte esta saída e forneça 0 ou 1.",
  "living.displayRun": "Execute o circuito para ver quais pixels ele consegue entregar.",
  "living.displayLate":
    "{n} pixels excederam o limite de {budget} ps. Encurte os caminhos do sinal ou crie caminhos paralelos e execute novamente.",
  "living.displayUntimed": "Execute com temporização para medir a chegada dos pixels.",
  "living.displayMissing":
    "{n} pixels ainda precisam de uma saída definida. Conecte cada saída e forneça 0 ou 1. Ambos contam.",
  "living.displayComplete": "Quadro entregue. Aumente a demanda quando quiser o próximo desafio.",
  "living.compactBlurb": "Carga opcional. Aumente quando quiser testar este circuito sob pressão.",
  "living.compactDemand": "Demanda",
  "living.compactCapacity": "Capacidade",
  "living.compactOrder": "Pedido",
  "living.compactMet": "Dentro da meta",
  "living.compactStarved": "Precisa de ajustes",
  "living.compactEase": "Reduzir",
  "living.compactRaise": "Aumentar demanda",
  "living.compactTier.lamp": "Lâmpada",
  "living.compactTier.matrix": "Matriz",
  "living.compactTier.color": "Painel de 16 pixels",
  "living.compactTier.panel": "Painel de 32 pixels",
  "living.compactTier.console": "Display completo",
  "living.compactTier.computer": "Display rápido",
  "living.deviceBlurb":
    "Lei: Dispositivo Vivo é o display de honestidade da verdade das lâmpadas. O Dispositivo Vivo é o display de honestidade — pressão opcional do Seletor de demanda convida Make Chip quando você quiser largura no Dispositivo Vivo.",
  "living.headerSupport": "FAQ de Suporte · tecido do Dispositivo Vivo",
  "living.simOffHint":
    "Lei: tecido escuro significa sim desligada ou sem drive de lâmpada. Sim desligada — ligue uma lâmpada ou rode a sim para acender o tecido do Dispositivo Vivo.",
  "living.demandLabel":
    "Lei: Seletor de demanda é pressão opcional do Dispositivo Vivo. Seletor de demanda · pressão opcional do Dispositivo Vivo.",
  "living.demandEaseAria":
    "Lei: baixe a demanda do Dispositivo Vivo — pressão opcional, não timer de falha.",
  "living.demandRaiseAria":
    "Lei: suba um nível de demanda do Dispositivo Vivo — pressão opcional, não timer de falha.",
  "living.demandMinHint":
    "Lei: demanda mínima é nível lâmpada — suba só quando quiser soquetes vazios. Demanda mínima · nível Lâmpada — suba quando quiser soquetes vazios no Dispositivo Vivo.",
  "living.demandMaxHint":
    "Lei: demanda máxima é nível computador — carimbe largura em vez de forçar FOMO. Demanda máxima · nível Computador — Make Chip opcional e carimbar largura no Dispositivo Vivo em vez de forçar mais alto.",
  "living.demandMaxMakeChip":
    "Lei: crescimento no máximo é Make Chip opcional e carimbar largura, não FOMO maior. Próximo crescimento é Make Chip opcional → carimbar largura no tecido do Dispositivo Vivo — não uma parede de demanda maior.",
  "living.demandLevelAria":
    "Lei: nível de demanda {n} · {tier} · pressão opcional no Dispositivo Vivo.",
  "living.tier.computer": "Computador · máx. do Dispositivo Vivo",
  "living.tier.console": "Console · Dispositivo Vivo",
  "living.tier.panel": "Painel de display · Dispositivo Vivo",
  "living.tier.color": "Painel colorido · Dispositivo Vivo",
  "living.tier.matrix":
    "Lei: nível matriz é tecido de lâmpadas mais denso. Matriz · lâmpadas do Dispositivo Vivo.",
  "living.tier.lamp":
    "Lei: nível lâmpada é a primeira luz no tecido. Lâmpada · primeira luz do Dispositivo Vivo.",
  "living.demandRaise":
    "Lei: suba a demanda quando estiver pronto — pressão opcional do Dispositivo Vivo, não timer de falha.",
  "living.demandSupport":
    "Lei: Seletor de demanda é opcional no Dispositivo Vivo. FAQ de Suporte · Seletor de demanda.",
  "living.demandEase": "Lei: baixe demanda · pressão opcional do Dispositivo Vivo.",
  "living.demandMet":
    "Lei: fluindo significa demanda atendida no Dispositivo Vivo — Make Chip opcional para escalar quando quiser largura.",
  "living.demandStarved":
    "Lei: faminto é pressão opcional de largura quando você quiser. Faminto — gargalo no Dispositivo Vivo · carimbe chips ou adicione lâmpadas quando quiser largura.",
  "living.resolution": "{n}×{n} · Dispositivo Vivo",
  "living.refresh": "{n} Hz · Dispositivo Vivo",
  "living.colorDepth": "cor {n} bits · Dispositivo Vivo",
  "living.makeChipTip":
    "Lei: quando funcionar, Make Chip → carimbe; demanda só se quiser pressão. Quando funcionar, Make Chip → carimbe num Dispositivo Vivo maior → demanda opcional se quiser pressão.",
  "living.guideSupport": "FAQ de Suporte · guia do Dispositivo Vivo",
  "living.clearDemandNudgeBlurb":
    "Lei: clear libera Seletor de demanda opcional — suba só se quiser. Clear liberou pressão opcional do Seletor de demanda no Dispositivo Vivo — suba se quiser, ou Make Chip quando hierarquia ajudar.",
  "living.clearDemandNudgeGoal":
    "Lei: demanda opcional — loop Make Chip no Dispositivo Vivo quando quiser largura, não muro de falha.",
  "living.coachFlowingBlurb":
    "Lei: demanda atendida — Make Chip só quando quiser largura reutilizável. Demanda atendida no Dispositivo Vivo. Quando quiser largura, selecione a região e Make Chip para reutilizar.",
  "living.coachFlowingGoal":
    "Lei: fluindo significa selo Make Chip opcional quando hierarquia ajudar. Fluindo — selo Make Chip opcional no Dispositivo Vivo.",
  "living.coachStarvedBlurb":
    "Lei: pressão opcional não é parede de falha. Pressão opcional: coloque mais LED/Pixel/Output, ou Make Chip e carimbe o que já funciona no Dispositivo Vivo. Não é timer de falha.",
  "living.coachStarvedGoal":
    "Lei: tecido com fome é pressão opcional de carimbar/acender. Tecido com fome — opcional: carimbe ou acenda mais lâmpadas do Dispositivo Vivo.",
  "living.coachFirstGlowBlurb":
    "Lei: primeiro brilho é o tecido espelhando o LED — demanda/Make Chip opcional depois. O tecido do Dispositivo Vivo espelhou seu LED. Quando quiser mais pressão, suba a demanda ou Make Chip — opcional.",
  "living.raiseDemandGuideBlurb":
    "Lei: Seletor de demanda é convite opcional, não FOMO. Opcional: gire o Seletor de demanda para soquetes vazios ficarem famintos — convite a Make Chip / carimbar no Dispositivo Vivo quando quiser pressão.",
  "living.idleGuideBlurb":
    "Lei: Dispositivo Vivo é tecido de honestidade, não medidor de FOMO. Acione um LED ou Output e rode a sim — o Dispositivo Vivo é o tecido de honestidade, não um medidor de FOMO.",
  "living.idleGuideGoal":
    "Lei: acenda o display do Dispositivo Vivo — tecido de honestidade, não FOMO.",
  "living.stampGuideBlurb":
    "Lei: sele e carimbe só quando a lei segurou nas lâmpadas. Um chip selado está armado — clique na placa ou inventário para carimbar no tecido do Dispositivo Vivo quando quiser hierarquia.",
  "living.stampGuideGoal":
    "Lei: carimbe o chip selado no tecido quando hierarquia ajudar. Carimbe seu chip no Dispositivo Vivo.",
  "living.coachFirstGlowGoal":
    "Lei: primeiro brilho é tecido do Dispositivo Vivo — lâmpadas ainda decidem.",
  "toast.makeChipBlurb":
    "Lei: sele uma vez, carimbe largura. {name} agora é máquina reutilizável — carimbe no tecido do Dispositivo Vivo quando quiser largura (seletor de demanda é pressão, não timer).",
  "toast.makeChipGoal":
    "Lei: chip selado está pronto para carimbar quando hierarquia ajudar. Chip selado — carimbe no Dispositivo Vivo.",
  "status.chipName": "Chip {n} · Dispositivo Vivo",
  "status.makeChipSealedPorts":
    "Lei: portas são o contrato selado. Make Chip · {name} selado · {n} portas — carimbe cópias, ligue portas ou clique duplo nas entranhas no Dispositivo Vivo.",
  "status.makeChipSealed":
    "Lei: selar arma o carimbo. Make Chip · {name} selado — armado para carimbar no tecido do Dispositivo Vivo (Esc cancela).",
  "living.dark": "apagado · Dispositivo Vivo escuro",
  "living.lit": "aceso · Dispositivo Vivo",
  "living.emptySocket":
    "Lei: soquete vazio é demanda opcional, não parede de falha. Vazio · demanda opcional no Dispositivo Vivo, carimbe Make Chip ou ligue lâmpadas.",
  "living.matrixAria": "Matriz de pixels do Dispositivo Vivo",
  "living.coverageDetail": "{have}/{need} emissores · cobertura do Dispositivo Vivo",
  "living.coverage": "Tecido do Dispositivo Vivo · emissores vs demanda",
  "living.capacityLabel": "Capacidade da fábrica · Dispositivo Vivo",
  "living.capacityDetail": "{have}/{need} capacidade · carimbe chips para escalar",
  "living.orderLabel": "Pedido do display · esta rodada",
  "living.orderDetail": "{accepted}/{target} aceitas · {shortfall} restantes",
  "living.bottleneckChips":
    "Lei: faminto de largura selada — Make Chip, depois carimbe cópias para a Demanda fluir.",
  "living.bottleneckDepth":
    "Lei: abra um chip selado (profundidade) ou carimbe mais instâncias para alimentar demanda alta.",
  "living.bottleneckThroughput":
    "Lei: rode a sim para o Dispositivo Vivo provar refresh neste nível de demanda.",
  "living.bottleneckEmitters":
    "Lei: ligue mais lâmpadas/pixels ou baixe a Demanda — soquetes vazios são pressão opcional.",
  "home.loopFactory": "Monte → Teste → Make Chip → carimbe → escale",
  "share.localOnlySteam":
    "Lei: dados locais; Steam mapeia conquistas quando o AppID estiver ao vivo. Dados só locais · progresso do Dispositivo Vivo. Steam mapeia conquistas via steam/achievements.map.json quando o AppID estiver ao vivo.",
  "share.structuralVhdl":
    "Lei: VHDL estrutural é export de netlist do tecido. VHDL estrutural · netlist do Dispositivo Vivo.",
  "share.importLogisim":
    "Lei: importar classifica; depois Teste. Importar Logisim · classificar no tecido do Dispositivo Vivo.",
  "share.importOk": "ok",
  "share.importBlocked": "bloqueado",
  "share.aiAssist": "Assistente IA · proposta no Dispositivo Vivo",
  "share.aiTypedTools":
    "Ferramentas tipadas num documento de proposta — nunca JSON bruto do projeto. Aplicar no Dispositivo Vivo é aceite explícito.",
  "share.aiSupport": "FAQ de Suporte · proposta de IA no Dispositivo Vivo",
  "share.draftAnd":
    "Lei: rascunho AND é proposta até aceitar. Rascunho de porta AND · proposta do Dispositivo Vivo.",
  "share.acceptAll": "Aceitar tudo · Dispositivo Vivo",
  "share.acceptSelected": "Aceitar selecionados · aplicar ao tecido do Dispositivo Vivo",
  "share.semanticDiff": "Diff semântico · revise antes de aplicar no Dispositivo Vivo",
  "share.ghostParts": "Peças fantasma · prévia no Dispositivo Vivo",
  "share.noRunsYet": "Nenhuma execução ainda · Dispositivo Vivo ocioso",
  "share.structuralPinView":
    "Lei: pinos estruturais não são verdade sequencial. Vista de pinos estruturais · o simulador dona o comportamento real de peças sequenciais/complexas — lâmpadas do Dispositivo Vivo ainda decidem.",
  "share.editDefLive":
    "Lei: editar a def atualiza portas; o sim ainda dona a verdade. Edite a def — entradas/saídas no bloco atualizam na hora. Ligue e rode o sim para as lâmpadas do Dispositivo Vivo provarem o comportamento.",
  "share.logisimSecure":
    "Lei: peças desconhecidas preservadas, nunca dropadas em silêncio. Parse seguro com classificação — peças desconhecidas são preservadas, nunca dropadas em silêncio. Relatório de importação do Dispositivo Vivo fica navegável. FAQ de Suporte · Logisim.",
  "share.logisimParityNote":
    "Lei: casca de importação classificada — não é paridade total com Logisim-evolution. A casca .circ classifica cada objeto; paridade ponderada fica incompleta de propósito · Dispositivo Vivo. FAQ de Suporte · Logisim.",
  "share.importSupport": "FAQ de Suporte · importação Logisim no Dispositivo Vivo",
  "rail.allStagesClear":
    "Lei: limpar o eixo abre eletivas de pipeline; a máquina ainda roda. Todos os estágios limpos — eletivas de pipeline abertas · o Dispositivo Vivo ainda roda a máquina.",
  "a11y.skipMain": "Ir para o conteúdo principal",
  "app.brand": playerBrand("pt-BR").name,
  "project.studioFailed":
    "Studio falhou ao abrir · tente de novo ou FAQ de Suporte · Dispositivo Vivo",
  "project.retry": "Tentar de novo · Dispositivo Vivo",
  "cmos.implDepth":
    "Lei: profundidade de implementação é dentro do bloco. Profundidade · Dispositivo Vivo dentro do bloco.",
  "cmos.samePartDetail":
    "Lei: CMOS é detalhe da mesma peça, não outro jogo. Mesma peça, detalhe escolhido no Dispositivo Vivo — não é outro jogo. CMOS está dentro do bloco.",
  "cmos.placeElaborated":
    "Lei: net elaborada ainda precisa de fio + Teste. Colocar net elaborada na placa do Dispositivo Vivo.",
  "dock.missionCleared": "Missão concluída",
  "dock.clearedWarm": "Seu circuito passou em todas as combinações de entradas testadas.",
  "dock.certTrackDone":
    "Lei: eixo de cert feito — escolha profundidade da história da máquina; fábrica fica aberta. Eixo de certificação terminado. Próximo: escolha quão dura fica a história da máquina · a fábrica do Dispositivo Vivo fica aberta.",
  "dock.choosePath":
    "Lei: escolher caminho é escolha de profundidade em lâmpadas honestas. Escolher caminho · Dispositivo Vivo.",
  "dock.nextMission":
    "Lei: próxima missão ainda aplica física nas lâmpadas. Próxima missão · Dispositivo Vivo.",
  "dock.nextMissionAria":
    "Lei: próxima missão ainda aplica física nas lâmpadas. Próxima missão · o Dispositivo Vivo ainda aplica física.",
  "dock.reviewCircuit":
    "Lei: revise o circuito antes de Seguinte. Revisar circuito do Dispositivo Vivo.",
  "railHost.archWorkbench": "Bancada de arquitetura",
  "canvas.saveVersion": "Salvar versão · checkpoint do Dispositivo Vivo",
  "research.earned": "Conquistado",
  "research.on": "ON",
  "research.do": "Pesquisar",
  "research.researched": "Pesquisado · {title} · desbloqueio do Dispositivo Vivo",
  "research.researchedPlain": "Pesquisado",
  "home.syllabusTeaser":
    "Lei: boolean → sequencial → caminho de dados nas lâmpadas do Dispositivo Vivo; eletivas aprofundam CMOS, hazards, barramentos, FSMs. Ritmo MIT boolean → sequencial → caminho de dados no Dispositivo Vivo. Depois dos estágios do eixo, eletivas de especialidade (átomos CMOS, hazards static/dinâmico, tri-state/open-drain, Mealy/Moore, preditor) ficam profundidade de ferramenta fechada — lâmpadas ainda decidem.",
  "home.syllabusHoursHonesty":
    "Lei: horas são estimativas internas, não crédito MIT. Ritmo MIT boolean → sequencial → caminho de dados. Horas são estimativas internas, não crédito MIT. Labs do Dispositivo Vivo continuam o caminho honesto.",
  "syllabus.week1Title":
    "Lei: semana 1 é boolean + portas no tecido. Boolean + portas · Dispositivo Vivo.",
  "syllabus.week1Focus":
    "Lei: semana 1 sela AND/OR/NOT, mux, K-maps nas lâmpadas. AND/OR/NOT, mux, K-maps, primeiras verdades vivas no Dispositivo Vivo.",
  "syllabus.week2Title":
    "Lei: aritmética + intuição CMOS nas lâmpadas. Aritmética + intuição CMOS · Dispositivo Vivo.",
  "syllabus.week2Focus":
    "Lei: semana 2 é somadores, compare, CODE, CMOS estático. Somadores, compare, blocos CODE, sanidade CMOS estático · Dispositivo Vivo.",
  "syllabus.week3Title": "Sequencial + timing · Dispositivo Vivo",
  "syllabus.week3Focus":
    "Lei: semana 3 é bordas — latches, FF, contadores, setup/hold. Latches, FF, contadores, setup/hold, deslocamento UART nas bordas do Dispositivo Vivo.",
  "syllabus.weekLabel": "Semana {n} · Dispositivo Vivo",
  "syllabus.hoursUnit": "{h}h",
  "cmos.elaborate":
    "Lei: elaborar expande a estrutura no tecido. Elaborar · netlist do Dispositivo Vivo.",
  "cmos.codeToCircuit":
    "Lei: código→circuito é estrutura quando possível; lâmpadas ainda decidem. Código → circuito no Dispositivo Vivo (estrutura quando possível).",
  "cmos.editFetList":
    "Lei: lista de FETs é edição avançada de netlist. Editar lista de FETs · avançado no Dispositivo Vivo.",
  "cmos.addFet": "+ FET · Living Device",
  "cmos.singleStatic":
    "Lei: CMOS estático único é uma pilha complementar. CMOS estático único no Dispositivo Vivo?",
  "readiness.disclaimer":
    "Padrão interno de prontidão alinhado a MIT 6.1910. Não é crédito, aprovação ou endosso do MIT.",
  "readiness.productName": playerBrand("pt-BR").name,
  "mission.done": "Feito · clear do Dispositivo Vivo",
  "status.alreadyOnGrid": "Já na grade do Dispositivo Vivo",
  "status.snappedN": "Encaixou {n} na grade · layout do Dispositivo Vivo",
  "status.wireNameCleared":
    "Lei: limpar nome do fio desrotula a rede. Nome do fio limpo · rede do Dispositivo Vivo sem rótulo.",
  "status.namedWire":
    "Lei: redes nomeadas ficam legíveis no Por quê?. Fio nomeado “{name}” · rótulo de rede do Dispositivo Vivo.",
  "status.ungroupedN": "Desagrupou {n} (⌘⇧G) · layout do Dispositivo Vivo",
  "status.broughtForward":
    "Lei: z-order é chrome; redes ainda decidem. Trouxe para frente (⌘]) · z-order do Dispositivo Vivo.",
  "status.lockedN":
    "Lei: trava sela o trabalho contra apagar. Travou {n} (⌘L) · o Dispositivo Vivo sela o trabalho.",
  "status.unlockedN": "Destravou {n} (⌘L) · Dispositivo Vivo editável de novo",
  "status.invertedN": "Inverteu ({n}) · Dispositivo Vivo",
  "status.selectedWiresN":
    "Lei: multi-seleção é redes sob edição. {n} fio(s) selecionado(s) (⌘⇧A) · nets do Dispositivo Vivo.",
  "status.selectedN": "Selecionou {n} · Dispositivo Vivo",
  "status.nothingSelect": "Nada para selecionar · seleção do Dispositivo Vivo vazia",
  "status.styleAppliedN": "Estilo aplicado a {n} · só cromo do Dispositivo Vivo",
  "status.nothingUpdated": "Nada atualizado no Dispositivo Vivo",
  "status.replacedN":
    "Lei: substituir mantém redes quando possível. Substituiu {n} → {name} · o Dispositivo Vivo mantém redes quando possível.",
  "status.nothingReplaced":
    "Lei: substituir sem efeito deixa o tecido igual. Nada substituído · tecido do Dispositivo Vivo inalterado.",
  "status.duplicatedInPlace":
    "Lei: duplicar cresce o tecido; ligue portas em seguida. Duplicado no lugar ({n}) · tecido do Dispositivo Vivo cresceu.",
  "status.mirroredH": "Duplicata espelhada (H) · o tecido do Dispositivo Vivo cresceu",
  "status.pastedInPlace":
    "Lei: colar cresce o tecido; o Teste ainda dona a honestidade. Colado no lugar ({n}) · tecido do Dispositivo Vivo cresceu.",
  "status.hoverPinConnect":
    "Lei: fio precisa de dois pinos no tecido. Passe o mouse num pino para ligar · o caminho do Dispositivo Vivo precisa de extremos.",
  "status.clickPinStart":
    "Lei: o fio começa num extremo de pino. Clique num pino para começar · o Dispositivo Vivo espera o fio.",
  "status.wireDragCancelled": "Fio cancelado. Arraste de um pino para conectar.",
  "status.selectedConnectedWires":
    "Lei: multi-seleção conectada segue a topologia da rede. {n} fio(s) conectado(s) selecionado(s) · nets do Dispositivo Vivo.",
  "mission.skillsLine":
    "Lei: contagem de skills prontas anda no eixo. Skills {ready}/{total} · eixo do Dispositivo Vivo.",
  "labels.signal": "sinal · Dispositivo Vivo",
  "labels.netPin": "rede · {pin} · Dispositivo Vivo",
  "status.selected": "Selecionado no Dispositivo Vivo",
  "status.wireDeselected":
    "Lei: desselecionar atualiza a seleção, não as redes. Fio desselecionado · seleção do Dispositivo Vivo atualizada.",
  "status.wiresN":
    "Lei: contagem de fios é topologia de rede no tecido. {n} fio(s) no Dispositivo Vivo.",
  "status.shiftDragAdd":
    "⇧-arraste: some à seleção · depois Make Chip quando a fatia for reutilizável no Dispositivo Vivo",
  "status.dragToSelect": "Arraste para selecionar · multi-seleção do Dispositivo Vivo",
  "status.framedSelection": "Seleção enquadrada · Dispositivo Vivo",
  "status.framedAll": "Tudo enquadrado",
  "status.flowOn": "Animação de fluxo · Dispositivo Vivo",
  "status.flowOff":
    "Lei: chrome de fluxo off; valores ainda atualizam. Animação de fluxo off · valores do Dispositivo Vivo ainda atualizam.",
  "status.guidesOn": "Guias ligadas · Dispositivo Vivo",
  "status.guidesOff": "Guias desligadas · Dispositivo Vivo",
  "status.magnetOn":
    "Lei: ímã encaixa pinos para os fios acertarem extremos. Ímã on · pinos encaixam para fios do Dispositivo Vivo.",
  "status.magnetOff":
    "Lei: colocação livre pode errar pinos — olhe os extremos. Ímã off · colocação livre (fios podem errar pinos no Dispositivo Vivo).",
  "status.gridOn": "Grade ligada · Dispositivo Vivo",
  "status.gridOff": "Grade desligada · Dispositivo Vivo",
  "status.labelsOn":
    "Lei: rótulos ligados mostram nomes de pinos no tecido. Rótulos ligados · Dispositivo Vivo.",
  "status.labelsOff":
    "Lei: rótulos desligados escondem nomes de pinos; redes continuam reais. Rótulos desligados · Dispositivo Vivo.",
  "status.deletedParts": "Apagou {detail} · tecido do Dispositivo Vivo atualizado",
  "status.movedParts": "Moveu {n} parte(s) (grade {step}px) · layout do Dispositivo Vivo",
  "status.logisimPlaceFailed":
    "Lei: colocação falha deixa o tecido igual. Colocação Logisim falhou · tecido do Dispositivo Vivo inalterado.",
  "status.importClassified":
    "Lei: classificado sem nada a colocar deixa o tecido igual. Importação classificada (nada a colocar) · tecido do Dispositivo Vivo inalterado.",
  "status.importBlocked":
    "Lei: importação bloqueada deixa o tecido igual. Importação bloqueada · tecido do Dispositivo Vivo inalterado.",
  "status.noExplanation":
    "Lei: Por quê? precisa de sim e rede selecionada. Ainda sem explicação para esta rede · rode o sim e pergunte Por quê? no Dispositivo Vivo.",
  "status.svgExportFailed":
    "Lei: falha de snapshot SVG fica no aparelho. Export SVG falhou · snapshot do Dispositivo Vivo ficou local.",
  "status.svgExportFailedMsg":
    "Lei: falha de snapshot SVG fica no aparelho. Export SVG falhou: {msg} · snapshot do Dispositivo Vivo ficou local.",
  "status.openFailed": "Lei: falha ao abrir deixa o tecido igual. Abrir falhou · Dispositivo Vivo.",
  "status.labelPinsMatch":
    "Lei: rotule pinos para bater com os nomes da missão. Rotular pinos para bater com a missão · o Dispositivo Vivo espelha os nomes.",
  "status.overBudget":
    "Lei: acima do orçamento é sinal de aparar a ponte antes de selar. Acima do orçamento — apare a ponte antes de selar Make Chip · o Dispositivo Vivo ainda conta cada porta.",
  "status.blueprintColon":
    "Esqueleto: {title} · o Dispositivo Vivo fica apagado em mesas de ferramenta fechada",
  "status.soundMuted":
    "Lei: mutar só silencia o sino de clear — lâmpadas ainda acendem. Som mudo · sino de clear do Dispositivo Vivo off.",
  "status.soundOn":
    "Lei: sino de clear arma com som ligado — lâmpadas ainda decidem o clear. Som ligado · sino de clear do Dispositivo Vivo armado.",
  "status.restoreFailed":
    "Lei: falha de restaurar deixa o tecido igual. Restaurar falhou · tecido do Dispositivo Vivo inalterado.",
  "status.minispecPlaced":
    "Minispec {name} Bit#({w}) → {parts} partes, área≈{area}, atraso≈{delay} · tecido do Dispositivo Vivo",
  "status.explainEq": "{pretty} = {val} · Living Device",
  "status.nothingDeleted": "Nada apagado · tecido do Dispositivo Vivo intacto",
  "status.languagePt": "Idioma: Português (Brasil) · o cromo do Dispositivo Vivo acompanha",
  "status.languageEn": "Idioma: English · Dispositivo Vivo",
  "status.coreRunFailed":
    "Lei: falha do Core é erro de caminho ou programa nas lâmpadas. Execução do Core falhou · confira o caminho do Dispositivo Vivo e a aba Arq → Lab central.",
  "status.readCoachTip":
    "Lei: dica do coach nomeia o erro; lâmpadas ainda mostram. Leia a dica do coach · o Dispositivo Vivo ainda mostra o erro.",
  "status.pinValuesOn":
    "Lei: leia 0/1/X/Z nas redes. Valores de pino on · leia 0/1/X/Z nas redes do Dispositivo Vivo.",
  "status.pinValuesHidden":
    "Lei: lâmpadas ficam; 01 revela dígitos da rede. Valores de pino ocultos · lâmpadas do Dispositivo Vivo ficam; pressione 01 para ler redes.",
  "status.logisimCirc":
    "Lei: import Logisim é classificado no tecido, nunca some em silêncio. Logisim .circ ({profile}) · classificado no tecido do Dispositivo Vivo.",
  "status.livingModelRestored": "Modelo do Dispositivo Vivo restaurado",
  "status.locked":
    "Lei: porta trancada espera a lei anterior nas lâmpadas. Trancado · porta do Dispositivo Vivo.",
  "status.unlocked":
    "Lei: porta desbloqueada abre profundidade de caminho nas lâmpadas. Desbloqueado · porta do Dispositivo Vivo.",
  "pred.q_0_before_first_rise": "Q=0 antes da primeira borda de subida",
  "pred.q_1_at_start": "Q=1 no início",
  "pred.q_1_before_first_rise": "Q=1 antes da primeira borda de subida",
  "pred.y_0_if_a_0": "Y=0 se A=0",
  "pred.y_0_if_a_b_0": "Y=0 se A=B=0",
  "pred.y_0_if_a_b_0_and_in_code": "Y=0 se A=B=0 (AND no código)",
  "pred.y_0_if_a_b_0_and": "Y=0 se A=B=0 (AND)",
  "pred.y_0_if_s_0_selects_a_0": "Y=0 se S=0 seleciona A=0",
  "pred.y_1_if_a_0_cmos_inv": "Y=1 se A=0 (CMOS INV)",
  "pred.y_1_if_a_0_not": "Y=1 se A=0 (NOT)",
  "pred.y_1_if_a_0_after_delay": "Y=1 se A=0 (após atraso)",
  "pred.y_1_if_a_b_0": "Y=1 se A=B=0",
  "pred.y_1_if_a_b_0_nand": "Y=1 se A=B=0 (NAND)",
  "pred.y_1_if_a_b_0_equal": "Y=1 se A=B=0 (iguais)",
  "pred.y_1_if_a_b_op_0": "Y=1 se A=B=OP=0",
  "pred.y_1_if_s_0_selects_a_0": "Y=1 se S=0 seleciona A=0",
  "pred.q_0_at_start_t0_clk0": "Q=0 no início (T=0,CLK=0)",
  "coach.mutexMultiHot":
    "Lei: SAFE é one-hot. Multi-hot/inseguro quando duas lâmpadas são 1 — exatamente uma de G/Y/R pode estar acesa no Dispositivo Vivo.",
  "status.predLockedOk":
    "Lei: previsão travada ainda precisa de prova nas lâmpadas. Previsão travada — parece certo. Rode e olhe as lâmpadas do Dispositivo Vivo.",
  "status.predLockedCompare":
    "Lei: compare a previsão travada com as lâmpadas. Previsão travada — compare com as lâmpadas do Dispositivo Vivo.",
  "fail.inPrefix": " · em {bits} · linha do Dispositivo Vivo",
  "fail.badPrefix": " · saídas divergentes {outs} no Dispositivo Vivo",
  "canvas.toolSelect": "Selecionar (V) · Dispositivo Vivo",
  "canvas.toolPlace": "Colocar (P) · Dispositivo Vivo",
  "canvas.toolWire": "Fio (W) · Dispositivo Vivo",
  "canvas.undo": "Desfazer · Dispositivo Vivo",
  "canvas.simNodes": "Sim: {n} nós · Dispositivo Vivo",
  "canvas.inputDrive": "Entrada {id}… = {val} · Dispositivo Vivo",
  "canvas.exportNeedsProject": "Exportar precisa de projeto salvo · netlist do Dispositivo Vivo",
  "canvas.simOscillation": "Oscilação no Dispositivo Vivo? deltas={n}",
  "canvas.simSettled": "Estabilizou em {n} delta(s) · Dispositivo Vivo estável",
  "canvas.placedType": "Colocou {name} · tecido do Dispositivo Vivo",
  "canvas.redo": "Refazer · Dispositivo Vivo",
  "canvas.runSim": "Rodar sim · Dispositivo Vivo",
  "canvas.exportGit": "Exportar Git · Dispositivo Vivo",
  "mission.next": "Próximo · eixo do Dispositivo Vivo",
  "cmos.vdd": "VDD · Living Device rail",
  "cmos.gnd": "GND · Living Device rail",
  "rail.freePlayPlain": "Jogo livre · sandbox do Dispositivo Vivo",
  "home.startCert": "Começar primeira montagem",
  "home.newCert": "Nova certificação",
  "home.continue": "Continuar projeto",
  "home.continueBeat":
    "Lei: retome a batida quando pronto — lâmpadas ainda decidem. Retomar batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "home.blank":
    "Lei: placa em branco é free play no Dispositivo Vivo. Placa em branco · free play no Dispositivo Vivo · FAQ de Suporte se travar.",
  "home.offline":
    "Lei: offline é só local — o Dispositivo Vivo ainda roda. Offline — só local · o Dispositivo Vivo ainda roda.",
  "home.resetProgress":
    "Lei: recomeçar certificação reinicia o eixo do Dispositivo Vivo. Recomeçar certificação · o eixo do Dispositivo Vivo reinicia.",
  "settings.keyboard": "Teclado · Dispositivo Vivo",
  "settings.support": "Suporte · FAQ do Dispositivo Vivo",
  "settings.playtime": "Tempo de estúdio · Dispositivo Vivo",
  "settings.language": "Idioma · Dispositivo Vivo",
  "settings.softlock":
    "Lei: escape de trava/softlock é último recurso depois de exportar backup. Escape de trava/softlock · reinício do eixo do Dispositivo Vivo.",
  "settings.softlockBtn":
    "Lei: recomeçar certificação é reinício de eixo, não wipe da física do tecido. Recomeçar certificação… · eixo do Dispositivo Vivo.",
  "settings.softlockPrefsBtn":
    "Lei: reset de preferências de trava é reinício de eixo em último caso após backup. Resetar progresso + preferências… · o eixo do Dispositivo Vivo reinicia.",
  "home.resetProgressAndPrefs":
    "Lei: resetar progresso+preferências reinicia o eixo após exportar backup. Resetar progresso + preferências · o eixo do Dispositivo Vivo reinicia.",
  "pause.keymapTitle": "Atalhos de teclado",
  "chrome.offlineDesktop": "Desktop offline · Dispositivo Vivo local primeiro",
  "prompt.wireName": "Nome do fio / net",
  "tour.next": "Próximo · Dispositivo Vivo",
  "tour.done": "Concluir · Dispositivo Vivo",
  "chrome.controllerTipBody":
    "Lei: o pad mapeia Testar/Desfazer; lâmpadas ficam no canto superior direito. Primeiro pad detectado. Glifos Steam Deck: Dispositivo Vivo no canto superior direito. [A] Testar · [B] Desfazer · Start pausa. FAQ de Suporte · Deck.",
  "chrome.stampModeSupport": "FAQ de Suporte · carimbar chips no Dispositivo Vivo",
  "chrome.stampModeCancel":
    "Lei: Esc limpa o carimbo armado sem colocar. Carimbo desarmado · carimbo do Dispositivo Vivo cancelado.",
  "chrome.stampModeGoal":
    "Lei: modo carimbo arma um chip selado no tecido. Modo carimbo · {name} armado no Dispositivo Vivo.",
  "chrome.deckGlyphs":
    "Lei: [A] Testar · [B] Desfazer · lâmpadas no canto superior direito. [A] Testar · [B] Desfazer · [☰] Pausar · [L]/[R] zoom · Dispositivo Vivo no canto superior direito.",
  "home.steamWishlist":
    "Lei: wishlist é interesse na loja — fábrica jogável agora nas lâmpadas. Wishlist no Steam · fábrica do Dispositivo Vivo.",
  "pred.q0_q1_0_before_first_edge": "Q0=Q1=0 antes da primeira borda",
  "pred.q0_q1_1_before_first_edge": "Q0=Q1=1 antes da primeira borda",
  "home.architecturePaths":
    "Lei: caminhos de arquitetura aprofundam labs da fábrica após o cert. Caminhos de arquitetura · fábrica do Dispositivo Vivo.",
  "home.certification":
    "Lei: certificação é a trilha do eixo do Dispositivo Vivo. Certificação · eixo do Dispositivo Vivo.",
  "home.delayedRetrieval": "Recuperação espaçada · memória do Dispositivo Vivo",
  "home.examCleared":
    "Lei: exame limpo — cert de lab ainda destrava caminhos. Exame limpo · cert de lab do Dispositivo Vivo ainda destrava caminhos.",
  "home.practiceQuiz":
    "Lei: quiz de prática; labs continuam a checagem honesta. Abrir quiz de prática · labs do Dispositivo Vivo continuam a checagem honesta.",
  "home.refresh": "Atualizar projetos",
  "home.scaleLadder": "Escada de escala · crescimento do Dispositivo Vivo",
  "home.boardFoundryTeaserTitle":
    "Lei: Board Foundry é endgame opcional após o core. Ponte de hardware · Board Foundry (endgame opcional) · após o core do Dispositivo Vivo.",
  "home.boardFoundryTeaserBlurb":
    "Lei: Board Foundry é fim de jogo opcional depois do núcleo do Dispositivo Vivo — não grind obrigatório. Depois que seu sistema RISC-V vive no Dispositivo Vivo: pinos FPGA → placa carrier → produto físico. Não é a próxima missão obrigatória.",
  "home.boardFoundryTeaserLock":
    "Lei: tenha um core programável antes da ponte FPGA. Especialização travada — caminho de desbloqueio: tenha um core programável no Dispositivo Vivo, depois ponte FPGA. FAQ de Suporte · escolha de caminho.",
  "home.tryAgain": "Tentar de novo",
  "banner.offline":
    "Lei: edições offline ficam locais no Dispositivo Vivo — progresso é local-primeiro. Offline — edições ficam neste Dispositivo Vivo (Steam Deck / modo avião OK). Progresso é local; FAQ de Suporte → backup.",
  "settings.historyTip":
    "Lei: nomeie uma versão antes de refactors arriscados; exportar não é Git. Nomeie uma versão antes de refactors arriscados no Dispositivo Vivo. Checkpoints estilo Figma não são Git — exporte um backup também. FAQ de Suporte · progresso.",
  "history.supportFaq": "FAQ de Suporte · histórico no Dispositivo Vivo",
  "exam.tipPracticeBlurb":
    "Lei: respostas erradas nomeiam o domínio para re-lab — recuperação, não ranking. Respostas erradas nomeiam o domínio para re-lab no Dispositivo Vivo. Maestria MIT é recuperação, não ranking. FAQ de Suporte · exam.",
  "quiz.modePracticeBlurb":
    "Lei: erros nomeiam labs de reparo. Respostas erradas nomeiam domínios para re-lab no Dispositivo Vivo. Maestria MIT é reparo, não primeira tentativa perfeita. FAQ de Suporte no Início se precisar de trava/softlock ou backup.",
  "studio.crashBody":
    "Lei: crash mantém o projeto local — tente de novo antes de wipe. Erro: {msg}. Tentar de novo mantém você neste projeto. Circuitos do Dispositivo Vivo devem continuar no disco. Trava? FAQ de Suporte · crash.",
  "home.crashBody": "Seus circuitos locais ainda devem estar salvos após este erro: {msg}.",
  "coach.genericFail":
    "Corrija a primeira linha com falha: siga a saída errada para trás, corrija o primeiro driver ruim e teste de novo; abra FAQ de Suporte só se a regra do pino não estiver clara.",
  "coach.throughputBottleneck":
    "A vazão diz que o limite é {node} ({reason}). Verifique o atraso dessa peça ou contorne-a antes de re-testar.",
  "coach.vectorBackward":
    "Lei: volte da lâmpada errada. {out} ruim no Dispositivo Vivo para {vector} — siga essa saída pino a pino para trás e corrija o primeiro driver errado.",
  "coach.failVectorTip":
    "Lei: volte da lâmpada errada. Vetor de falha {vector} → {out} ruim no Dispositivo Vivo. Siga para trás (Por quê?), corrija o driver, re-teste essa linha.",
  "banner.offlineTip":
    "Lei: recarregar mantém progresso local do Dispositivo Vivo — backup antes de trocar de aparelho. Edições ficam locais no Dispositivo Vivo. Recarregar mantém o progresso. Trocando de aparelho? FAQ de Suporte → backup, ou exporte antes.",
  "banner.offlineSupport":
    "Lei: offline é local-primeiro no Dispositivo Vivo. FAQ de Suporte · offline no Dispositivo Vivo.",
  "settings.achievementsTip":
    "Lei: conquistas espelham maestria, não loot. Conquistas espelham maestria do Dispositivo Vivo, não loot. Linhas cinza ainda estão pela frente — ganhe limpando labs. FAQ de Suporte · conquistas.",
  "settings.achievementsSupport":
    "Lei: conquistas espelham maestria no Dispositivo Vivo — não muro da loja. FAQ de Suporte · conquistas no Dispositivo Vivo.",
  "home.resetBlurb":
    "Lei: reinício limpa cert, não arquivos selados. Limpa progresso de certificação, exame e onboarding neste aparelho. Circuitos salvos do Dispositivo Vivo ficam, a menos que você os apague. Prefira FAQ de Suporte → trava antes de reiniciar.",
  "settings.softlockBlurb":
    "Lei: reinício de trava limpa linhas de cert, não arquivos de circuito. Limpa progresso de certificação neste aparelho. Circuitos salvos do Dispositivo Vivo ficam. Mesmo controle que Início → Começar de novo. Prefira resgate do FAQ de Suporte primeiro.",
  "home.resetPrefsBlurb":
    "Lei: limpar preferências é separado dos circuitos. Também limpa escala de UI, mudo, layout Deck, movimento e idioma se uma trava deixar o cromo do Dispositivo Vivo ilegível. FAQ de Suporte primeiro.",
  "quiz.pathUnlockNote":
    "Lei: selo de exame ≠ destravar caminho; cert de lab faz isso. Exame é selo de prontidão — caminhos de arquitetura destravam após cert de lab (17/17) no Dispositivo Vivo. FAQ de Suporte · exame.",
  "home.pathsBlurb":
    "Lei: caminhos mais duros compartilham o studio — raciocínio mais afiado após o cert, não parede de FOMO. Caminhos mais duros compartilham o studio do Dispositivo Vivo — raciocínio mais afiado após o cert. Eixo de profundidade, não timer de falha. FAQ de Suporte → escolha de caminho.",
  "banner.deckHint":
    "Lei: layout Deck é conforto de chrome — mesmas leis digitais no Dispositivo Vivo. Layout Deck · alvos maiores · mapeie A/B/Start no Steam Input · Dispositivo Vivo no canto superior direito · FAQ de Suporte.",
  "banner.controllerHint":
    "Lei: controle mapeia A Testar · B Desfazer · Start Pausar — lâmpadas no canto. Controle · A Testar · B Desfazer · Start Pausar · Dispositivo Vivo no canto · Esc/Start no Steam Input. FAQ de Suporte · deck.",
  "banner.gamepadSupport":
    "Lei: controles Deck ficam thumb-safe no Dispositivo Vivo. FAQ de Suporte · controles Deck no Dispositivo Vivo.",
  "quiz.modeDelayedBlurb":
    "Lei: o atraso checa o que grudou. Esperou de propósito. Se estiver verde, prove que a ideia grudou — não decore o coach primeiro. Labs do Dispositivo Vivo reabrem para reparo. FAQ de Suporte se a espera parecer vazia.",
  "settings.playtimeHint":
    "Lei: relógio local agora; Steam depois. Relógio de sessão local — tempo Steam sincroniza quando o AppID estiver ao vivo. Conquistas do Dispositivo Vivo também desbloqueiam offline. FAQ de Suporte → conquistas.",
  "coach.liveFaceTip":
    "Lei: observe, depois preveja. Alterne entradas na face do Dispositivo Vivo. Leia Y. Adivinhe o próximo. O coach espelha a placa — não substitui Teste estrutura. FAQ de Suporte → Estrutura de teste se travar.",
  "quiz.practiceBlurb":
    "Lei: prática mapeia falhas para re-lab. Prática com autograde por palavra-chave — não questões MIT. Falha mapeia domínios para re-lab no Dispositivo Vivo; FAQ de Suporte fica aberto.",
  "settings.backupTipGoal":
    "Lei: exporte antes de confiar em outra máquina. Exporte antes de confiar em outra máquina — FAQ de Suporte se o progresso do Dispositivo Vivo sumir.",
  "settings.softlockTipGoal":
    "Lei: escape de trava retoma a batida do lab. Escape de trava no Dispositivo Vivo — retome a batida correta de lab MIT, labs vivos mais densos e eletivas de especialidade · FAQ de Suporte",
  "home.pathDelayedBlurb":
    "Lei: bateria de ferramenta fechada após espaçamento — timer verde só. Bateria de ferramenta fechada do Dispositivo Vivo após espaçamento de estágio — timer verde só. FAQ de Suporte se a espera parecer trava.",
  "exam.boostHint":
    "Lei: boost do exame Gate 1 é prontidão opcional — falha é mapa. Opcional: exame Gate 1 sobe prontidão. Falha é mapa — labs do Dispositivo Vivo ficam abertos; FAQ de Suporte → exam.",
  "settings.deckTipGoal":
    "Lei: conforto Deck mantém o loop MIT legível. Conforto Deck + loop MIT · Dispositivo Vivo legível · Prever → Testar · FAQ de Suporte",
  "settings.studioTipGoal":
    "Lei: modos do studio servem sessões longas no Dispositivo Vivo. Modos do studio para sessões longas no Dispositivo Vivo · FAQ de Suporte para thrash no Deck.",
  "settings.supportBlurb":
    "Lei: o FAQ é a espinha de autoatendimento do estranho. Respostas rápidas para travas, Estrutura de teste, exame, Deck, Dispositivo Vivo / demanda / Make Chip — Prever → Testar continua o loop MIT.",
  "banner.viewerTip":
    "Lei: compartilhamento só leitura — edições desligadas; abra seu projeto para construir. Só leitura — edições desligadas neste compartilhamento do Dispositivo Vivo. Abra seu próprio projeto para construir. Trava? FAQ de Suporte.",
  "banner.viewerSupport":
    "Lei: modo visualizador é somente leitura no tecido do Dispositivo Vivo. FAQ de Suporte · modo visualizador no Dispositivo Vivo.",
  "home.welcomeTipGoal": "Coloque → ligue → Preveja → Teste",
  "home.supportOpen": "Mostrar respostas",
  "support.gate2CatalogOpen":
    "Lei: lista completa Gate-2 é transferência opcional no Dispositivo Vivo. Mostrar catálogo completo de transferência Gate-2",
  "support.gate2CatalogBlurb":
    "Lei: não é parede de softlock — tópicos opcionais de profundidade MIT para Transferência completa. Catálogo opcional completo (path quiz Gate-2 / labs vivos). Domínios fracos reabrem labs mais densos; Transferência completa fica opcional.",
  "mission.failRebuild": "Faça uma pequena mudança e teste novamente.",
  "exam.transferHint":
    "Lei: path exam falho mapeia domínios fracos para labs de rebuild — não é hard lock. Domínios fracos reabrem labs mais densos no Dispositivo Vivo e eletivas; Transferência completa fica opcional · FAQ de Suporte.",
  "settings.supportOpen": "Mostrar respostas · FAQ do Dispositivo Vivo",
  "quiz.supportTipLink":
    "Lei: abra o FAQ de Suporte no Início para resgate. Abrir FAQ de Suporte no Início → · resgate do Dispositivo Vivo.",
  "exam.resultFailBlurb":
    "Lei: falha mapeia domínios fracos para reconstruir labs nas lâmpadas — eletivas de especialidade inclusas. Abra os domínios fracos acima, reconstrua esses labs no Dispositivo Vivo (living primário + eletivas hazard/barramento/Mealy/preditor quando oferecidas), depois tente de novo. Início → FAQ de Suporte (#support).",
  "exam.pathPassGoal":
    "Lei: transferência Gate-2 valeu no Dispositivo Vivo — frases MESI/ROB/3C avaliadas, não um segundo muro.",
  "exam.pathPassBlurb":
    "Lei: Transferência completa destrava localmente; mantenha eletivas de especialidade e jogo livre abertos no Dispositivo Vivo.",
  "exam.pathFailGoal":
    "Lei: falha de caminho é handoff de domínio — reconstrua lâmpadas fracas no Dispositivo Vivo e retente a transferência Gate-2.",
  "exam.pathFailBlurb":
    "Lei: abra um lab no Dispositivo Vivo por domínio fraco; eletivas CMOS/hazard/barramento ficam profundidade válida de ferramenta fechada antes do próximo formulário Gate-2 de caminho.",
  "exam.pathLivingLabsBlurb":
    "Lei: domínios fracos Gate-2 entregam labs no Dispositivo Vivo — Prever → Testar antes de outro formulário cronometrado de caminho.",
  "exam.specialtyElectivesGoal": "Tentar eletivas de especialidade",
  "exam.specialtyElectiveCta": "Abrir {lab}",
  "exam.pathSpecialtyBlurb":
    "Lei: domínios fracos Gate-2 também abrem eletivas de especialidade no Dispositivo Vivo antes do próximo formulário de caminho cronometrado.",
  "project.backHome": "Voltar ao início · lobby do Dispositivo Vivo",
  "status.openSupportBeforeReset":
    "Lei: leia ajuda de trava antes de apagar progresso do Dispositivo Vivo. FAQ de Suporte aberto — leia ajuda de trava do Dispositivo Vivo antes de apagar progresso.",
  "confirm.resetCertDevice":
    "O FAQ de Suporte está aberto para ajuda de trava/softlock. Zerar progresso de certificação neste dispositivo? Circuitos salvos e placas do Dispositivo Vivo ficam.",
  "confirm.resetCertAndPrefs":
    "O FAQ de Suporte está aberto para ajuda de trava/softlock. Zerar progresso de certificação e preferências de UI (escala, mudo, deck) neste dispositivo? Placas do Dispositivo Vivo ficam.",
  "menu.resetProgress":
    "Lei: ajuda de trava é reinício de eixo em último caso via FAQ de Suporte. Ajuda de trava/softlock… · FAQ de Suporte · Dispositivo Vivo.",
  "confirm.resetCertShort":
    "O FAQ de Suporte está aberto. Zerar progresso de certificação? Circuitos no disco ficam. Isso apaga missões/campanha no Dispositivo Vivo e não dá para desfazer.",
  "status.scopedContractFrame":
    "Lei: o quadro de contrato delimita o check; as lâmpadas ainda decidem. Delimitado ao quadro de contrato · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.contractFrameClearSuffix":
    "Lei: quadro de contrato limpo; lâmpadas ainda decidem. Quadro de contrato limpo · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.truthBridgeCollapse":
    "Lei: cada linha da verdade deve bater com as lâmpadas. Tabela-verdade {passed}/{total} — a ponte cai · lâmpadas do Dispositivo Vivo devem bater em cada linha.",
  "why.fallbackSummary":
    "{pretty} está em {val}. Execute a simulação e confira suas fontes para investigar a causa.",
  "why.fallbackNoProbe":
    "{pretty} ainda não tem valor medido. Execute ou avance a simulação e inspecione este sinal.",
  "status.freePlay":
    "Lei: jogo livre ainda aplica física nas lâmpadas. Jogo livre — construa sem quest · o Dispositivo Vivo ainda aplica física.",
  "home.welcomeTipBlurb":
    "Monte e observe a Primeira luz, adicione demanda, redesenhe e use Make Chip quando quiser escalar.",
  "home.welcomeTipSupport": "Abrir ajuda da primeira hora",
  "onboard.tipSupport": "FAQ de Suporte · primeira hora no Dispositivo Vivo",
  "toast.stageGateBlurb":
    "Lei: MONTAR → RODAR → EXPLICAR em ordem. Novos labs desbloqueiam em ordem. Prefira MONTAR → RODAR → EXPLICAR nos chips do caminho; termine cada batida de lab MIT no Dispositivo Vivo. FAQ de Suporte → escolha de trilha se o trilho parecer vazio.",
  "toast.stageGateSupport":
    "Lei: portão de estágio é honestidade de eixo no Dispositivo Vivo. FAQ de Suporte · portão de estágio no Dispositivo Vivo.",
  "path.unlockStage1":
    "Lei: Estágio 1 é aquecimento booleano; a fábrica fica. Destravar labs do Estágio 1 — ofício booleano é o aquecimento padrão MIT. Dispositivo Vivo + Make Chip ficam. FAQ de Suporte · escolha de caminho.",
  "track.build": "Lei: trilha · MONTAR (esqueleto) · tecido do Dispositivo Vivo.",
  "track.explain": "Lei: trilha · EXPLICAR · Por quê no Dispositivo Vivo.",
  "spine.labPathTip":
    "Lei: caminho de lab no Dispositivo Vivo — feche a batida MIT atual (MONTAR → RODAR → EXPLICAR quando aparecer), depois Avançar; chips trancados ficam trancados por um motivo.",
  "spine.labPathSupport": "FAQ de Suporte · caminho de lab no Dispositivo Vivo",
  "studio.fsmPhotoBlurb":
    "Lei: import de foto de FSM vira bolhas+tabela no Dispositivo Vivo; portas saem para você. Sua foto de FSM Logisim 2014 → bolhas + tabela aqui, portas emitidas para você. Import travou? FAQ de Suporte → logisim.",
  "pause.tipBlurb":
    "Retome → Preveja → ligue → Teste → Make Chip quando a lei for reutilizável. Ajustes tem o FAQ de Suporte para softlocks. O Dispositivo Vivo continua a verdade da lâmpada.",
  "pause.tipSupport": "FAQ de Suporte · menu de pausa no Dispositivo Vivo",
  "quiz.supportTipBlurb":
    "Lei: o FAQ cobre retentativas de exame e honestidade MIT. Início → FAQ de Suporte (#support) cobre retentativas de exame, travas e honestidade MIT — labs do Dispositivo Vivo ficam abertos após falha.",
  "exam.delayedTipBlurb":
    "Lei: maestria espera de propósito — não FOMO; continue construindo labs. Maestria estilo MIT espera de propósito — não FOMO. Continue construindo labs do Dispositivo Vivo; a checagem atrasada volta depois. FAQ de Suporte · exam.",
  "exam.delayedSupport": "Abrir ajuda da revisão adiada",
  "coach.placeSeed":
    "Lei: Prever justo precisa da semente. Coloque a semente do lab para Prever → Testar ser justo no Dispositivo Vivo. Depois ainda dá para remontar do zero.",
  "status.seedApplyFailed":
    "Lei: falha ao aplicar semente — Restaurar placa inicial ou FAQ de Suporte. Não foi possível aplicar a placa inicial do lab no Dispositivo Vivo — tente Restaurar placa inicial ou FAQ de Suporte.",
  "coach.seed100": "Placa inicial 100 · Dispositivo Vivo",
  "status.needLabelsSeed":
    "Lei: precisa de rótulos — restaurar placa inicial. Precisa de {labels} — restaurar placa inicial · esqueleto do Dispositivo Vivo.",
  "status.noSeedModule":
    "Lei: semente/seed ausente abre miolo do módulo na hierarquia do Dispositivo Vivo. Sem semente (seed) para este módulo · abra o miolo na hierarquia do Dispositivo Vivo.",
  "status.codeMissingSeed":
    "Lei: bloco CODE ausente precisa restaurar semente no Dispositivo Vivo. Bloco CODE ausente — restaure a semente · o Dispositivo Vivo precisa do esqueleto.",
  "status.plaMissingSeed":
    "Lei: PLA CODE ausente precisa restaurar semente no Dispositivo Vivo. Bloco PLA CODE ausente — restaure a semente · o Dispositivo Vivo precisa do esqueleto.",
  "empty.newBoardBody":
    "Escolha uma peça, clique na placa para colocar, ligue os pinos, Preveja e Teste.",
  "empty.boardSupport": "Abrir ajuda para placa vazia",
  "empty.newBoardWire": "Ligue um pino de saída a um pino de entrada.",
  "coach.placeStarter": "Coloque a placa inicial para começar esta missão.",
  "coach.seedRescueSupport":
    "Lei: resgate de placa vazia aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · resgate de placa vazia no Dispositivo Vivo.",
  "coach.buildRescueSupport":
    "Lei: resgate de construção aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · resgate de construção no Dispositivo Vivo.",
  "coach.details": "Mostrar detalhes",
  "coach.wireBridgeSupport":
    "Lei: resgate de ponte de fio aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · resgate de ponte de fio no Dispositivo Vivo.",
  "cta.placeStarter": "Inserir circuito inicial",
  "coach.boardEmpty":
    "Restaure a placa inicial, depois use o coach para ligar e testar no Dispositivo Vivo.",
  "project.missingLocalBody":
    "Este projeto não está no armazenamento local. Progresso é local no aparelho — restaure um backup JSON se trocou de perfil. O eixo do Dispositivo Vivo vive no backup.",
  "spine.tipBlurb":
    "Lei: Conclua chips obrigatórios no caminho do Dispositivo Vivo. Chips trancados ficam trancados por um motivo — termine o gate antes do próximo estágio.",
  "spine.tipSupport": "FAQ de Suporte · eixo curricular no Dispositivo Vivo",
  "mission.blueprintHelp":
    "Lei: escreva notas que provam que você dona a ideia estática. Escreva as notas de ensino que provam que você dona esta ideia estática, depois envie. O próximo lab vivo devolve as lâmpadas ao Dispositivo Vivo.",
  "mission.blueprintSupport":
    "Lei: mesa Blueprint é profundidade oral de ferramenta fechada no Dispositivo Vivo. FAQ de Suporte · mesa Blueprint no Dispositivo Vivo.",
  "status.labBoardColon":
    "Lei: título da placa lab é a checagem honesta atual. Placa lab: {title} · Dispositivo Vivo.",
  "settings.mute":
    "Lei: silenciar sino de conclusão; lâmpadas ainda provam. Silenciar sino de conclusão (biblioteca / sala de exame) · lâmpadas do Dispositivo Vivo ainda provam o circuito.",
  "settings.unmuteChime":
    "Lei: reativar sino de conclusão; lâmpadas ainda acendem. Reativar sino de conclusão · o Dispositivo Vivo ainda acende.",
  "settings.muteChime":
    "Lei: silenciar sino de conclusão; lâmpadas ainda acendem. Silenciar sino de conclusão · o Dispositivo Vivo ainda acende.",
  "mission.blueprintPromptLabel": "Prompt da revisão · Dispositivo Vivo",
  "path.archHeader":
    "Lei: caminho de arquitetura aprofunda labs da fábrica do Dispositivo Vivo. Caminho de arquitetura · fábrica do Dispositivo Vivo.",
  "lock.clearStageFirst":
    "Lei: conclua o estágio {n} ({title}) primeiro no Dispositivo Vivo antes deste lab destrancar.",
  "analytics.empty":
    "Lei: ainda sem eventos — coloque uma porta ou limpe uma missão nas lâmpadas. Ainda sem eventos do studio — coloque uma porta ou limpe uma missão no Dispositivo Vivo, depois Atualizar.",
  "status.noFurtherMissions":
    "Nenhuma nova lição está disponível ainda. Continue criando ou escolha outro desafio.",
  "path.staticTip":
    "Lei: limpe uma cápsula estática antes de um caminho duro. Dica: limpe uma cápsula estática (OR de esqueleto, Tensão ou revisão Gate 1) antes de um caminho duro — isso aquece o músculo de ferramenta fechada. Demanda opcional do Dispositivo Vivo é quando você quer pressão, não timer de falha. O Dispositivo Vivo volta após Enviar. FAQ de Suporte · escolha de caminho.",
  "home.pathDelayedTip":
    "Lei: caminho atrasado é recuperação após espaçamento — não timer de decoreba. Caminho atrasado = recuperação do Dispositivo Vivo pós-estágio. Abra só quando o timer estiver verde — decorar o coach primeiro falha o ponto. FAQ de Suporte · exame.",
  "home.pathDelayedTipSupport":
    "Lei: quiz de caminho atrasado é transferência espaçada no Dispositivo Vivo. FAQ de Suporte · caminho atrasado no Dispositivo Vivo.",
  "quiz.modePathGoal":
    "Lei: checagem de caminho pós-estágio — Dispositivo Vivo offline de propósito. Checagem de caminho pós-estágio · Dispositivo Vivo offline de propósito.",
  "home.pathDelayed":
    "Lei: transferência atrasada de caminho é offline de ferramenta fechada. Transferência atrasada de caminho · Dispositivo Vivo offline na ferramenta fechada.",
  "coach.domain.path": "Caminho",
  "coach.sec.pathSynth":
    "Lei: síntese de caminho une ALU timing hazards no tecido. Síntese de caminho · Dispositivo Vivo.",
  "syllabus.pathNamed":
    "Lei: horas do caminho após o cert são estimativa, não timer de falha. Caminho {id} ~{h}h interno após o cert · Dispositivo Vivo.",
  "toast.unlockedPath":
    "Lei: caminho desbloqueado continua profundidade da fábrica — lâmpadas ainda decidem. Caminho desbloqueado · a fábrica do Dispositivo Vivo continua (FAQ de Suporte → escolha de caminho).",
  "toast.factoryPathUnlocked": "Caminho de fábrica desbloqueado",
  "toast.raiseDemandChallenge": "Aumente a demanda quando quiser um desafio de throughput",
  "rail.pathDelayedReady":
    "Lei: recuperação atrasada é ferramenta fechada após o espaçamento. Transferência de caminho pronta — bateria de ferramenta fechada após espaçamento de estágio (recuperação atrasada MIT). Labs do Dispositivo Vivo ficam abertos para reconstruir.",
  "rail.labPath": "Lei: caminho do lab é o eixo no tecido. Caminho do lab · Dispositivo Vivo.",
  "rail.labBeat":
    "Lei: batida de lab é a checagem honesta atual. Batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "rail.labBoss": "Chefe · Dispositivo Vivo:",
  "rail.continueLab":
    "Lei: continue o lab em lâmpadas honestas. Continuar lab no Dispositivo Vivo:",
  "rail.continueBeat":
    "Lei: continue a batida quando pronto. Batida {beat}/{beats}{theme} · Dispositivo Vivo.",
  "status.timedPathOff":
    "Lei: caminho cronometrado off assenta o tecido na hora — não é timer de falha. Caminho cronometrado off — o Dispositivo Vivo assenta na hora.",
  "path.section":
    "Lei: seção de caminho é profundidade do eixo no tecido. Caminho · eixo do Dispositivo Vivo.",
  "path.hardnessAria": "Dificuldade {n} de 5 · Dispositivo Vivo",
  "exam.resultPassBlurb":
    "Lei: re-lab espaçado vence um exame sortudo; caminhos liberam pelo cert de lab. Refaça um lab fraco depois no Dispositivo Vivo. Prática espaçada vence um exame sortudo. Caminhos liberam pelo cert de lab. FAQ de Suporte → escolha de caminho.",
  "exam.certDonePath":
    "Lei: cert feito libera profundidade ALU/timing/ISA nas lâmpadas. Cert feito — escolha um caminho ou ofício lógico para liberar labs de ALU, timing e ISA no Dispositivo Vivo. FAQ de Suporte → escolha de caminho.",
  "path.certDonePick":
    "Lei: cert abre histórias mais profundas; a fábrica continua. Cert feita — escolha um caminho para destravar ALU, timing e histórias de máquina. Dispositivo Vivo + Make Chip ficam. FAQ de Suporte · escolha de caminho.",
  "home.certified":
    "Lei: certificado libera caminhos de arquitetura — loop da fábrica fica aberto. Certificado — caminhos de arquitetura desbloqueados. O loop da fábrica do Dispositivo Vivo fica aberto (FAQ de Suporte → escolha de caminho).",
  "toast.pathChoiceGoal":
    "Lei: cert completo — escolha profundidade; o loop da fábrica ainda roda. Cert completo — escolha um eixo de profundidade; o loop da fábrica do Dispositivo Vivo ainda roda (FAQ de Suporte → escolha de caminho).",
  "exam.resultPassGoal":
    "Lei: selo conquistado — mantenha a recuperação quente; lâmpadas ainda são a checagem honesta. Selo conquistado — mantenha a recuperação quente · labs do Dispositivo Vivo ainda são a checagem honesta (FAQ de Suporte → exam).",
  "confirm.resetProgressApp":
    "O FAQ de Suporte está aberto acima. Zerar progresso de missões, caminho da campanha, prova e conquistas neste dispositivo? Arquivos do projeto do Dispositivo Vivo ficam no disco.",
  "home.supportBlurb":
    "Lei: o FAQ cobre da trava ao Make Chip. Trava, Estrutura de teste, exame, Deck, Dispositivo Vivo / demanda / Make Chip, paredes de hierarquia, IA, Logisim — abra o FAQ de Suporte a qualquer hora.",
  "pred.y_0_if_a_b_op_0_xor_path": "Y=0 se A=B=OP=0 (caminho XOR)",
  "status.openedPath":
    "Lei: caminho aberto é o eixo no tecido. Aberto {path} · eixo do Dispositivo Vivo.",
  "status.pathLab":
    "Lei: lab de caminho é a checagem honesta atual. {path} — Aula {n}: {lab} · Dispositivo Vivo.",
  "home.pathStatusLine":
    "Lei: status do caminho é profundidade da fábrica em lâmpadas honestas. {path} · {diff} · fábrica do Dispositivo Vivo.",
  "settings.deckTipBlurb":
    "Lei: layout Deck levanta alvos; mudo e reduzir movimento ficam opcionais. Layout Deck levanta o cromo inferior. Mudo para o sino de conclusão. Reduzir movimento mata grandes transições. Loop do Dispositivo Vivo igual — FAQ de Suporte → Deck.",
  "settings.deckTipSupport":
    "Lei: conforto Deck é chrome — mesmas leis digitais no Dispositivo Vivo. FAQ de Suporte · conforto Deck no Dispositivo Vivo.",
  "quiz.modeHeldoutGoal":
    "Lei: a revisão independente separa transferência da prática guiada. Responda a perguntas novas sem a placa e use o feedback final para corrigir lacunas.",
  "quiz.heldoutTitle": "Revisão independente",
  "quiz.pathTitle": "Transferência de caminho",
  "quiz.heldoutNote":
    "Lei: perguntas independentes ficam separadas das missões. Estas perguntas aparecem apenas nesta revisão, com a placa oculta até o final.",
  "quiz.autogradeNote":
    "Lei: auto-nota é prática por palavras-chave — não é nota de exame proctorado. A auto-nota casa frases-chave para feedback de prática · labs do Dispositivo Vivo continuam o caminho honesto.",
  "quiz.autogradeNoteHeldout":
    "Lei: a revisão independente usa uma rubrica de frases, não correção humana. Escreva explicações completas; o feedback automático aparece somente depois do envio.",
  "home.heldOutForm": "Revisão independente · perguntas novas",
  "quiz.delayedSpacing":
    "Lei: a revisão espaçada começa depois de um intervalo de estudo. Esta revisão fica disponível cerca de 12 horas após a certificação e continua aberta; os labs ficam disponíveis para praticar.",
  "status.timedPathOn":
    "Lei: caminho temporizado espera delayPs da porta antes de assentar. Caminho temporizado on — o Dispositivo Vivo espera delayPs da porta.",
  "settings.studioTipBlurb":
    "Lei: limpo/desempenho são cromo, não currículo. Limpo esconde cromo. Desempenho reduz efeitos no Deck. Ficar no clear mantém a placa após uma vitória para inspecionar lâmpadas do Dispositivo Vivo e selos Make Chip. FAQ de Suporte se o cromo confundir.",
  "settings.studioTipSupport":
    "Lei: modos do studio servem sessões longas no Dispositivo Vivo. FAQ de Suporte · modos do studio no Dispositivo Vivo.",
  "chrome.circuitStudio": `${playerBrand("pt-BR").name} · Dispositivo Vivo`,
  "chrome.clearDiff": "Limpar diferença · Dispositivo Vivo",
  "coach.clickToPlace":
    "Lei: clique no tecido para colocar a peça armada. Clique para colocar no tecido do Dispositivo Vivo.",
  "coach.firstHourRescue":
    "Lei: resgate da primeira hora é Suporte, não pânico de reinício. Resgate da primeira hora · Dispositivo Vivo · FAQ de Suporte.",
  "coach.stepTest":
    "Lei: Teste estrutura fecha o loop de honestidade. 3. Teste a estrutura · Dispositivo Vivo.",
  "status.foundryFloorOpen":
    "Lei: o chão é inventário + carimbos para largura sob demanda. Chão de chips aberto — chips selados caem aqui como inventário + carimbos para demanda do Dispositivo Vivo.",
  "status.foundryFloorFail":
    "Lei: piso do chip precisa de uma placa do Dispositivo Vivo primeiro. Não foi possível abrir o piso do chip — crie um circuito do projeto primeiro · o Dispositivo Vivo precisa de uma placa.",
  "status.foundryFloorBtn": "Piso de chips · foundry do Dispositivo Vivo",
  "lens.power.legend":
    "Energia de comutação / redes quentes — atividade dinâmica, não pontos de “1” estático.",
  "status.edgeTickBtn": "Iniciar novo traçado",
  "coach.reset": "Reiniciar · Dispositivo Vivo",
  "coach.reset0": "Reiniciar 0 · Dispositivo Vivo",
  "coach.fire": "DISPARAR · Dispositivo Vivo",
  "settings.softlockTipBlurb":
    "Lei: exporte antes do reinício de trava. Exporte um backup primeiro. Reinício de trava limpa progresso de missão/campanha neste aparelho para você retomar a batida de lab MIT. Circuitos salvos do Dispositivo Vivo ficam. FAQ de Suporte primeiro.",
  "settings.softlockTipSupport":
    "Lei: escape de trava é resgate de último caso no Dispositivo Vivo após exportar backup. FAQ de Suporte · escape de trava reabre labs vivos mais densos e eletivas de especialidade no Dispositivo Vivo.",
  "status.focusAuto": "Ajuste auto · Dispositivo Vivo",
  "home.eyebrow":
    "Lei: lâmpadas local primeiro do CMOS às CPUs. Do CMOS às CPUs · Dispositivo Vivo local primeiro.",
  "share.localFirst":
    "Lei: exportações baixam aqui — sem galeria na nuvem silenciosa. Local primeiro: exportações baixam neste aparelho. Ainda sem galeria na nuvem — perfeito para labs offline no Deck. Progresso do Dispositivo Vivo fica local.",
  "share.tipGoal":
    "Lei: compartilhar é prova local primeiro do Dispositivo Vivo. Compartilhar é local primeiro · prova do Dispositivo Vivo.",
  "home.crashTip":
    "Dispense o aviso se a placa recarregar; reinicie a certificação só se a ajuda de recuperação falhar.",
  "home.crashTipSupport": "Abrir ajuda de recuperação",
  "project.crashTip":
    "Falha local — o estado da placa ainda pode estar no armazenamento. Tente de novo no Dispositivo Vivo primeiro. Reinício por softlock é último recurso; FAQ de Suporte no Início (#support), depois exporte backup quando o Studio abrir.",
  "project.crashSupport": "FAQ de Suporte · crash do studio no Dispositivo Vivo",
  "home.backupBlurb":
    "Lei: progresso local primeiro, exporte antes de trocar. Progresso do Dispositivo Vivo fica neste aparelho (sem nuvem ainda). Exporte antes de trocar de máquina — ou reinicie se um lab travar. FAQ de Suporte → progresso.",
  "settings.privacyTip":
    "Lei: privacidade local primeiro neste aparelho. Privacidade local primeiro: telemetria do Dispositivo Vivo fica no aparelho. Reinício de progresso é permanente neste perfil — FAQ de Suporte → progresso antes de apagar.",
  "settings.privacySupport":
    "Lei: limpeza de privacidade é local-primeiro — exporte backup antes no Dispositivo Vivo. FAQ de Suporte · limpeza de privacidade no Dispositivo Vivo.",
  "app.crashBody":
    "Seus circuitos salvos ainda devem estar aqui. Tente novamente ou volte para projetos. Erro: {msg}",
  "app.crashHome": "Ir para projetos",
  "welcome.browse": "Explorar o Início",
  "status.resetProgressSoft":
    "Lei: escape de trava/softlock reinicia o eixo depois de exportar backup. Reiniciar progresso (escape de trava/softlock) · o eixo do Dispositivo Vivo reinicia · o FAQ de Suporte tem mais resgates.",
  "hud.nets": "Redes",
  "coach.tab.run": "Rodar",
  "cta.backHome":
    "Lei: voltar ao início mantém o progresso do eixo do Dispositivo Vivo. Voltar ao início · eixo do Dispositivo Vivo.",
  "cta.quitHome": "Sair do editor",
  "cta.quitHomeEllipsis": "Voltar aos projetos…",
  "cta.quitHomeConfirm": "Sair do editor? Seu trabalho salvo permanece neste dispositivo.",
  "assess.backHome": "Voltar ao Início",
  "status.coreLabPassPid":
    "Lei: OK é verdade do programa nas lâmpadas. Lab central OK · {pid} · o Dispositivo Vivo segurou o programa.",
  "core.passRegs":
    "Lei: OK significa que os x-regs batem nas lâmpadas. OK · x-regs batem · CPI {cpi} · banco de regs do Dispositivo Vivo honesto.",
  "arch.help":
    "Lei: folhas multi-ISA são de primeira classe; o Core executa. Lab multi-ISA no Dispositivo Vivo: RISC-V, ARM, x86, LC-3, Beta. Folhas planas são de primeira classe. O Lab central ainda roda nas lâmpadas.",
  "core.title":
    "Lei: Lab central é RV32I mini nas lâmpadas. Lab central · RV32I mini · Dispositivo Vivo.",
  "status.coreLabExpectFailed":
    "Lei: erro de x5 é verdade das lâmpadas no datapath. Expect do Lab central falhou · caminho do Dispositivo Vivo ou erro de x5 — abra a aba Arq → Lab central.",
  "core.failRegs":
    "Lei: erro de registrador é verdade das lâmpadas no RF. FALHOU · {detail} · erro de registrador no Dispositivo Vivo.",
  "status.coreLabRunFailed":
    "Lei: expect do Lab central falhou — abra o caminho, não o toast. Execução do Lab central falhou no expect — abra a aba Arq → Lab central · confira o caminho do Dispositivo Vivo.",
  "arch.status":
    "Lei: bancada de arq é fábricas e Lab central nas lâmpadas. Bancada de arquitetura no Dispositivo Vivo — fábricas e Lab central.",
  "clear.reviewBoard":
    "Lei: revise as lâmpadas antes do caminho à frente. Revise as lâmpadas do Dispositivo Vivo ou abra Missão para o caminho à frente.",
  "cta.openQuestHint":
    "Lei: dica da Missão é coach — lâmpadas ainda decidem. Abrir dica da Missão · coach do Dispositivo Vivo.",
  "cta.openQuestLock":
    "Lei: trave a previsão antes de Testar — o Dispositivo Vivo espelha depois. Abrir Missão · trave a previsão · o Dispositivo Vivo espelha depois do Teste.",
  "cta.openCmosForge":
    "Lei: profundidade CMOS está dentro da peça — clique duplo em NOT. Abrir profundidade CMOS · clique duplo em NOT no Dispositivo Vivo.",
  "cta.offlineBackup": "Backup local · Ajustes do Dispositivo Vivo",
  "cta.writeInQuest": "Escrever na Missão",
  "empty.thinkingBody":
    "Lei: a sim está pausada para você raciocinar primeiro — abra a Missão para escrever seu plano e rode no Dispositivo Vivo ao retomar.",
  "fail.openQuestLock":
    "Lei: a previsão é o commit. Abrir Missão · travar previsão · o Dispositivo Vivo espelha.",
  "fail.supportFaq": "FAQ de Suporte · recuperação no Dispositivo Vivo",
  "fail.predictNext":
    "Lei: Prever → Teste estrutura. Trave a previsão na Missão, depois Teste estrutura — o Dispositivo Vivo mostra lâmpadas de acerto/erro.",
  "path.shapez":
    "Lei: eixo cedo compartilhado; agora escolha a história da máquina — lâmpadas ainda decidem. Como shapez2 depois do tutorial: o eixo cedo era compartilhado. Agora escolha uma história de máquina — o Dispositivo Vivo ainda aplica física. FAQ de Suporte → escolha de caminho.",
  "rail.backToQuest":
    "Lei: voltar à Missão mantém o caminho. Voltar à Missão · caminho do Dispositivo Vivo.",
  "rail.placeTrafficFsm":
    "Lei: FSM de tráfego mostra lâmpadas de estado. Coloque fábrica FSM de tráfego · o Dispositivo Vivo mostra lâmpadas de estado.",
  "research.lockTipBlurb":
    "Exige pesquisa anterior. O eixo limita a profundidade para as fábricas do Dispositivo Vivo ficarem honestas.",
  "research.lockSupport": "FAQ de Suporte · trava de pesquisa no Dispositivo Vivo",
  "research.requiresTitle": "Exige {list} · eixo do Dispositivo Vivo",
  "research.earlier": "pesquisa anterior",
  "research.tip":
    "Pesquisa gasta estrelas para liberar fábricas. Nós travados pedem pré-requisitos — passe o cursor nos chips apagados para o porquê. O Dispositivo Vivo ainda roda a física.",
  "research.supportFaq": "FAQ de Suporte · eixo de pesquisa no Dispositivo Vivo",
  "spine.nextExplainTip":
    "Lei: próximo é EXPLICAR — abra notas Missão / esqueleto. Só fiação não fecha o lab inteiro no Dispositivo Vivo.",
  "status.connectedMatches":
    "Lei: bata, trave a previsão, depois Teste. Conectado · circuito bate — trave a previsão na Missão, depois Teste estrutura. Lâmpadas do Dispositivo Vivo concordam.",
  "status.questArchCards":
    "Lei: cards de arquitetura ainda rodam a fábrica em cada ISA. Missão → cards de caminho de arquitetura · fábrica do Dispositivo Vivo em cada ISA.",
  "status.questPickY":
    "Lei: escolha o estímulo, trave a previsão, depois Teste. Missão → escolha Y no primeiro estímulo, depois Travar previsão — o Dispositivo Vivo espelha após o Teste.",
  "status.questReviewSubmit":
    "Lei: revise notas, depois Enviar estático — lâmpadas ficam apagadas. Missão — revise notas de ensino, depois Enviar resposta estática · o Dispositivo Vivo fica apagado até sair.",
  "stuck.failNext":
    "Lei: volte da lâmpada errada. Veja as lâmpadas do Dispositivo Vivo, pergunte Por quê? na rede ruim, Restaurar placa inicial, abra o coach da Missão, ou FAQ de Suporte.",
  "stuck.openQuest":
    "Lei: abra Missão para o coach quando travar — lâmpadas ainda decidem. Abrir Missão · coach do Dispositivo Vivo.",
  "stuck.predictNext":
    "Lei: o coach trava a previsão, depois monta. Use o coach central (trava previsão + monta), abra a Missão, depois veja o Dispositivo Vivo bater com a previsão.",
  "tab.arch": "Arq",
  "tab.quest": "Missão",
  "rail.cpuFactories":
    "Lei: fábricas de CPU são trabalho de datapath nas lâmpadas. Fábricas de CPU · datapath do Dispositivo Vivo.",
  "status.stampDone":
    "Lei: depois do carimbo, ligue portas para as lâmpadas acenderem. Carimbou {n}× no tecido do Dispositivo Vivo — ferramenta Fio armada; ligue portas, depois demanda opcional.",
  "status.stampPartial":
    "Lei: carimbo parcial é progresso — ligue o que já tem. Carimbou {n}/{need}× — continue colocando ou ligue o que já tem no Dispositivo Vivo.",
  "cta.continueBoolean": "Continuar · Ofício lógico · Dispositivo Vivo",
  "cta.continueBooleanRec": "Continuar · Ofício lógico (recomendado) · Dispositivo Vivo",
  "cta.seeAllPaths":
    "Lei: todos os caminhos são escolhas de profundidade da fábrica em lâmpadas honestas. Ver todos os caminhos na Missão · fábrica do Dispositivo Vivo.",
  "dock.clearedPathTip":
    "Lei: eixo de cert feito — escolha profundidade; lâmpadas ainda decidem. Eixo de cert feito — escolha Ofício lógico ou abra Missão para profundidade CPU/HDL/silício no Dispositivo Vivo. Seletor de demanda opcional é quando você quer pressão, não timer de falha. FAQ de Suporte · escolha de caminho.",
  "dock.primaryNextSupport":
    "Lei: próximo passo mantém o ritmo do Dispositivo Vivo. FAQ de Suporte · próximo passo no Dispositivo Vivo.",
  "mission.fillFirstRow":
    "Lei: bits esperados vêm após um check falho. Preencha bits esperados da primeira linha (após check falho) — bata com as lâmpadas do Dispositivo Vivo.",
  "rail.unlockStage1Mit":
    "Lei: Estágio 1 ofício booleano é o continue padrão MIT. Destravar labs do Estágio 1 — ofício booleano é o continue padrão MIT no Dispositivo Vivo.",
  "research.factoryPreview": "Prévia de fábrica · pesquisa {name} · tecido do Dispositivo Vivo",
  "research.factoryPreviewRec":
    "Prévia de fábrica · pesquisa recomendada · tecido do Dispositivo Vivo",
  "status.kmapTransfer":
    "Lei: grupos de K-map ainda precisam provar Y nas lâmpadas. Transferência K-map ok — Estágio 1 continua · prove Y nas lâmpadas do Dispositivo Vivo.",
  "status.pathChosen":
    "Lei: escolha de caminho ainda começa no eixo. Caminho escolhido — abra o Estágio 1 na Missão · eixo do Dispositivo Vivo primeiro.",
  "status.pathLogicCraft":
    "Lei: Ofício lógico mantém Boolean Estágio 1 e fábrica. Caminho: Ofício lógico — Estágio 1 ofício booleano · Dispositivo Vivo + Make Chip ficam on.",
  "status.progressResetQuest":
    "Lei: reset de progresso reinicia o eixo após recarregar. Progresso resetado — recarregue para atualizar o estado da Missão · o eixo do Dispositivo Vivo reinicia.",
  "syllabus.week4Title":
    "Lei: semana 4 é caminho de dados + prontidão de exame no tecido. Caminho de dados + exame · Dispositivo Vivo.",
  "toast.pathChoiceBlurb":
    "Lei: caminho é profundidade; ofício booleano fica nas lâmpadas. Ofício lógico mantém profundidade Boolean/ALU no Dispositivo Vivo. Abra a Missão para CPU, HDL e histórias de silício. FAQ de Suporte · escolha de caminho.",
  "toast.pathChoiceSupport":
    "Lei: escolha de caminho é profundidade, não parede. FAQ de Suporte · escolha de caminho no Dispositivo Vivo.",
  "track.run": "Lei: trilha · RODAR (lab central) · execução no Dispositivo Vivo.",
  "home.climbLabs":
    "Lei: subir labs é boolean→seq→largura→estrutura→RV→pipe nas lâmpadas — eletivas CMOS/hazard/barramento/Mealy/preditor no caminho. Certifique a primeira hora, depois suba seis labs — boolean → sequencial → largura → estrutura → RV → pipe · eixo do Dispositivo Vivo.",
  "home.beatsComplete": "{n} batidas concluídas · Dispositivo Vivo",
  "home.beatsAhead":
    "Lei: batidas à frente são currículo restante. {n} batidas MIT{theme} · Dispositivo Vivo.",
  "core.modeSingle":
    "Lei: ciclo único CPI≈1 nas lâmpadas. Ciclo único · CPI≈1 no Dispositivo Vivo.",
  "cta.nestRv32i":
    "Lei: aninhe no ciclo único RV32I no eixo do Dispositivo Vivo. Aninhar no ciclo único RV32I · eixo do Dispositivo Vivo.",
  "lock.finishGate1":
    "Lei: feche a certificação Gate-1 antes deste estágio lab no Dispositivo Vivo.",
  "status.bossNotesIncomplete":
    "Lei: termine as notas de ensino antes de Enviar — tecido fica escuro. Notas do chefe incompletas ({n} acertos) · termine as notas de ensino antes de Enviar · o Dispositivo Vivo ainda escuro de propósito.",
  "status.bossStaticDeskMissing":
    "Lei: mesa estática do chefe precisa do Blueprint Desk — tecido fica escuro aqui. Mesa estática do chefe ausente · abra o Blueprint Desk · o Dispositivo Vivo fica escuro aqui.",
  "status.bossStaticNotes":
    "Lei: chefe final estático é mesa escura de ferramenta fechada de propósito — notas de ensino depois Enviar. CHEFE FINAL ESTÁTICO — notas de ensino prontas, depois Enviar · o Dispositivo Vivo fica escuro de propósito.",
  "status.coreLabPassCpi":
    "Lei: CPI é precificado depois que o programa segurou. Lab central OK · x5={x5} · CPI {cpi} — final da cert… o Dispositivo Vivo segurou o programa.",
  "status.coreLabPassX5":
    "Lei: OK significa que o programa segurou nas lâmpadas. Lab central OK · x5={x5} — final da cert… o Dispositivo Vivo segurou o programa.",
  "status.gate1BossCleared":
    "Lei: limpar o chefe devolve as lâmpadas ao eixo. Chefe Gate-1 limpo — cert pós-chefe continua · lâmpadas do Dispositivo Vivo de volta no eixo.",
  "status.setupHoldPass":
    "Lei: setup/hold ok significa bordas de captura honestas. Transferência setup/hold ok — chefe UART em seguida · o Dispositivo Vivo ainda mostra bordas de captura.",
  "status.staticFinaleQuest":
    "Lei: chefe estático é revisão de projeto na Missão offline. FINAL ESTÁTICO — envie a revisão de projeto na Missão para fechar o chefe · Dispositivo Vivo offline até sair.",
  "status.staticFinaleSubmit":
    "Lei: final estático é ferramenta fechada — lâmpadas apagadas até sair. FINAL ESTÁTICO — envie a revisão de projeto na Missão sem simulação · o Dispositivo Vivo fica apagado até sair.",
  "arch.tipBlurb":
    "Lei: Monte fios, rode um programa, explique o encoding. Monte os fios do caminho de dados no Dispositivo Vivo, rode um programa do lab Core, explique o encoding. FAQ de Suporte se travar.",
  "arch.supportFaq": "FAQ de Suporte · aba Arch no Dispositivo Vivo",
  "coach.gate1Boss":
    "Lei: NAND = NOT(A∧B). NAND vivo primeiro (tabela-verdade no Dispositivo Vivo), depois final estático na Mesa de esqueleto da Missão.",
  "core.stalls": " · pausas {n}",
  "mission.blueprintDesk": "Mesa de esqueleto · Dispositivo Vivo",
  "status.blueprintDeskOffline":
    "Lei: mesa de ferramenta fechada fica apagada de propósito. Mesa de esqueleto — sim e valores ao vivo offline · o Dispositivo Vivo fica apagado de propósito.",
  "status.livingHalfCleared":
    "Lei: metade viva limpa libera FINAL ESTÁTICO — tecido escurece para notas. Metade viva limpa — FINAL ESTÁTICO desbloqueado no Blueprint Desk · o Dispositivo Vivo escurece para notas de propósito.",
  "coach.forwarding":
    "Lei: valor de estágio posterior pode contornar a espera do banco de regs. O mux de Encaminhamento nomeia caminhos EX/MEM→EX; load-use ainda precisa de bolha de pausa no Dispositivo Vivo.",
  "coach.rvBody":
    "Lei: decode → montar → explicar controle → resumir. Coach RV — a placa deve executar uma fatia real no Dispositivo Vivo, não uma captura de tela.",
  "core.stallMark": " · pausa",
  "home.feat2b":
    "Lei: sele uma vez, carimbe largura. Make Chip numa região comprovada vira chip reutilizável, carimbe instâncias no Dispositivo Vivo, abra qualquer nível de abstração.",
  "settings.cleanMode":
    "Lei: modo limpo esconde trilhos; lâmpadas ainda provam. Modo limpo de captura (esconder trilhos) · lâmpadas do Dispositivo Vivo ainda provam o circuito.",
  "status.aiDisabledHardline":
    "Lei: rígido desliga a IA — Prever e Por quê? ficam. Caminho rígido — agente de IA off. Preveja, construa e use Por quê? no Dispositivo Vivo.",
  "status.assist.hardlineLiving":
    "Lei: rígido = Prever primeiro. Dispositivo Vivo rígido — Prever antes de Testar; assistência mínima.",
  "status.cycleDifficultyTip":
    "Lei: rígido é Prever primeiro; demanda é honestidade opcional. Ciclar dificuldade do caminho (gentil → padrão → rígido). Rígido é Prever primeiro; demanda do Dispositivo Vivo é honestidade opcional, não FOMO.",
  "coach.demoRise": "Exemplo · borda de subida · Dispositivo Vivo",
  "coach.demoShift": "Exemplo · <<1 · Dispositivo Vivo",
  "coach.nextDemo": "Próx. exemplo · Dispositivo Vivo",
  "coach.nextHazard":
    "Lei: próximo risco — nomeie antes de precificar. Próximo risco · Dispositivo Vivo.",
  "coach.pipeBody":
    "Lei: nomeie o risco, coloque preço em CPI, depois defenda o caminho. Coach de pipeline — velocidade sem contabilidade falha no Dispositivo Vivo.",
  "coach.pipeTitle":
    "Lei: riscos custam bolhas; CPI = ciclos médios por instrução. Pressão de fábrica do pipeline ainda recompensa fatias Make Chip limpas no Dispositivo Vivo.",
  "core.cyclesLine":
    "Lei: CPI/IPC precificam o programa nas lâmpadas. Ciclos {cycles} · inst {inst} · CPI {cpi} · IPC {ipc} · Dispositivo Vivo.",
  "core.ranNoExpect":
    "Lei: rodou sem tabela expect — CPI ainda é precificado. Rodou no Dispositivo Vivo · CPI {cpi} (sem tabela expect neste exemplo).",
  "core.runTip":
    "Lei: RUN prova o programa, não que você inventou uma CPU. Trilha RUN: passar um exemplo prova o programa no Dispositivo Vivo, não que você inventou uma CPU. Monte fios primeiro; explique o encoding depois.",
  "core.labSupport": "FAQ de Suporte · Lab central no Dispositivo Vivo",
  "home.feat1b":
    "Lei: Seletor de demanda é pressão opcional de vazão no Dispositivo Vivo — não barras de XP. Pressão de vazão de um display real no Seletor de demanda — não barras de XP. Acerte primeiro, depois Fluindo e Vazio no tecido do Dispositivo Vivo.",
  "status.factoryCpi":
    "Lei: CPI/IPC da fábrica precificam o programa nas lâmpadas. Fábrica · {isa} · {cpi} · IPC≈{ipc} · Dispositivo Vivo.",
  "syllabus.week4Focus":
    "Lei: semana 4 precifica riscos de ALU, depois reconstrói. ALU, riscos, mapa ciclo único, prova reservada · reconstruir no Dispositivo Vivo depois.",
  "width.tipBlurb":
    "Lei: sele uma fatia de bit, carimbe largura, encadeie o carry. Parede de largura — Make Chip uma fatia de bit, carimbe largura, depois encadeie o carry no Dispositivo Vivo. FAQ de Suporte · hierarquia.",
  "status.widthOpen":
    "Lei: lab de largura sela um bit-slice e carimba. Lab de largura: {title} · Make Chip um bit-slice, carimbe largura, encadeie o carry — o Dispositivo Vivo checa a cadeia.",
  "status.pipeOpen":
    "Lei: nomeie o risco, precifique bolhas de CPI. Lab de pipe: {title} · nomeie o risco, precifique bolhas de CPI — a faixa do coach do Dispositivo Vivo é o instrumento.",
  "status.cacheOpen":
    "Lei: lab de cache é tag+valid, HIT/MISS, AMAT nas lâmpadas. Lab de cache: {title} · tag+valid, HIT/MISS, AMAT — o coach do Dispositivo Vivo é o instrumento.",
  "status.datapathOpen":
    "Lei: caminho ciclo único é IF→ID→EX→MEM→WB; nomeie o caminho longo. Lab de datapath: {title} · IF→ID→EX→MEM→WB num ciclo — o coach do Dispositivo Vivo nomeia o caminho longo.",
  "status.handshakeOpen":
    "Lei: valid∧ready dispara o batimento de transferência. Lab de handshake: {title} · valid/ready disparam quando ambos 1 — o coach do Dispositivo Vivo anda o skid.",
  "status.fsmOpen":
    "Lei: nomeie estado, entrada, próximo, saída antes das lâmpadas. Lab FSM: {title} · nomeie estado, entrada, próximo, saída — o coach do Dispositivo Vivo é a máquina de estados.",
  "status.branchPcOpen":
    "Lei: risco de controle é incerteza do next-PC. Lab de Branch PC: {title} · taken vs +4 no mux next-PC — o coach do Dispositivo Vivo precifica risco de controle.",
  "status.rvOpen":
    "Lei: faixas de decode ficam honestas sob pressão de ISA. Lab RV: {title} · faixas de decode e Y — o coach do Dispositivo Vivo mantém a ISA honesta.",
  "status.coachTabOpen":
    "Lei: aba do coach nomeia a lei, depois Teste. Lab: {title} · o coach “{tab}” do Dispositivo Vivo é o instrumento — nomeie a lei, depois Teste.",
  "status.clearNextLab":
    "Lei: próximo lab é continuar quando pronto — sem pressa. Seguinte no caminho do Dispositivo Vivo: {title} — Continuar lab ou abrir em ainda-obrigatórios.",
  "status.relatedLockedTip":
    "Lei: chips relacionados esperam labs obrigatórios do estágio. O caminho do Dispositivo Vivo espera primeiro os labs obrigatórios do estágio.",
  "coach.pipeline":
    "Lei: load-use precisa de pausa/bolha; Encaminhamento ajuda a ALU; CPI sobe com pausas. Make Chip limpo depois que a história do risco segura no Dispositivo Vivo.",
  "coach.structBody":
    "Lei: mapa no papel → mux de PC → banco de regs → ready/valid. Coach de estrutura — esboços primeiro, placas vivas para contratos no Dispositivo Vivo.",
  "coach.structTitle":
    "Lei: Caminho de dados — trabalhos IF/ID/EX/MEM/WB mesmo em ciclo único; ready/valid para fluxo. O Dispositivo Vivo ainda prova o eixo rotulado.",
  "coach.transferIff":
    "Lei: transferência sse VALID ∧ READY no mesmo ciclo. As lâmpadas de handshake do Dispositivo Vivo devem concordar.",
  "core.help":
    "Lei: executar é real; Pipe5 paga pausas. Execução real no Dispositivo Vivo — não um pôster. Ciclo único CPI≈1; Pipe5 paga pausas em load-use e desvios tomados.",
  "core.modePipe5":
    "Lei: Pipe5 + riscos significa pausas custam CPI. Pipe5 + riscos · o Dispositivo Vivo paga pausas.",
  "path.pickerTip":
    "Lei: trilha de profundidade, não trava permanente. Trilha de profundidade de arquitetura, não trava permanente. Ofício lógico fica Boolean/ALU; caminhos de CPU ainda reutilizam Dispositivo Vivo + Make Chip. FAQ de Suporte · escolha de caminho.",
  "path.pickerSupport":
    "Lei: seletor de caminho aprofunda labs do Dispositivo Vivo após cert. FAQ de Suporte · seletor de caminho no Dispositivo Vivo.",
  "path.enterPath":
    "Lei: entrar no caminho ainda escala em lâmpadas honestas. Entrar no caminho — {name} · o Dispositivo Vivo ainda escala.",
  "path.isaSkinLine":
    "Lei: pele de ISA muda a lente do lab, não o motor de honestidade. Pele atual de lab ISA: {isa}. Caminhos mais duros mantêm as mesmas ferramentas — pedem mais do seu raciocínio. O Dispositivo Vivo continua o motor de honestidade, não um timer de FOMO.",
  "coach.applyLabSeed":
    "Lei: a placa inicial define um começo justo. Aplicar placa inicial · o Dispositivo Vivo começa do andaime.",
  "coach.dockSupport":
    "Lei: coach de lab aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · coach de lab no Dispositivo Vivo.",
  "coach.dockTestSupport":
    "Lei: coach de Testar estrutura aponta o FAQ de Suporte no Dispositivo Vivo. FAQ de Suporte · coach de Testar estrutura no Dispositivo Vivo.",
  "stuck.restoreSeed": "Recomeçar este circuito",
  "status.seedRestored":
    "Lei: restaurar semente reconstrói a partir das peças ensinadas. Placa inicial restaurada — remonte a partir das peças ensinadas; o Dispositivo Vivo espera fios.",
  "status.seedApplied":
    "Lei: semente coloca peças ensinadas — você ainda liga. Placa inicial aplicada — ligue nas lâmpadas do Dispositivo Vivo.",
  "blueprint.emptyTip":
    "Lei: trilha EXPLICAR — o tecido fica escuro até você escrever a regra em palavras. Notas da missão são avaliadas pela lei do Dispositivo Vivo.",
  "blueprint.emptySupport": "FAQ de Suporte · mesa de blueprint no Dispositivo Vivo",
  "code.tip":
    "Vista HDL/export lê o netlist. Edite a estrutura na placa ou em blocos de código da Missão — este painel não reescreve sozinho o circuito do Dispositivo Vivo. Travou? FAQ de Suporte.",
  "mission.blueprintTipBlurb":
    "Lei: escreva a regra em palavras; exames notam o raciocínio. Escreva a regra em palavras, depois Preencher notas modelo. Exames MIT notam o raciocínio, não só a netlist. O Dispositivo Vivo fica apagado em mesas de ferramenta fechada.",
  "share.generatedNetlist":
    "Lei: netlist gerada espelha a topologia ao vivo do tecido. Gerado a partir da netlist ao vivo do Dispositivo Vivo.",
  "spine.nextRunTip":
    "Lei: próximo é RODAR — passar o programa do Lab central no Dispositivo Vivo, não outro troféu de netlist.",
  "status.bluespecNetlist":
    "Lei: esqueleto de netlist não é verdade das lâmpadas. Esqueleto de netlist Bluespec copiado · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.copyBluespecNetlist":
    "Lei: esqueleto de netlist não é verdade das lâmpadas. Copiar Bluespec (esqueleto de netlist) · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "status.noNetlist":
    "Lei: netlist precisa de peças e fios primeiro. Ainda sem netlist — coloque peças e fios no Dispositivo Vivo primeiro.",
  "toast.ioReady":
    "Lei: E/S vem semeada — você ainda monta a porta ensinada. Coloque-a, depois ligue para o Dispositivo Vivo acender.",
  "coach.andBuild":
    "Lei: Y = A∧B. E/S vem semeada — você ainda monta a porta. Paleta → Portas → AND, depois fio pino a pino (atalho W). O Y do Dispositivo Vivo só acende quando as duas entradas são 1 na placa.",
  "coach.blinkNot":
    "Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y, depois fio pino a pino (atalho W: A→NOT.in, NOT.out→Y). Veja as lâmpadas do Dispositivo Vivo inverterem ao alternar A.",
  "canvas.selectToolHint":
    "Lei: Colocar/Fio acendem o Dispositivo Vivo. Selecione uma ferramenta, depois clique na placa do Dispositivo Vivo · Colocar/Fio acendem o Dispositivo Vivo.",
  "canvas.clickInputToggle":
    "Lei: alterne entradas, depois Rode. Clique num Input para alternar 0/1, depois rode a sim — o Dispositivo Vivo espelha Y.",
  "chrome.canvasControls": "Controles da placa · placa do Dispositivo Vivo",
  "coach.placeNot":
    "Lei: Y=¬A. Paleta → Portas → NOT. Clique na placa do Dispositivo Vivo entre A e Y, depois arme W para fios — o Dispositivo Vivo precisa do caminho inversor.",
  "debug.fanout": "Aciona {n} {gates}.",
  "dock.commentOn":
    "Lei: comentários andam em notas do tecido, não em valores da sim. Modo comentário — clique no tecido do Dispositivo Vivo · notas andam no tecido, não na sim.",
  "project.emptyCircuitBody":
    "Adicione ou selecione um circuito no projeto. Projetos vazios não abrem a placa do estúdio. O Dispositivo Vivo precisa de uma placa.",
  "project.emptySupport": "FAQ de Suporte · projeto vazio no Dispositivo Vivo",
  "status.blankCanvas":
    "Lei: placa em branco é jogo livre — acenda o Dispositivo Vivo quando pronto. Placa em branco — jogo livre · acenda o Dispositivo Vivo quando pronto.",
  "status.clickPlace":
    "Lei: coloque primeiro; lâmpadas precisam de Fio + Executar. Clique na placa do Dispositivo Vivo para colocar {name} · lâmpadas acendem após Fio + Executar.",
  "status.armPlacement":
    "Lei: arme a colocação, depois clique no tecido. Armar colocação de {name} no Dispositivo Vivo.",
  "status.clickPlaceWire":
    "Lei: coloque, depois ligue pino a pino. Clique na placa do Dispositivo Vivo para colocar {name} · depois ligue pino a pino para acender o Dispositivo Vivo.",
  "toast.gateArmed":
    "Lei: porta armada espera clique na placa, depois pino a pino. {gate} está armada (anel céu em Portas). Clique na placa do Dispositivo Vivo, depois arraste pino a pino — o Dispositivo Vivo acende após Fio + Executar.",
  "coach.rvTitle":
    "Lei: controle de decode, montar eixo, provar um programa. RV32I no Dispositivo Vivo — não uma captura de tela.",
  "home.backupRestored":
    "Lei: restaurar pode precisar recarregar. Backup restaurado — recarregue se o eixo do início do Dispositivo Vivo parecer velho. Ainda travado? FAQ de Suporte → progresso sumiu.",
  "home.pathsUnlockBlurb":
    "Lei: um eixo booleano destrava caminhos multi-ISA após a cert. RV32I, LC-3, ARM e amigos destravam após cert Gate-1 no Dispositivo Vivo — um eixo booleano compartilhado primeiro. FAQ de Suporte · escolha de caminho.",
  "home.scaleUnlockBlurb":
    "Lei: a escada de escala abre após a cert do eixo booleano. Dispositivo → porta → bloco → core → máquina — abre depois de certificar o eixo booleano no Dispositivo Vivo. FAQ de Suporte · escolha de caminho.",
  "home.spineLabel": "Seu progresso · ",
  "home.teachingSpine": "Caminho de ensino",
  "rail.curriculumSpine":
    "Lei: eixo do currículo é o caminho MIT do Dispositivo Vivo. Eixo do currículo · caminho MIT do Dispositivo Vivo.",
  "rail.curriculumSpinePlain":
    "Lei: eixo do currículo é o caminho MIT no Dispositivo Vivo. Eixo do currículo · Dispositivo Vivo.",
  "rail.spineComplete":
    "Lei: eixo de ensino completo — construção livre; tecido cresce livre. Eixo de ensino completo · tecido do Dispositivo Vivo cresce livre.",
  "spine.nextBuildTip":
    "Lei: próximo é MONTAR — ligue os fios do eixo no Dispositivo Vivo antes de reivindicar a máquina.",
  "lab.hintSupport": "FAQ de Suporte · próximo lab no Dispositivo Vivo",
  "status.rvSpineTesting":
    "Lei: teste do eixo RV é verdade das lâmpadas no Core x5. Eixo RV ligado · lab Core x5={x5} — testando no Dispositivo Vivo…",
  "home.sharedSpine":
    "Lei: um eixo booleano, depois caminhos de arquitetura. Um eixo booleano compartilhado no Dispositivo Vivo. Caminhos de arquitetura abrem depois da certificação — CMOS até máquinas. FAQ de Suporte · escolha de caminho.",
  "dock.centerToastNext": "Escolha Avançar no cartão de conclusão quando quiser continuar.",
  "ghost.bestLine": "Melhor {gates}g · {wires}n · τ{delay} · conta do Dispositivo Vivo",
  "celebrate.tipSupport": "FAQ de Suporte · caminho limpo no Dispositivo Vivo",
  "railHost.spineDone":
    "Lei: eixo de ensino feito no Dispositivo Vivo — eletivas e arquitetura mantêm o ritmo, não uma parede de créditos.",
  "status.bridgeHolds":
    "Lei: a ponte segura quando as lâmpadas ficam verdes sob carga. Ponte segura — {title} · {gates}g/{wires}n · lâmpadas do Dispositivo Vivo verdes.",
  "home.steamLiveBlurb":
    "Lei: página da loja é ops ao vivo; build offline bate com o mesmo eixo de labs. Abra a página da loja Steam — o build desktop offline bate com o mesmo eixo de labs do Dispositivo Vivo. AppID ainda é necessário para upload de depot. FAQ de Suporte · conquistas.",
  "home.steamPending":
    "Lei: jogue agora — AppID é ops, não trava de conteúdo. AppID de depot ainda não está ao vivo. Jogue o build web ou desktop agora — Dispositivo Vivo + conquistas desbloqueiam localmente. FAQ de Suporte · conquistas.",
  "studio.freePlayHint":
    "Lei: eixo feito ainda aplica física — endgame vazio não é créditos. Eixo de ensino feito. O Dispositivo Vivo ainda aplica física. Mantenha o ritmo com eletivas, caminhos de Arq e jogo livre; endgame vazio só mata revisão se você parar. FAQ de Suporte · emptyEndgame.",
  "toast.stageClearedSpine":
    "Lei: limpar o eixo abre eletivas, não o fim. Estágio {index} {cleared} limpo — eixo completo. Eletivas em seguida; a fábrica do Dispositivo Vivo ainda roda. FAQ de Suporte · escolha de caminho + resgate de softlock Quiz de caminho Gate-2 e eletivas de especialidade ficam abertos no Dispositivo Vivo.",
  "rail.spineFree":
    "Lei: eixo de ensino completo — construção livre no Dispositivo Vivo; eletivas de especialidade seguem válidas. Eixo de ensino completo · construção livre no Dispositivo Vivo · hazards/barramentos/Mealy/preditor ainda abertos.",
  "status.spineComplete":
    "Lei: eixo de ensino completo libera construção livre no tecido honesto — eletivas de especialidade ficam abertas. Eixo de ensino completo — construção livre liberada · tecido do Dispositivo Vivo cresce livre · mesas hazard/barramento/Mealy/preditor permanecem.",
  "toast.spineComplete":
    "Lei: eixo de ensino concluído libera eletivas e construção livre — tecido fica honesto. Eixo de ensino completo — eletivas e construção livre liberados (hazards, barramentos, Mealy/Moore, preditor). Tecido do Dispositivo Vivo fica honesto. Fim vazio mantém mesas de especialidade abertas. FAQ de Suporte · eletivas e construção livre.",
  "rail.freePlayTip":
    "Primeira luz: ligue A a Y, use Prever e teste a máquina. FAQ de Suporte se a placa parecer vazia.",
  "coach.gate2Transfer":
    "Lei: path quiz Gate-2 é transferência MIT opcional após a cert — sorteios de prática misturam domínios (boolean/FSM/CMOS até microarch) para fundamentos ficarem visíveis; lista completa fica em Suporte → catálogo de tópicos MIT no Dispositivo Vivo — não é uma segunda parede.",
  "rail.gate2Tip":
    "Lei: Gate-2 pós-cert transfere profundidade de memória/μarch (MESI, AMAT, ROB, BTB) enquanto lâmpadas ainda decidem no Dispositivo Vivo.",
  "rail.freePlayGate2":
    "Lei: jogo livre mantém eletivas de especialidade abertas; quiz Gate-2 adiciona transferência MESI/3C/fence sem rolagem de créditos no Dispositivo Vivo.",
  "home.gate2AfterCert":
    "Lei: cert é prontidão, não o fim — quiz Gate-2 transfere scoreboard, MESI, page faults e Harvard vs von Neumann no Dispositivo Vivo.",
  "mission.gate2PathTip":
    "Lei: quiz de caminho nota frases no Dispositivo Vivo — itens Gate-2 cobrem AMAT set-associative, políticas de escrita e commit ROB out-of-order.",
  "living.gate2Elective":
    "Lei: chips selados ficam honestos; eletivas Gate-2 aprofundam CMOS ratioed/TG, disciplina estática e briga de barramento X sem reabrir largura no Dispositivo Vivo.",
  "rail.freePlaySupport":
    "Lei: jogo livre ainda roda física do Dispositivo Vivo. FAQ de Suporte · jogo livre no Dispositivo Vivo.",
  "share.sandboxMode":
    "Lei: área livre mantém lâmpadas como verdade. Modo área livre — construa qualquer coisa. Eletivas, fábricas e Lab central ficam abertos. O Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "studio.sandboxFirstLightHint":
    "Lei: primeira luz ensina prever → construir → testar nas lâmpadas do Dispositivo Vivo. Jogo livre aberto. Primeira luz ensina prever → construir → testar — comece aí. Travou vazio? FAQ de Suporte · softlock.",
  "home.certSpineBlurb":
    "Lei: habilidades genéricas antes da ISA — NOT → AND → meio-somador → CODE → CMOS → níveis válidos no Dispositivo Vivo. Habilidades genéricas que todo caminho precisa. Sem compromisso de ISA ainda. FAQ de Suporte se o eixo parecer vazio após limpar.",
  "cmos.nestAlu":
    "Lei: aninhe a ALU de 1 bit antes do carimbo de largura. Aninhar bloco ALU 1-bit (Soma/Carry) · Dispositivo Vivo.",
  "status.blockNestAlu":
    "Lei: aninhe a ALU de 1 bit antes da fábrica RV. Bloco aninhado · ALU 1 bit (Soma/Carry) — caia na fábrica RV32I em seguida · o Dispositivo Vivo ainda é a verdade das lâmpadas.",
  "pred.sum_0_carry_0_if_a_b_0": "Soma=0 Carry=0 se A=B=0",
  "pred.sum_0_cout_0_if_all_inputs_0": "Soma=0 Cout=0 se todas as entradas forem 0",
  "pred.sum_1_carry_1_if_a_b_0": "Soma=1 Carry=1 se A=B=0",
  "pred.sum_1_cout_1_if_all_inputs_0": "Soma=1 Cout=1 se todas as entradas forem 0",
  "core.sumPass":
    "Lei: Soma 1..3 OK significa que o programa segurou. Soma 1..3 → OK · o Dispositivo Vivo segurou o programa.",
  "coach.rv32iSum":
    "Lei: x5=6 prova o caminho. Abra aba Arq → Lab central e rode Soma 1..3. A checagem é o programa, não papel — o eixo do Dispositivo Vivo deve executar.",
  "status.coreLabHint":
    "Lei: aba Arq roda Soma 1..3; lâmpadas executam. Lab central · aba Arq → Rodar Soma 1..3 (x5=6) · o Dispositivo Vivo executa o programa.",
  "status.runCoreLabSum":
    "Lei: Lab central roda o programa nas lâmpadas até x5=6. Rodar Lab central · Soma 1..3 até x5=6 (aba Arq) · o Dispositivo Vivo deve bater.",
  "coach.datapath1":
    "Lei: eixo PC→IMEM→banco de regs→ALU→DMEM→WB. Ligue o caminho de dados rotulado no tecido do Dispositivo Vivo, depois Lab central Soma 1..3.",
  "coach.aluBit":
    "Lei: OP escolhe a pista — OP=0 é A⊕B (bit de soma), OP=1 passa B. Confira o pino select do mux — o Y do Dispositivo Vivo deve seguir OP.",
  "coach.blinkBackward":
    "Lei: Y=¬A. Siga Y para trás: confira orientação do NOT e fios pino a pino (A→NOT.in, NOT.out→Y). O Y do Dispositivo Vivo deve inverter quando A alterna.",
  "coach.fullAdd":
    "Lei: Soma=A⊕B⊕Cin; Cout=maioria(A,B,Cin). Verifique primeiro o pino de saída que falha nas lâmpadas do Dispositivo Vivo, depois a junção dos meio-somadores.",
  "status.checkFailingRow":
    "Lei: a primeira linha falhando é o erro de lâmpada a depurar. Verifique a primeira linha falhando nas lâmpadas do Dispositivo Vivo.",
  "status.gate1BossStatic":
    "Lei: chefe Gate-1 é só Mesa de esqueleto — simulação congelada de propósito. Chefe Gate 1 · FINAL ESTÁTICO — só Mesa de esqueleto, simulação congelada · Dispositivo Vivo offline de propósito.",
  "status.scaffoldPaused":
    "Lei: quadro pausado mantém o tecido escuro até retomar. Esqueleto lab: {title} — simulação pausada · Dispositivo Vivo escuro até você retomar.",
  "status.chainDone":
    "Lei: encadeie o carry, depois feche I/O de bits nas lâmpadas. Encadeou {n} fio(s) de carry/ligação — feche I/O de bits no Dispositivo Vivo.",
  "coach.halfAdd":
    "Lei: Soma=A⊕B, Carry=A∧B (vai-um). Duas saídas: XOR para Soma, AND para Carry/vai-um. Espelhe A e B nas duas portas — confira as lâmpadas de Soma/Carry no Dispositivo Vivo juntas.",
  "coach.rule.addStamp":
    "Lei: Soma = A⊕B(+Cin) · Carry/vai-um = maioria. Monte o bit, depois carimbe a largura — não redesenhe cada coluna. Prove uma fatia no Dispositivo Vivo primeiro.",
};

const catalogs: Record<LocaleId, Record<MessageKey, string>> = {
  en,
  "pt-BR": ptBR,
};

/** Source-aware action/outcome labels for high-frequency product controls. */
const taskMessageOverrides: Record<LocaleId, Partial<Record<MessageKey, string>>> = {
  en: {
    "module.up": "Up · parent circuit",
    "module.path": "Chip hierarchy",
    "module.tip":
      "Create reusable chips with Make Chip from selection. Use Up to return to the parent circuit.",
    "module.tipSupport": "Chip hierarchy help",
    "status.hierarchySupportFaq": "Chip hierarchy help",
    "status.moduleName": "Chip {n}",
    "status.chipName": "Chip {n}",
    "status.stampName": "Stamp {n}",
    "status.blueprintSaved": "Saved {name}. Click the canvas to place a copy. Press Esc to cancel.",
    "status.placeArmed": "Added {name}",
    "design.child": "Chip circuit",
    "design.open": "Open chip",
    "empty.insideChipBlurb":
      "Add input/output ports and logic gates inside this chip. Use Up to return to the parent circuit.",
    "canvas.tipEmptyInside":
      "Build this chip with input/output ports and logic gates. Use Up to return to the parent circuit.",
    "status.openModule": "Inside {name} · Use Up to return to the parent circuit",
    "status.upToParent": "Returned to the parent circuit",
    "status.chipSelected":
      "Connect this chip's ports. Double-click it or choose Open chip to edit its circuit.",
    "status.selectPartsFold": "Select components, then choose Make Chip from selection.",
    "status.couldNotFold":
      "Could not create a chip from this selection. Check its connections and try again.",
    "status.makeChipArmedStamp":
      "{name} is ready to place. Click the canvas to add a copy. Press Esc to cancel.",
    "status.foldedPorts":
      "Created {name} with {n} ports. Place copies, connect their ports, or open the chip to edit.",
    "status.foldedOpen": "Created {name}. Place copies or double-click the chip to edit.",
    "status.makeChipSealedPorts":
      "Created {name} with {n} ports. Place a copy, connect its ports, or double-click to edit.",
    "status.makeChipSealed":
      "Created {name}. Click the canvas to place a copy. Press Esc to cancel.",
    "toast.makeChipGoal": "Reusable chip created",
    "toast.makeChipBlurb":
      "{name} is ready to reuse. Place copies from Chips or double-click an instance to edit its circuit.",
    "status.foundryInvTitle": "Chips · choose one to place",
    "status.foundryStampTitle": "Place {name}",
    "status.foundryInvHint":
      "Your latest chip is ready to place after Make Chip. Click the canvas to add copies. Press Esc to cancel.",
    "status.foundryInvSupport": "Chip creation and placement help",
    "status.armedModule": "Place {ref} · Click the canvas to add a copy. Press Esc to cancel.",
    "status.armModule": "Choose {ref} from Chips to place a copy.",
    "status.stampNoBoard": "Open an editable circuit before placing a chip.",
    "status.stampNeedFold": "Create a reusable chip with Make Chip, then place copies from Chips.",
    "status.stampWidth": "Place copies",
    "status.stampDone": "Placed {n} copies. Use Wire to connect their ports.",
    "status.stampPartial": "Placed {n} of {need} copies. Keep placing or connect their ports.",
    "chrome.stampModeGoal": "Place {name}",
    "chrome.stampModeBlurb": "Click the canvas to place copies. Press Esc to cancel.",
    "chrome.stampModeSupport": "Chip placement help",
    "chrome.stampModeCancel": "Chip placement canceled",
    "chrome.blueprintStampArm": "Click the canvas to place {name}. Press Esc to cancel.",
    "living.stampGuideGoal": "Place your reusable chip",
    "living.stampGuideBlurb":
      "Click the canvas to place a copy of your chip. Choose another chip from Chips or press Esc to cancel.",
    "empty.newBoardBody":
      "Add an input, a gate, and an output. Connect their ports, then run your circuit.",
    "chrome.keyboardDeck": "Canvas shortcuts",
    "chrome.keyboardKeys":
      "Space to pan · W to wire · Delete to remove · ⌘/Ctrl Z to undo · R to rotate · ⌘/Ctrl Enter to test · ? for shortcuts",
    "chrome.keyboardDeckLoop": "Controller shortcuts are available in Help.",
    "chrome.keyboardTipSupport": "Keyboard and controller help",
    "canvas.tipPlace": "Click the canvas to place a component. Press Esc to cancel.",
    "canvas.tipWire": "Connect an output port to an input port. Press Esc to cancel.",
    "canvas.tipSelect": "Drag to move. Shift-click to select more. Double-click to edit.",
    "chrome.placeModeGoal": "Place a component",
    "chrome.placeModeBlurb": "Click to place. Press W to connect ports or Esc to cancel.",
    "chrome.wireModeGoal": "Connect ports",
    "chrome.wireModeBlurb": "Choose an output, then an input. Press Esc to cancel.",
    "status.ready": "Ready",
    "chrome.home": "Home",
    "settings.muteSounds": "Mute sounds",
    "chrome.pauseStudio": "Pause simulation",
    "chrome.share": "Share",
    "rail.inspector": "Inspector",
    "chrome.canvasControls": "Board controls",
    "chrome.partsLibrary": "Parts library",
    "chrome.moreTools": "More tools",
    "dock.comment": "Comment",
    "dock.runAria": "Run simulation",
    "chrome.timedPath": "Use timed simulation",
    "chrome.showValues": "Show signal values",
    "chrome.debugger": "Open debugger",
    "rail.toggleIconParts": "Toggle part labels",
    "rail.toggleGrid": "Show or hide grid",
    "rail.frameSelection": "Zoom to selection",
    "menu.runSim": "Run simulation",
    "menu.mission": "Mission",
    "menu.debugger": "Debugger",
    "menu.exportVhdl": "Export VHDL…",
    "menu.copyVerilog": "Copy Verilog",
    "menu.copyBlif": "Copy BLIF",
    "menu.aiAssist": "AI assist",
    "menu.saveBlueprint": "Save blueprint",
    "menu.achievements": "Achievements",
    "menu.settings": "Studio settings…",
    "menu.supportFaq": "Help",
    "menu.resetProgress": "Reset learning progress…",
    "menu.checkpoint": "Checkpoint",
    "menu.more": "More",
    "settings.studio": "Studio",
    "settings.title": "Settings",
    "settings.close": "Close",
    "settings.closeAria": "Close settings",
    "settings.web": " · web",
    "settings.cleanMode": "Hide side panels for screenshots",
    "settings.perfMode": "Reduce visual effects",
    "settings.stayOnClear": "Stay on the board after a lesson",
    "settings.reduceMotion": "Use reduced motion",
    "settings.mute": "Mute lesson sounds",
    "settings.deck": "Use a thumb-friendly layout",
    "settings.support": "Help and troubleshooting",
    "settings.supportBlurb": "Find help for the board, assessments, controls, and recovery.",
    "settings.supportOpen": "Browse help topics",
    "settings.language": "Language and display",
    "settings.keyboard": "Keyboard shortcuts",
    "settings.playtime": "Studio time",
    "settings.achievements": "Achievements",
    "settings.downloadBackup": "Backup and restore",
    "settings.softlock": "Reset learning progress",
    "share.badge": "Local",
    "share.panelAria": "Share and export",
    "share.cardLine": "{parts} parts · {wires} wires",
    "share.quick": "Quick share",
    "share.copyCard": "Copy project summary",
    "share.copyRemix": "Copy editable snapshot",
    "status.restoreFailed": "Could not restore this backup. Your current work is unchanged.",
    "status.remixCopied": "Editable circuit snapshot copied",
    "status.saveCanceled": "Save canceled",
    "status.savedFile": "Saved {name}",
    "share.copied": "Copied",
    "share.export": "More export formats",
    "share.localFirst": "Files download to this device. Nothing is uploaded automatically.",
    "share.tipGoal": "Where do exports go?",
    "share.tipBlurb": "Exports stay on this device until you choose where to send them.",
    "share.supportFaq": "Open sharing help",
    "share.png": "Download PNG",
    "share.svg": "Download SVG",
    "share.git": "Export Git project",
    "share.vhdl": "Export VHDL",
    "share.verilog": "Export Verilog",
    "share.circ": "Export for reopening here (.circ)",
    "share.classExact": "Exact match",
    "share.classEquivalent": "Equivalent",
    "share.classApproximated": "Approximated",
    "share.classOpaque": "Preserved for round-trip",
    "share.classUnsupported": "Unsupported",
    "share.importReport": "Import report",
    "share.placeCount": "{n} parts",
    "share.errors": "Some parts need attention",
    "share.scanning": "Checking file…",
    "share.importCirc": "Import Logisim .circ…",
    "quiz.practiceBlurb": "Practice at your own pace. Feedback highlights what to review next.",
    "exam.tipPracticeGoal": "How practice feedback works",
    "exam.tipPracticeBlurb":
      "Answer from memory when you can, then compare the explanation with your reasoning.",
    "quiz.autogradeNote":
      "Feedback checks for key ideas. It is practice guidance, not a course grade.",
    "assess.simulateClosed": "Hide the board while answering",
    "toolbar.testStructure": "Test structure",
    "mission.signalFoundry": `${playerBrand("en").name} · Circuit lab`,
    "mission.scaffoldLiving": "Live circuit",
    "mission.desireLabel": "Goal",
    "mission.lockPredict": "Lock prediction",
    "mission.predLocked": "Prediction saved",
    "mission.predictBefore": "Predict before test",
    "mission.predSupport": "Prediction help",
    "mission.centerCoach":
      "What output do you expect for these inputs? Save your guess, then test the circuit.",
    "mission.scaffoldSupport": "Circuit help",
    "mission.capsules": "Labs",
    "mission.firstStimulus": "Given inputs",
    "mission.yourOutputs": "Your outputs",
    "track.run": "Core lab",
    "status.partsWires": "{p} parts, {w} wires",
    "status.partsWiresPlus": "{p} parts, {w} wires (+)",
    "status.settledDeltas": "Settled in {n}Δ",
  },
  "pt-BR": {
    "module.up": "Subir · circuito pai",
    "module.path": "Hierarquia de chips",
    "module.tip":
      "Crie chips reutilizáveis com Criar chip da seleção. Use Subir para voltar ao circuito pai.",
    "module.tipSupport": "Ajuda com a hierarquia de chips",
    "status.hierarchySupportFaq": "Ajuda com a hierarquia de chips",
    "status.moduleName": "Chip {n}",
    "status.chipName": "Chip {n}",
    "status.stampName": "Carimbo {n}",
    "status.blueprintSaved":
      "Salvo {name}. Clique na área de edição para posicionar uma cópia. Esc cancela.",
    "status.placeArmed": "Adicionado {name}",
    "design.child": "Circuito do chip",
    "design.open": "Abrir chip",
    "empty.insideChipBlurb":
      "Adicione pinos de entrada e saída e portas lógicas dentro deste chip. Use Subir para voltar ao circuito pai.",
    "canvas.tipEmptyInside":
      "Construa este chip com pinos de entrada e saída e portas lógicas. Use Subir para voltar ao circuito pai.",
    "status.openModule": "Dentro de {name} · Use Subir para voltar ao circuito pai",
    "status.upToParent": "De volta ao circuito pai",
    "status.chipSelected":
      "Conecte os pinos deste chip. Clique duas vezes nele ou escolha Abrir chip para editar seu circuito.",
    "status.selectPartsFold": "Selecione componentes e escolha Criar chip da seleção.",
    "status.couldNotFold":
      "Não foi possível criar um chip desta seleção. Verifique as conexões e tente novamente.",
    "status.makeChipArmedStamp":
      "{name} está pronto para posicionar. Clique na área de edição para adicionar uma cópia. Esc cancela.",
    "status.foldedPorts":
      "Criado {name} com {n} pinos. Posicione cópias, conecte seus pinos ou abra o chip para editar.",
    "status.foldedOpen":
      "Criado {name}. Posicione cópias ou clique duas vezes no chip para editar.",
    "status.makeChipSealedPorts":
      "Criado {name} com {n} pinos. Posicione uma cópia, conecte seus pinos ou clique duas vezes para editar.",
    "status.makeChipSealed":
      "Criado {name}. Clique na área de edição para posicionar uma cópia. Esc cancela.",
    "toast.makeChipGoal": "Chip reutilizável criado",
    "toast.makeChipBlurb":
      "{name} está pronto para reutilizar. Posicione cópias pelo painel Chips ou clique duas vezes em uma instância para editar seu circuito.",
    "status.foundryInvTitle": "Chips · escolha um para posicionar",
    "status.foundryStampTitle": "Posicionar {name}",
    "status.foundryInvHint":
      "Seu último chip está pronto para posicionar após Criar chip da seleção. Clique na área de edição para adicionar cópias. Esc cancela.",
    "status.foundryInvSupport": "Ajuda com a criação e o posicionamento de chips",
    "status.armedModule":
      "Posicionar {ref} · Clique na área de edição para adicionar uma cópia. Esc cancela.",
    "status.armModule": "Escolha {ref} no painel Chips para posicionar uma cópia.",
    "status.stampNoBoard": "Abra um circuito editável antes de posicionar um chip.",
    "status.stampNeedFold":
      "Crie um chip reutilizável com Criar chip da seleção e posicione cópias pelo painel Chips.",
    "status.stampWidth": "Posicionar cópias",
    "status.stampDone": "{n} cópias posicionadas. Use Fio para conectar seus pinos.",
    "status.stampPartial":
      "{n} de {need} cópias posicionadas. Continue posicionando ou conecte seus pinos.",
    "chrome.stampModeGoal": "Posicionar {name}",
    "chrome.stampModeBlurb": "Clique na área de edição para posicionar cópias. Esc cancela.",
    "chrome.stampModeSupport": "Ajuda com o posicionamento de chips",
    "chrome.stampModeCancel": "Posicionamento de chip cancelado",
    "chrome.blueprintStampArm": "Clique na área de edição para posicionar {name}. Esc cancela.",
    "living.stampGuideGoal": "Posicionar seu chip reutilizável",
    "living.stampGuideBlurb":
      "Clique na área de edição para posicionar uma cópia do seu chip. Escolha outro no painel Chips ou pressione Esc para cancelar.",
    "status.ready": "Pronto",
    "empty.newBoardBody":
      "Adicione uma entrada, uma porta lógica e uma saída. Conecte os pinos e execute o circuito.",
    "chrome.keyboardDeck": "Atalhos da placa",
    "chrome.keyboardKeys":
      "Espaço para mover a vista · W para conectar · Delete para remover · ⌘/Ctrl Z para desfazer · R para girar · ⌘/Ctrl Enter para testar · ? para atalhos",
    "chrome.keyboardDeckLoop": "Os atalhos do controle estão na Ajuda.",
    "chrome.keyboardTipSupport": "Ajuda de teclado e controle",
    "canvas.tipPlace": "Clique na placa para colocar um componente. Esc cancela.",
    "canvas.tipWire": "Conecte um pino de saída a um de entrada. Esc cancela.",
    "canvas.tipSelect":
      "Arraste para mover. Shift-clique para selecionar mais. Clique duas vezes para editar.",
    "chrome.placeModeGoal": "Colocar um componente",
    "chrome.placeModeBlurb": "Clique para colocar. W conecta pinos; Esc cancela.",
    "chrome.wireModeGoal": "Conectar pinos",
    "chrome.wireModeBlurb": "Escolha uma saída e depois uma entrada. Esc cancela.",
    "chrome.home": "Início",
    "settings.muteSounds": "Silenciar sons",
    "chrome.pauseStudio": "Pausar simulação",
    "chrome.share": "Compartilhar",
    "rail.inspector": "Inspetor",
    "chrome.canvasControls": "Controles da placa",
    "chrome.partsLibrary": "Biblioteca de peças",
    "chrome.moreTools": "Mais ferramentas",
    "dock.comment": "Comentário",
    "dock.runAria": "Executar simulação",
    "chrome.timedPath": "Usar simulação temporizada",
    "chrome.showValues": "Mostrar valores dos sinais",
    "chrome.debugger": "Abrir depurador",
    "rail.toggleIconParts": "Alternar rótulos das peças",
    "rail.toggleGrid": "Mostrar ou ocultar grade",
    "rail.frameSelection": "Enquadrar seleção",
    "menu.runSim": "Executar simulação",
    "menu.mission": "Missão",
    "menu.debugger": "Depurador",
    "menu.exportVhdl": "Exportar VHDL…",
    "menu.copyVerilog": "Copiar Verilog",
    "menu.copyBlif": "Copiar BLIF",
    "menu.aiAssist": "Assistente de IA",
    "menu.saveBlueprint": "Salvar blueprint",
    "menu.achievements": "Conquistas",
    "menu.settings": "Ajustes do estúdio…",
    "menu.supportFaq": "Ajuda",
    "menu.resetProgress": "Reiniciar progresso…",
    "menu.checkpoint": "Ponto de verificação",
    "menu.more": "Mais",
    "settings.studio": "Estúdio",
    "settings.title": "Ajustes",
    "settings.close": "Fechar",
    "settings.closeAria": "Fechar ajustes",
    "settings.web": " · web",
    "settings.cleanMode": "Ocultar painéis laterais nas capturas",
    "settings.perfMode": "Reduzir efeitos visuais",
    "settings.stayOnClear": "Continuar na placa após uma lição",
    "settings.reduceMotion": "Usar movimento reduzido",
    "settings.mute": "Silenciar sons das lições",
    "settings.deck": "Usar layout confortável para os polegares",
    "settings.support": "Ajuda e solução de problemas",
    "settings.supportBlurb": "Encontre ajuda para a placa, avaliações, controles e recuperação.",
    "settings.supportOpen": "Ver tópicos de ajuda",
    "settings.language": "Idioma e visual",
    "settings.keyboard": "Atalhos de teclado",
    "settings.playtime": "Tempo no estúdio",
    "settings.achievements": "Conquistas",
    "settings.downloadBackup": "Backup e restauração",
    "settings.softlock": "Reiniciar progresso de aprendizado",
    "share.badge": "Local",
    "share.panelAria": "Compartilhar e exportar",
    "share.cardLine": "{parts} peças · {wires} fios",
    "share.quick": "Compartilhamento rápido",
    "share.copyCard": "Copiar resumo do projeto",
    "share.copyRemix": "Copiar snapshot editável",
    "status.restoreFailed": "Não foi possível restaurar este backup. Seu trabalho atual não mudou.",
    "status.remixCopied": "Snapshot editável do circuito copiado",
    "status.saveCanceled": "Salvamento cancelado",
    "status.savedFile": "Salvo {name}",
    "share.copied": "Copiado",
    "share.export": "Mais formatos de exportação",
    "share.localFirst": "Os arquivos baixam neste dispositivo. Nada é enviado automaticamente.",
    "share.tipGoal": "Para onde vão as exportações?",
    "share.tipBlurb": "As exportações ficam neste dispositivo até você escolher onde enviá-las.",
    "share.supportFaq": "Abrir ajuda de compartilhamento",
    "share.png": "Baixar PNG",
    "share.svg": "Baixar SVG",
    "share.git": "Exportar projeto Git",
    "share.vhdl": "Exportar VHDL",
    "share.verilog": "Exportar Verilog",
    "share.circ": "Exportar para reabrir aqui (.circ)",
    "share.classExact": "Correspondência exata",
    "share.classEquivalent": "Equivalente",
    "share.classApproximated": "Aproximado",
    "share.classOpaque": "Preservado para reexportação",
    "share.classUnsupported": "Sem suporte",
    "share.importReport": "Relatório de importação",
    "share.placeCount": "{n} peças",
    "share.errors": "Algumas peças precisam de atenção",
    "share.scanning": "Verificando arquivo…",
    "share.importCirc": "Importar .circ do Logisim…",
    "quiz.practiceBlurb": "Pratique no seu ritmo. O feedback mostra o que revisar em seguida.",
    "exam.tipPracticeGoal": "Como funciona o feedback da prática",
    "exam.tipPracticeBlurb":
      "Responda de memória quando puder e compare a explicação com seu raciocínio.",
    "quiz.autogradeNote":
      "O feedback verifica ideias-chave. É uma orientação de prática, não uma nota de curso.",
    "assess.simulateClosed": "Ocultar a placa enquanto responde",
    "toolbar.testStructure": "Testar estrutura",
    "mission.signalFoundry": `${playerBrand("pt-BR").name} · Laboratório de circuitos`,
    "mission.scaffoldLiving": "Circuito ativo",
    "mission.desireLabel": "Objetivo",
    "mission.lockPredict": "Travar previsão",
    "mission.predLocked": "Previsão salva",
    "mission.predictBefore": "Preveja antes de testar",
    "mission.predSupport": "Ajuda com a previsão",
    "mission.centerCoach":
      "Que saída você espera para estas entradas? Salve sua previsão e teste o circuito.",
    "mission.scaffoldSupport": "Ajuda com o circuito",
    "mission.capsules": "Labs",
    "mission.firstStimulus": "Entradas do teste",
    "mission.yourOutputs": "Suas saídas",
    "track.run": "Lab central",
    "status.partsWires": "{p} peças, {w} fios",
    "status.partsWiresPlus": "{p} peças, {w} fios (+)",
    "status.settledDeltas": "Estável em {n}Δ",
  },
};

const LS_KEY = "circuit-studio.locale";

function normalizeLocale(raw: string | null | undefined): LocaleId | null {
  if (!raw) return null;
  const s = raw.trim();
  if (s === "en") return "en";
  if (s === "pt-BR" || s === "pt" || s === "pt_BR" || s.toLowerCase() === "pt-br") return "pt-BR";
  return null;
}

export function detectBrowserLocale(): LocaleId {
  try {
    const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
    if (nav.toLowerCase().startsWith("pt")) return "pt-BR";
  } catch {
    /* */
  }
  return "en";
}

export function configuredLocale(): LocaleId {
  try {
    const ls = normalizeLocale(localStorage.getItem(LS_KEY));
    if (ls) return ls;
  } catch {
    /* */
  }
  return detectBrowserLocale();
}

export function setLocale(id: LocaleId): void {
  try {
    localStorage.setItem(LS_KEY, id);
  } catch {
    /* */
  }
}

export function t(key: MessageKey, locale: LocaleId = configuredLocale()): string {
  return evidenceMessage(key, locale);
}

/** Raw authored copy retained for evidence checks and deliberate teaching detail. */
export function evidenceMessage(key: MessageKey, locale: LocaleId = configuredLocale()): string {
  const cat = catalogs[locale] ?? catalogs.en;
  return cat[key] ?? catalogs.en[key] ?? key;
}

/** Concise visible/accessible copy for product chrome and status surfaces. */
export function uiText(key: MessageKey, locale: LocaleId = configuredLocale()): string {
  const override = taskMessageOverrides[locale]?.[key];
  if (override) return override;
  const authored = evidenceMessage(key, locale);
  return authored === key ? key : taskCopy(authored);
}

export function availableLocales(): { id: LocaleId; label: string }[] {
  return [
    { id: "en", label: "English" },
    { id: "pt-BR", label: "Português (Brasil)" },
  ];
}
