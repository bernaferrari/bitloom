# Source and clean-room notes

## License posture

Circuit Studio is **MIT**. Logisim-evolution is **GPLv3**.

We do **not**:

- Copy, translate, or adapt Logisim-evolution Java source
- Reuse their tests, artwork, icons, or board images
- Reproduce copyrighted datasheet text wholesale

We **do**:

- Independently implement visual circuit editing and simulation
- Use public electrical standards and independently derived truth tables
- Treat Logisim file formats as interoperability targets with secure parsers
- Classify every imported object (Exact / Equivalent / Approximated / Opaque / Unsupported)

## OpenCode relationship

OpenCode is an integration boundary only, via a future narrow `AgentRuntime`
adapter. Circuit semantics, Yjs documents, renderer, and simulator do not import
OpenCode internals.

## Dependencies (M0)

All M0 runtime dependencies are MIT/Apache-2.0/BSD-class open source
(TypeScript, SolidJS, Vite, Electron, Vitest, Ajv, YAML, etc.). Review LICENSE
files before adding packages.
