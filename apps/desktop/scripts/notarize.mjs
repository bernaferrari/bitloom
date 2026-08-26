#!/usr/bin/env node
// electron-builder afterSign hook: macOS notarization gate.
//
// Contract:
// - No secrets are ever committed. Everything is read from the environment.
// - electron-builder imports this module at startup and only INVOKES it after
//   a signed macOS build; unsigned builds (CSC_IDENTITY_AUTO_DISCOVERY=false,
//   no CSC_* identity) never reach it. The module therefore has no import-time
//   side effects — all gating lives inside the hook.
// - If APPLE_ID + APPLE_APP_SPECIFIC_PASSWORD are NOT both present, the hook
//   returns immediately: signed local/CI builds pass without notarization.
// - If they ARE present (release runners), notarization must succeed or the
//   build fails loudly. The @electron/notarize wiring is still pending — the
//   hook refuses to pretend an artifact was notarized (tracked in
//   docs/release-evidence/steam-gap-list.md).
//
// Recommended runner env for a signed+notarized release:
//   CSC_NAME (or CSC_LINK + CSC_KEY_PASSWORD)   -> codesign identity
//   APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD       -> notarytool credentials
//   APPLE_TEAM_ID                               -> optional, team-key auth

import { pathToFileURL } from "node:url";

async function afterSign(context) {
  if (!process.env.APPLE_ID || !process.env.APPLE_APP_SPECIFIC_PASSWORD) {
    console.log(
      "notarize: APPLE_ID/APPLE_APP_SPECIFIC_PASSWORD not set — skipping notarization (clean skip)",
    );
    return;
  }
  const appOutDir = context?.appOutDir ?? process.env.NOTARIZE_APP_PATH ?? null;
  if (!appOutDir) {
    throw new Error(
      "notarize: credentials present but no app path — electron-builder context.appOutDir missing (direct runs: set NOTARIZE_APP_PATH)",
    );
  }
  throw new Error(
    `notarize: credentials present but notarization is not wired yet — add @electron/notarize as a dependency and submit ${appOutDir} before the next public release`,
  );
}

export default afterSign;
export { afterSign };

// Direct invocation (`node apps/desktop/scripts/notarize.mjs`) exercises the
// same gate without an electron-builder run: exit 0 on clean skip, 2 on the
// gated edge.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  afterSign({ appOutDir: process.env.NOTARIZE_APP_PATH ?? null }).catch((error) => {
    console.error(String(error?.message ?? error));
    process.exit(2);
  });
}
