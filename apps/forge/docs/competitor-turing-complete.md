# Competitor analysis: Turing Complete (LevelHead, Steam)

Researched 2026-10-10. Sources: the Steam store and Steam's public review API (about 1,290 reviews sampled; all 163 English negative reviews read), Steam news posts, two Hacker News threads, Steam forum threads, a community dump of the campaign files, StrategyWiki, and an ASEE paper. Reddit blocked automated access, so Reddit threads are not quoted. Quotes are verbatim and under 15 words. Review links are in [References](#references) as `[Rn]`.

---

## 1. Snapshot

| Metric | Value | Source |
|---|---|---|
| Price | US$19.99. It now goes on sale (a 30% discount has been seen). Soundtrack DLC is $5 (Aug 2026) | [Steam store](https://store.steampowered.com/app/1444480/Turing_Complete/), [news](https://store.steampowered.com/news/app/1444480) |
| Release | Early Access since 2 Oct 2021, still Early Access in Oct 2026. Version 2.0 shipped 15 Jul 2026 | store, [2.0 patch notes](https://store.steampowered.com/news/app/1444480) |
| Developer | LevelHead (mostly one developer, "Stuffe") | store |
| Reviews (all languages) | **5,878 reviews, 96% positive: "Overwhelmingly Positive"** (5,636 up / 242 down) | [Steam review API](https://store.steampowered.com/appreviews/1444480?json=1&language=all&num_per_page=0&purchase_type=all) |
| English reviews | 3,122 reviews, 94.8% positive ("Very Positive") | same API, `language=english` |
| **Simplified Chinese reviews** | **1,876 reviews (32% of all), 97% positive** | same API, `language=schinese` |
| Other review languages | Russian 192, French 156, German 150, Korean 79, Japanese 59, Traditional Chinese 54, Spanish 38, Brazilian Portuguese 34, Hindi 0 | same API |
| Languages supported | English, French, Simplified Chinese (store listing). In 2024 a Hacker News commenter mentioned community translations in progress | store, [HN 2024](https://news.ycombinator.com/item?id=38925307) |
| Owners | SteamSpy: 200k–500k. Our estimate from review count: ~5.9k reviews × 30–60 ≈ 175k–350k units, roughly US$3–6M gross before Steam's cut, regional pricing and discounts | [SteamSpy](https://steamspy.com/app/1444480) |
| Concurrent players | About 300 (SteamSpy snapshot) | SteamSpy |
| Platforms | Windows, macOS and Linux only. No mobile, no web | store |
| Top user tags | Programming, Logic, Education, Puzzle, Simulation, Automation… "Psychological Horror" (17 votes) | SteamSpy |

**Takeaway:** a $20 niche game run by one developer, with a very positive score and a large, loyal Chinese audience. The score holds because the people who buy it are mostly already "CS-curious". The negative reviews come almost entirely from beginners, which is exactly the audience Forge wants.

---

## 2. What players love

1. **The NAND-to-CPU arc.** Players love building every part themselves and then reusing it. Typical quotes: "60x cheaper and 100x more effective at learning me digital logic" [R1]; "going from logic gates to solving algorithm problems in assembly was a rewarding journey" [R3]; "This game helped me get hired" [R2]. Several reviewers say it changed their career choice.
2. **Factory feel.** "feels like Factorio, but you actually learn something real." [R4]. The tech tree turns finished levels into placeable components, and that is the main reward loop.
3. **Your own ISA and assembly.** Players design their own instruction encoding and write assembly in it: "the code does not use a standard assembly language" [R6]. Version 2.0 added a spec-language assembler ([2.0 patch notes](https://store.steampowered.com/news/app/1444480)).
4. **Optimisation meta-game.** Each solution is scored on gate cost and delay, with leaderboards. "probably half my playtime turned into optimizing everything and chasing my leaderboard score" [R5]. A 1,675-hour player calls out the "optimization puzzles" for street cred ([review 109297350, top positive](https://store.steampowered.com/app/1444480/)).
5. **Sandbox and I/O components.** After the campaign you get an open sandbox with a console, screen, keyboard, file ROM, network, Verilog export (Sep 2022), and a Schematic Hub for sharing architectures and components (Jul 2022). Community members have built RISC-V cores in it ([HN](https://news.ycombinator.com/item?id=38925307)).
6. **The "aha" of struggle.** Some players like having to work things out alone: "Go into this completely blind and get stumped on the XOR circuit" [R8].
7. **Families and schools use it.** One parent's 14-year-old built the CPU and wrote a maze-solver over a summer ([HN](https://news.ycombinator.com/item?id=38925307)). A company uses it for electrical-engineering apprentices (same thread). One reviewer was "teaching my child the same concepts" [R7]. An [ASEE 2024 paper](https://peer.asee.org/enhancing-student-understanding-of-digital-logic-and-computer-architecture-through-turing-complete-game-challenges) built a semester assignment around it.
8. **Music, art and story.** The synthwave soundtrack gets a lot of praise. The developer removed the alien story in 2.0, but a poll showed 90% of players liked it, so it was brought back ([news 27 Jul 2026](https://store.steampowered.com/news/app/1444480)).
9. **Requests from fans:** modding support ("If you added modding support…" [R9]), RGB wire colours [R1], and FPU instructions ([review 229021338](https://store.steampowered.com/app/1444480/)).

---

## 3. What players hate or quit over

### 3.1 It does not teach (the top complaint by far)
- The most-upvoted negative review (243 votes): "it doesn't teach you. It just shows you puzzles" [R10].
- On marketing versus reality: "The way it is marketed makes it seem like a beginner would" [R11].
- Players want to know *why*, not just *how*: "I would love if the hints explained not only how but why" [R12].
- The manual unlocks only *after* the levels where it would have helped. One reviewer quotes the manual mentioning Karnaugh maps after the relevant levels are already done [R10].
- There is only one level per concept and no practice levels: "only one level per new idea" [R39]. A Chinese reviewer compares it to Sisyphus: each new level demands a brand-new idea, and they ask for practice puzzles after each concept ([zh reviews](https://store.steampowered.com/app/1444480/)).
- Players compare it unfavourably with free alternatives: "nandgame much better and free" [R38]; "Game feels like an overpriced textbook." [R37].

### 3.2 Difficulty spikes (named levels)

| Where | Evidence |
|---|---|
| **XOR Gate** (end of Basic Logic) | "everything was intuitive until the XOR gate" [R13]. One player is still stuck on XOR after buying [R46] |
| **Counting Signals** (Arithmetic) | Cited for the "why" problem [R12]. In 2021 the developer added "Double Trouble" to ease it ([news 5 Oct 2021](https://store.steampowered.com/news/app/1444480)) |
| **Binary Racer** | "Binary racer minigame is utterly bizarre" [R44]. A soft-lock was reported in 2023 |
| **Logic Engine**, **Saving Bytes** | Specs are wrong or incomplete: the output must be specific numbers, but the instructions only say "on/off" [R16] |
| **Input Selector** | Players cannot tell what the "correct input byte" is [R17] |
| **Memory chapter** (delay lines, SR latch) | "Got railroaded by the memory section." [R18]. Latches are hidden behind a settings toggle [R43]. SR-latch help threads exist on the [Steam forum](https://steamcommunity.com/app/1444480/discussions/0/3185737486659759242) |
| **Registers** (CPU Architecture) | "after the level “Registers,” the difficulty ramps up a lot" [R14]. One player edited the save file to skip it |
| **2.0 Symphony (32-bit) chapter** | "once you hit the second architecture CPU, the game suddenly shifts" [R15]. Forum threads ask for help with Symphony Counter and Symphony Decoder |
| **Programming / assembly** | "later puzzles are all just programming and the interface for this is tedious" [R45]. A Chinese review says it was faster to hard-code the maze than to use the assembler |
| General | "within three levels you're from practise to super hard stuff" [R47] (a positive review) |

### 3.3 Unclear instructions
- "70% of the work is reverse engineering what they actually want" [R19].
- Inputs are unlabeled, and the objective is hidden behind a button [R23]. A Chinese reviewer says the ISA reference (opcodes) from earlier levels cannot be viewed in later levels, so they have to replay old levels to look up opcodes.

### 3.4 UI and wiring friction
- "the UI is so frustratingly bad that it is nigh unusable" [R20].
- Wires don't follow moved components. The rule players want is to attach wires to the gate so they move with it ("Everything else is just madness.") [R21]. A Chinese reviewer makes the same complaint, and adds that clicking empty canvas accidentally starts a wire.
- Byte wiring is drudgery: "dragging lines across all 8 bits of each byte" [R25]. "unplayable due to sprawl of wires" [R22].
- Debugging is weak: "You can't test your solution past one tick unless it's correct." [R23]. Players want every test run with every failure shown [R24], and want to jump to any truth-table row [R48].
- Signal display: animated arrows are hard to read, and players want solid-coloured "on" wires [R48].
- Basic conventions break: Delete/Backspace don't delete, Esc doesn't deselect, and the truth table is horizontal (a 2026 review that gave up at the NOT gate, [review 231625109](https://store.steampowered.com/app/1444480/)).
- Accessibility: zoom and UI scale are too limited for large displays [R40]. Colour-blind mode is hard to read [R41].
- There is no "par": "no actual indicators in-game on how optimal your solutions are" [R23]; "it really needs some star system" [R42]. In 2.0, scoring unlocks only in later levels ([Steam forum](https://steamcommunity.com/app/1444480/discussions/0/589558792744625316/)).

### 3.5 Performance
- 2021: "the performance is unacceptable" on the Godot engine [R26]. Frame rate dropped with large circuits, and a patch on 13 Oct 2021 fixed the drops in long sessions.
- 2.0 replaced Godot with a custom engine and compiles schematics to machine code. It claims "100x faster" simulation and exhaustive testing for levels of 16 bits or less ([2.0 notes](https://store.steampowered.com/news/app/1444480)). **This is the bar Forge has to clear.**

### 3.6 Bugs, crashes and broken components
- Early access: "This badboy crashes at every single move." [R28]. In 2026: "I dragged a wire and it crashed." [R29].
- An unfixed launch crash: "I sent the logs to the developers over a year ago" [R30].
- Component Factory: custom components behave differently once nested inside another design. The reviewer says it works "for extremely simple circuits but beyond a certain scale" [R27].
- Some 2.0 levels shipped unbeatable without the dev console [R49]. The wiki keeps a "Known issues" page per build.

### 3.7 Saves and profiles
- The 2.0 update was not save-compatible. Players had to switch to an old branch or start over: "did you wipe my original save" [R31]. Version 2.0 also added forced quizzes to re-unlock levels [R31].
- In 2021 an update deleted components from existing solutions [R34].
- There is one global profile and no reset: "the game has one global profile" [R32]; "you simply cannot reset the game progress" [R33]. A parent asked for per-kid profiles, and the developer's answer was to delete the save folder ([Steam forum](https://steamcommunity.com/app/1444480/discussions/0/3112542578511999779)).

### 3.8 Development cadence and late game
- "severe case of scope creep and lack of ability to finish" [R35] (89 votes). The main branch went about two years without updates while the 2.0 rewrite dragged on, from 2023 to 2026.
- The late game (programming) feels like a weak code editor rather than a game [R45].

### 3.9 Tone, art and pricing
- The story put some players off: "existential dread", being eaten, trypophobia-triggering backgrounds [R50]. One review complains about "Ugly AI Art robot" ([review 236091796](https://store.steampowered.com/app/1444480/)).
- On price: "not worth $20 to me" [R36]; "overpriced textbook" [R37]. For years it had no discounts, and a Chinese buyer complained about a sale the week after buying.

### 3.10 Language
- There are only three UI languages. **No Portuguese, Hindi, Traditional Chinese or Spanish.** Brazil left 34 reviews and India 0, which suggests these markets are underserved, not uninterested (TC is PC-only and $20).

---

## 4. Level progression (for coverage comparison)

### 4.1 Classic (v1) campaign, per [StrategyWiki](https://strategywiki.org/wiki/Turing_Complete/Table_of_Contents) and the [official wiki](https://turingcomplete.wiki/wiki/Walkthrough)
- **Basic Logic:** Crude Awakening, NAND Gate, NOT Gate, NOR Gate, OR Gate, AND Gate, Always On, Second Tick, XOR Gate, Bigger OR Gate, Bigger AND Gate, XNOR Gate
- **Arithmetic:** ODD Number of Signals, Double Trouble, Binary Racer, Counting Signals, Double the Number, Byte OR, Byte NOT, Half Adder, Full Adder, Adding Bytes, Negative Numbers, Signed Negator, 1-Bit Decoder, 3-Bit Decoder, Logic Engine
- **Memory:** Circular Dependency, Delayed Lines, Odd Ticks, Bit Inverter, Bit Switch, Input Selector, The Bus, Saving Gracefully, Saving Bytes, Little Box, Counter
- **CPU Architecture ("Overture", 8-bit):** Arithmetic Engine, Registers, Component Factory, Instruction Decoder, Calculations, Program, Conditions, Immediate Values, Turing Complete
- **Programming:** Add 5, Calibrating Laser Cannons, Masking Time, Storage Cracker, Spacial Invasion, The Maze
- **CPU Architecture 2 ("LEG" in v1):** XOR, Byte Constant, Byte XOR, Equality, Unsigned Less, Signed Less, Wide Instructions, Wire Spaghetti, Opcodes, Immediate Values, Conditionals
- **Functions:** Hex Racer, Delay, Shift, RAM, The Product of Nibbles, Divide, Stack, The Lab, PUSH and POP, Functions
- **Assembly Challenges:** AI Showdown, Robot Racing, Unseen Fruit, Delicious Order, Dancing Machine, Tower of Alloy, Planet Names, Water World

### 4.2 Version 2.0 campaign (internal level IDs from the community dump [tc_campaign](https://github.com/blubberdiblub/tc_campaign))
2.0 keeps most of the early levels (decoders 1–3, one-hot encoding, byte mux/less/equal, multiply, divide, mod 4, RNG, sort, binary search, capitalize, circumference, tower and others). It keeps **Overture** (registers, ALU, immediates, program, conditionals) and **replaces LEG with "Symphony"**, a 32-bit design with 4-byte instructions and 13 general-purpose registers:
`symphony_1_nand → 2_io → 3_alu → 4_immediates → 5_jumps → 6_ram → 7_ssd → 8_io_devices → 9_aliases → 10_stack → 11_functions → 12_pipelining → 13_superscalar → 14_speculative_execution`, plus component levels: register 1–3, counter 1–3, decoder, cmp, condition test, **cache / cache entry, memory controller 1–2, hazard (data and structural), pipeline timer, branch predictor**.

### 4.3 Coverage gaps versus Forge's goal (MIT 6.004 plus a GPU)
- **TC now reaches pipelining, superscalar, speculative execution, caches and branch prediction.** On CPU depth it is a serious rival to 6.004's later lectures, so we cannot claim "deeper CPU" as our edge.
- **TC has nothing on GPUs, SIMD, vector lanes, shaders, rasterisation or floating point.** Players have asked for FPU. **Our GPU finale is uncontested.**
- Also absent from TC: CMOS and transistor level (6.004 L1–L3), timing and metastability, finite-state-machine design as its own topic, virtual memory and OS (exceptions, interrupts, processes), multicore and cache coherence, a compiler from a high-level language (6.004's C-to-Beta). TC teaches assembly only.

---

## 5. Gaps nobody fills

| Gap | Evidence of demand | Who fills it today |
|---|---|---|
| **Teach-then-test** (explanations, worked "why", practice sets) | It is the top negative theme [R10–R12, R37–R39] | Nandgame (free, thin), nand2tetris (a course, not a game) |
| **Smooth ramp for true beginners and kids** | Many "too hard" reviews; marketing mismatch [R11] | Nobody |
| **Classroom and teacher tools** (class codes, per-student profiles, dashboards, assignments) | HN teacher stitching together CircuitVerse, Falstad and Nandgame; ASEE paper; parents asking for profiles | CircuitVerse (a simulator, not a game) |
| **Mobile, tablet, Chromebook, web** | Android/tablet request [R46]; TC is PC-only | Nandgame (web, desktop-first) |
| **Localization** (pt-BR, hi, zh-TW, es) | Large zh-CN share proves non-English demand; 0 Hindi reviews | Nobody |
| **GPU / parallel hardware** | FPU requests; nothing exists | Nobody |
| **Visible par and stars from level 1** | [R23], [R42]; 2.0 gates scoring | Zachtronics-style histograms (not for hardware) |
| **Safe saves, multiple profiles, replay** | [R31–R34] | — |
| **Bus-aware, wires-follow-parts editor** | [R21], [R22], [R25] | Logisim Evolution and Digital (tools, not games) |
| **Modding, custom levels with verified scoring** | Promised in TC's 2021–22 posts; still requested in 2026 [R9] | Nobody |
| **3D** | No player asks for it. It is a differentiator, not a demand. Use it as a reward view, not as an editing burden | — |
| **Multiplayer** | No mentions found. Co-op or class "build a CPU together" is speculative | — |

---

## 6. Forge plan: how we beat it

Ordered by impact on TC's biggest weakness (beginners churning) first, then moats.

1. **Teach before every test, in under 60 seconds and by doing.** Each new concept opens with a hands-on micro-widget (toggle inputs, watch a truth table fill in). The puzzle follows, and the "Go deeper" text comes after solving. *Answers:* TC's top complaint, "it doesn't teach you" [R10], and its manual unlocking only after the relevant levels.

2. **A hint ladder that explains why.** Four rungs: nudge → concept recap → partial circuit with the reasoning → full solution with a narrated "why each block works". Hints cost nothing. Using one only marks the star as "assisted". *Answers:* "explain not only how but why" [R12]; players leaving the game for YouTube.

3. **Practice sets and bridge levels at TC's known cliffs.** Every concept gets 2–4 short practice puzzles plus one optional stretch puzzle. Add explicit bridge levels before XOR, counting and population count, decoders and Logic Engine, the mux/input selector, latches, registers, and the jump to 32 bits. *Answers:* the named spikes in §3.2 and "only one level per new idea" [R39].

4. **Specs that cannot be misread.** Every pin is labelled with a name and bit width, with a vertical truth table. Show the objective on screen at all times. Run **all** tests and highlight every failing row and tick. Let players click a row or tick to jump the simulator there. *Answers:* "70% … reverse engineering what they actually want" [R19], plus [R23], [R24], [R48].

5. **A wiring editor that feels like Figma, not MS Paint.** Wires follow parts, auto-route and can be retied. **Buses are first-class** (one 8- or 32-bit wire, split and merge). Net labels and tunnels kill spaghetti. Delete, Backspace and Esc work as expected, with full undo. Signals show as solid colours with a dimmed "off" state. Touch-first gestures. *Answers:* [R20]–[R22], [R25] and the 2026 "gave up at NOT gate" review.

6. **Par, stars and histograms from level 1, framed as Shapez-style throughput.** Every order shows gates, delay and throughput against par, plus a global histogram, from the first level onward. Leaderboards are opt-in. *Answers:* the "no star system" complaints [R23], [R42]. Keeps TC's best meta-game [R5] and removes 2.0's late unlock of scoring.

7. **6.004-correct fundamentals, abstracted on purpose.** Teach the SR latch → D latch → edge-triggered flip-flop → explicit clock first. Only then collapse them into an implicit clock, with a visible "we're hiding this now" moment. No delay-line memory, no hidden settings. *Answers:* the latch and delay-line complaints [R43], [R23] and the 210-vote "Removal of SR Latch / Flip Flop" review [R-memory]. It is also our credibility pitch to teachers.

8. **Chips that always behave the same, plus one-click Replicate.** A packaged chip runs on the same compiled simulation as its contents. Before packaging, a "chip contract" test runs. Shapez-style replication and blueprints reward reuse. *Answers:* the broken TC Component Factory [R27]. Keeps the thing players love most: build a part once, reuse it forever [R4].

9. **Saves you can never lose.** Versioned schemas with automatic migrations (never a forced wipe). Multiple profiles, per-chapter reset and replay. JSON export and import, and optional cloud sync. Breaking content changes are handled by an auto-upgrade that leaves your circuit runnable and marked "needs review". *Answers:* the 2.0 save wipe and forced quizzes [R31], deleted components [R34], one global profile with no reset [R32], [R33].

10. **A simulation that out-runs TC 2.0's "100x faster".** A compiled, bit-parallel simulator in a worker (WebAssembly or WebGPU later). Exhaustive tests up to 16 bits, and target 60 fps at 100k+ gates on a Chromebook. The GPU levels need this anyway. *Answers:* TC's history of performance complaints [R26], and keeps us level with 2.0's new bar.

11. **Assembly and the ISA as first-class tools.** A persistent "datasheet" drawer showing your current ISA, opcode table and memory map in every level. A real editor with syntax colours, inline errors, a step-through debugger, register and memory watch, and breakpoints. Later, a small C-like language that compiles to your own ISA (6.004's compiler unit). *Answers:* the missing ISA reference in later levels (zh review), "programming … interface … tedious" [R45], and the absence of any compiler level in TC.

12. **The GPU finale and beyond-CPU content.** After the CPU (pipeline, cache, branch predictor, all at parity with TC 2.0), add the topics TC lacks: FPU, SIMD lanes, warps and threads, a shader core, a rasteriser that draws a triangle, and multicore. The 3D view is the *payoff*: your chip as a die or city you can fly through. Editing stays 2D. *Answers:* the FPU request; no competitor reaches a GPU. Makes "NAND → GPU" the headline TC can't match.

13. **Localization and reach as a launch feature.** Ship en, pt-BR, fr, hi and zh-TW, and **add zh-CN** (32% of TC's reviews are Simplified Chinese, its second-biggest market). Use a PWA on web, tablet and phone, a lite mode, and offline play. *Answers:* TC's three-language, PC-only reach. Brazil and India are almost absent from TC's reviews.

14. **Classroom mode, free for schools.** Class codes, per-student profiles, a teacher dashboard with progress, stuck-points and hint usage. Assignable level packs mapped to 6.004 lectures and AP CS. CSV export. *Answers:* teachers stitching together CircuitVerse, Falstad and Nandgame (HN), the parent asking for profiles, and the ASEE-paper use case. This is a moat TC has never built.

15. **Honest positioning, a warm tone and a dependable roadmap.** Market three explicit tracks (Kid, Student, Engineer) with an adaptive difficulty slider. A friendly, kid-safe aesthetic with no horror or "being eaten", hand-crafted art and a relaxing soundtrack. A public roadmap, small and frequent releases, and every level playtested by a true novice before release. Ship a level editor with server-verified scoring and Verilog export for parity. Pricing: the core course is free on web (removing the "Nandgame is free" objection), with a paid tier for the endgame, sandbox and cosmetics, plus school licences. *Answers:* the marketing mismatch [R11], tone complaints [R50], scope-creep distrust [R35], "not worth $20" [R36], and TC's promised-but-slow level sharing.

---

## References

Steam reviews (all for app 1444480; the number is Steam's recommendation ID):

- R1 235048246 https://steamcommunity.com/profiles/76561198118584079/recommended/1444480/
- R2 229221190 https://steamcommunity.com/profiles/76561198067884081/recommended/1444480/
- R3 233796365 https://steamcommunity.com/profiles/76561197961586337/recommended/1444480/
- R4 213856486 https://steamcommunity.com/profiles/76561198034558801/recommended/1444480/
- R5 235316674 https://steamcommunity.com/profiles/76561198123453725/recommended/1444480/
- R6 214333603 https://steamcommunity.com/profiles/76561198104491471/recommended/1444480/
- R7 212220014 https://steamcommunity.com/profiles/76561198269062803/recommended/1444480/
- R8 214523704 https://steamcommunity.com/profiles/76561198249164310/recommended/1444480/
- R9 234480441 https://steamcommunity.com/profiles/76561198078405438/recommended/1444480/
- R10 100489278 https://steamcommunity.com/profiles/76561198040835360/recommended/1444480/
- R11 230881461 https://steamcommunity.com/profiles/76561198043024706/recommended/1444480/
- R12 235410182 https://steamcommunity.com/profiles/76561198171185513/recommended/1444480/
- R13 106993331 https://steamcommunity.com/profiles/76561198101935589/recommended/1444480/
- R14 235193435 https://steamcommunity.com/profiles/76561199643789389/recommended/1444480/
- R15 231022505 https://steamcommunity.com/profiles/76561198033429781/recommended/1444480/
- R16 197243639 https://steamcommunity.com/profiles/76561198025505207/recommended/1444480/
- R17 155921138 https://steamcommunity.com/profiles/76561198043940076/recommended/1444480/
- R18 101361386 https://steamcommunity.com/profiles/76561198006919811/recommended/1444480/
- R19 198159511 https://steamcommunity.com/profiles/76561197966870823/recommended/1444480/
- R20 195513735 https://steamcommunity.com/profiles/76561198005728943/recommended/1444480/
- R21 174973822 https://steamcommunity.com/profiles/76561197988819349/recommended/1444480/
- R22 136549041 https://steamcommunity.com/profiles/76561198116682082/recommended/1444480/
- R23 134878453 https://steamcommunity.com/profiles/76561198019896699/recommended/1444480/
- R24 189592895 https://steamcommunity.com/profiles/76561198013055155/recommended/1444480/
- R25 174649167 https://steamcommunity.com/profiles/76561198041184698/recommended/1444480/
- R26 100773638 https://steamcommunity.com/profiles/76561198079612088/recommended/1444480/
- R27 220957366 https://steamcommunity.com/profiles/76561198381826315/recommended/1444480/
- R28 102277271 https://steamcommunity.com/profiles/76561198250536136/recommended/1444480/
- R29 235056016 https://steamcommunity.com/profiles/76561199798657492/recommended/1444480/
- R30 228537654 https://steamcommunity.com/profiles/76561198071630034/recommended/1444480/
- R31 229272086 https://steamcommunity.com/profiles/76561199101024951/recommended/1444480/
- R32 143334387 https://steamcommunity.com/profiles/76561197970993146/recommended/1444480/
- R33 196345511 https://steamcommunity.com/profiles/76561197992894771/recommended/1444480/
- R34 100871438 https://steamcommunity.com/profiles/76561198021880071/recommended/1444480/
- R35 214840797 https://steamcommunity.com/profiles/76561198030290157/recommended/1444480/
- R36 186572734 https://steamcommunity.com/profiles/76561198295823950/recommended/1444480/
- R37 200056282 https://steamcommunity.com/profiles/76561198025032210/recommended/1444480/
- R38 167617634 https://steamcommunity.com/profiles/76561198112183795/recommended/1444480/
- R39 200743442 https://steamcommunity.com/profiles/76561198216981053/recommended/1444480/
- R40 236526288 https://steamcommunity.com/profiles/76561199665627276/recommended/1444480/
- R41 224437005 https://steamcommunity.com/profiles/76561198055632052/recommended/1444480/
- R42 150164401 https://steamcommunity.com/profiles/76561198816179817/recommended/1444480/
- R43 222593613 https://steamcommunity.com/profiles/76561198169347255/recommended/1444480/ (latches behind a setting; delay-line memory)
- R44 237089442 https://steamcommunity.com/profiles/76561198056174066/recommended/1444480/
- R45 135136106 https://steamcommunity.com/profiles/76561198045200479/recommended/1444480/
- R46 229869329 https://steamcommunity.com/profiles/76561198880559541/recommended/1444480/
- R47 230988788 https://steamcommunity.com/profiles/76561199760849650/recommended/1444480/
- R48 122216017 https://steamcommunity.com/profiles/76561197961513272/recommended/1444480/
- R49 222852924 https://steamcommunity.com/profiles/76561197972659595/recommended/1444480/
- R50 203991028 https://steamcommunity.com/profiles/76561198180903563/recommended/1444480/
- R-memory 113669433 (210 votes, "Removal of SR Latch / Flip Flop") https://steamcommunity.com/profiles/76561197979257498/recommended/1444480/

Other sources:
- Steam store: https://store.steampowered.com/app/1444480/Turing_Complete/
- Steam news (2.0 patch notes 15 Jul 2026, breaking-update notice 27 Jun 2026, alien and story post 27 Jul 2026, 2.0 status 24 Feb 2025, Verilog export Sep 2022, Schematic Hub Jul 2022, colour-blind mode Jul 2022, delay buffer Dec 2021): https://store.steampowered.com/news/app/1444480
- Hacker News: https://news.ycombinator.com/item?id=38925307 (2024), https://news.ycombinator.com/item?id=28735441 (2021)
- SteamSpy: https://steamspy.com/app/1444480
- StrategyWiki level list: https://strategywiki.org/wiki/Turing_Complete/Table_of_Contents
- Official community wiki: https://turingcomplete.wiki/wiki/Walkthrough
- Campaign dump (2.0 level IDs): https://github.com/blubberdiblub/tc_campaign
- Steam forum threads: SR Latch https://steamcommunity.com/app/1444480/discussions/0/3185737486659759242 ; profiles for kids https://steamcommunity.com/app/1444480/discussions/0/3112542578511999779 ; 2.0 feedback https://steamcommunity.com/app/1444480/discussions/0/589558792744625316/
- ASEE 2024 paper: https://peer.asee.org/enhancing-student-understanding-of-digital-logic-and-computer-architecture-through-turing-complete-game-challenges
