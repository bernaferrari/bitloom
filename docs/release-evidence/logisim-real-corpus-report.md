# Logisim real-project corpus report

Measured 2026-08-29 from the versioned manifest at
`test-vectors/logisim/real-corpus/manifest.json`.

## Corpus provenance

The corpus contains five original `.circ` projects from
[Digital-Logic-Design-Lab](https://github.com/nishatrhythm/Digital-Logic-Design-Lab),
commit `b13b94f71f922d12e3ca52d90732e8846f88c56d`, distributed under its included
MIT license. Each file is retained verbatim and SHA-256 pinned in the manifest.
The package test verifies both the hashes and the license before measuring behavior.

## Results

| Project                   | Import         | Native export | Observed blocking data                                            |
| ------------------------- | -------------- | ------------- | ----------------------------------------------------------------- |
| Half Adder                | mixed, visible | rejected      | decorative `Text` components                                      |
| Full Adder                | mixed, visible | rejected      | decorative `Text` components                                      |
| 2-bit Comparator          | mixed, visible | rejected      | decorative `Text` components                                      |
| 8:1 Multiplexer           | mixed, visible | rejected      | decorative `Text` and `ROM` components                            |
| Incomplete Shift Register | mixed, visible | rejected      | decorative `Text`, `D Flip-Flop`, and `Shift Register` components |

These are real-world files, not silently sanitized fixtures. The measured result is
deliberately mixed/rejected: supported gates remain inspectable, while unsupported
components are reported and block `.circ` export. This demonstrates fail-closed
behavior rather than claiming semantic preservation that the current subset cannot
prove.

## Application-level evidence

The desktop Chromium workflow in `apps/web/e2e/logisim-roundtrip.spec.ts` now
uses external XOR anchor coordinates measured against the pinned 4.1.0 binary.
It verifies import, native simulation, editing, download, reopening, and repeated
truth checks. The download is explicitly tagged as a native round-trip extension,
not independently verified standard Logisim export. Wire polylines and explicit
pin identities survive that native round trip. A separate standard-export browser
flow now downloads an XOR without native extensions, reopens it, and passes all
four truth rows. The downloaded file also passed those rows in the pinned
external engine. This scalar export result does not change the real-corpus
limitations below.

Unsupported constructs produce zero placement. A separate case covers components
that the parser maps but whose external appearance is not verified: the report
shows the conversion failure and places nothing. The native primitive case uses
an explicit native-coordinate marker and checks classification round-trip only.
It does not establish external geometry or behavioral parity for those primitives.

The package-level `nativeRoundtrip.test.ts` applies semantic IR export/reopen to
every exact row in `useful-subset.matrix.json`, while `realCorpus.test.ts` runs the
versioned real-project corpus above. Together these are the reproducible gates; no
application-level behavior is claimed for a real project row whose import is mixed.

## Reference engine attempt

The authoritative reference is Logisim-evolution v4.1.0 from the official
`logisim-evolution/logisim-evolution` GPL-3 repository. The downloaded all-in-one
JAR is pinned by SHA-256:

`fe6386a3217a591bcc311a4eda49e1f43a389b499dd3d0f6f40f344fc85f2577`

The documented `--test-vector` command was attempted with Homebrew OpenJDK 21
(required class-file version) and with the committed `.circ` fixtures. `--version`
works, but test execution cannot start on this headless macOS host: the application
constructs a Swing dialog and exits with `java.awt.HeadlessException` when
`DISPLAY` is unset. Reproduction:

```sh
java -Djava.awt.headless=true -jar logisim-evolution-4.1.0-all.jar --version
java -Djava.awt.headless=true -jar logisim-evolution-4.1.0-all.jar \
  --test-vector main vectors.txt test-vectors/logisim/fixtures/comb-not.circ
# java.awt.HeadlessException in com.cburch.logisim.Main.main(Main.java:81)
```

The same check is reproducible without relying on an unpinned local invocation:

```sh
pnpm exec node scripts/check-logisim-reference.mjs \
  --java /opt/homebrew/opt/openjdk@21/bin/java \
  --jar /path/to/logisim-evolution-4.1.0-all.jar
```

It verifies the JAR hash before probing `--version` and `--test-vector`, and emits
`reference_status=blocked` for the headless Swing failure (or
`reference_status=pass` if a display-backed host is supplied).

The five real-project files above still have no reference-engine truth comparison.
A separate public-API headless probe now loads an independently authored scalar
fixture and verifies 112 vectors in Logisim itself and after native editor import.
That narrower result, its command, and its limits are recorded in
`scripts/logisim-reference/README.md`; it does not change this corpus's rejection
status. A separate standard scalar exporter now has bounded external-engine
evidence, documented in the same README; that does not establish export support
for these five projects. The official
CLI syntax and test-vector behavior are documented in
[Logisim-evolution's test-vector guide](https://github.com/logisim-evolution/logisim-evolution/blob/main/docs/test_vector.md),
and the GPL-3 licensing is documented by the [official repository](https://github.com/logisim-evolution/logisim-evolution).
