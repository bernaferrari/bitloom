# External port geometry probe

`PortProbe.java` is independently authored interoperability tooling. It invokes
component factories in a separately supplied Logisim-evolution binary and prints
observable port positions. No upstream implementation, tests, artwork, or icons
are copied. The external JAR is not a runtime dependency or committed artifact.

The reference is the official [4.1.0 release](https://github.com/logisim-evolution/logisim-evolution/releases/tag/v4.1.0),
SHA-256 `fe6386a3217a591bcc311a4eda49e1f43a389b499dd3d0f6f40f344fc85f2577`.
Use Java 21 or later. Verify the committed 111 observations with:

```sh
node scripts/check-logisim-port-reference.mjs \
  --java /opt/homebrew/opt/openjdk@21/bin/java \
  --jar .local/logisim-reference/logisim-evolution-4.1.0-all.jar
```

The runner validates the binary hash before execution and compares every port,
direction, and ordering against `test-vectors/logisim/reference-ports.json`.
The probe works headlessly even though the existing full CLI vector runner hits
a Swing initialization failure on this host. This proves geometry only, not
external simulator truth or complete file interoperability.

The independently implemented `externalPorts.ts` is checked against these
observations. It is deliberately separate from historical `ports.ts` fixtures,
whose positions differ from the external defaults. The external topology resolver
and native placement converter preserve electrical connections by pin identity.
Both application import entry points now use this converter for external files.
The browser XOR fixture uses external anchors and exercises import, edit, native
export, and reopen. Export still uses a tagged native round-trip extension; it
does not yet produce verified standard Logisim geometry.
