import { createRequire } from "node:module";
import { resolve } from "node:path";
import { build, Platform } from "electron-builder";
import { machineIcon } from "./machine-icon.mjs";

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, "../out/machine");
const electronPackage = require.resolve("electron/package.json");
// The workspace may defer the Electron binary download until its first use.
require("electron");
await build({
  projectDir: root,
  targets: Platform.current().createTarget("dir"),
  publish: "never",
  config: {
    directories: { output: resolve(root, "../machine-unpacked") },
    electronVersion: require(electronPackage).version,
    electronDist: resolve(electronPackage, "../dist"),
    npmRebuild: false,
    mac: { identity: null, ...(process.platform === "darwin" ? { icon: machineIcon() } : {}) },
    win: { signAndEditExecutable: false },
  },
});
