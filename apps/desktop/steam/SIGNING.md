# Code signing / notarization (public depot)

Public Mac/Windows Steam builds need real certs. Do **not** commit secrets.

## macOS

1. Apple Developer ID Application certificate in the build keychain.
2. Set in `apps/desktop/electron-builder.yml`:
   ```yaml
   mac:
     identity: "Developer ID Application: Your Name (TEAMID)"
   ```
   Or export at pack time:
   ```bash
   export CSC_LINK=/path/to/certs.p12
   export CSC_KEY_PASSWORD=...
   export APPLE_ID=...
   export APPLE_APP_SPECIFIC_PASSWORD=...
   export APPLE_TEAM_ID=...
   pnpm pack:desktop
   ```
3. Notarize the `.app` / `.dmg` before SteamPipe upload.
4. `scripts/steam-readiness.mjs` warns while `identity: null`; the normal desktop
   release policy records this as `unsigned-local` and the strict verifier fails.

## Windows

1. Authenticode certificate (`.pfx`).
2. At pack time:
   ```bash
   export CSC_LINK=/path/to/cert.pfx
   export CSC_KEY_PASSWORD=...
   pnpm pack:desktop
   ```
3. electron-builder signs `win` targets when `CSC_LINK` is set.

## Honesty

- Do **not** invent or commit certificates, passwords, or AppIDs.
- Local `pack:desktop` with `identity: null` is fine for **internal** Deck QA.
- `pnpm desktop:release:verify:strict` is the public-release gate. It must pass
  only after the artifact is signed and the signing identity is present in the
  generated manifest.
- **Public** depot / store builds require the certs above.
- Signing does **not** replace stranger/Deck soak for 90%+ review claims — automation keeps `readyForNinetyPlusClaim: false` until humans file soaks.

## Verify software still green after signing

```bash
pnpm steam:ship-check
```

Signing does not replace stranger/Deck human gates.
