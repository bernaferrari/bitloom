import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean)
  .filter(
    (file) =>
      !file.endsWith(".lock") &&
      ![".png", ".jpg", ".jpeg", ".gif", ".wasm"].includes(extname(file)),
  );

const findings = [];
for (const file of files) {
  let source;
  try {
    source = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  if (/-----BEGIN (?:RSA|EC|OPENSSH|DSA|PGP )?PRIVATE KEY-----/.test(source)) {
    findings.push(`${file}: private key material`);
  }
  const isTestArtifact = /(?:\.test\.|\.spec\.|\/e2e\/|\/fixtures?\/)/.test(file);
  const lines = source.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (isTestArtifact) return;
    if (/example|placeholder|your[_-]|dummy|replace[_-]?me/i.test(line)) return;
    if (
      /(?:api[_-]?key|secret|access[_-]?token|password)\s*[:=]\s*["'][A-Za-z0-9_./+=-]{24,}["']/i.test(
        line,
      )
    ) {
      findings.push(`${file}:${index + 1}: probable hard-coded credential`);
    }
  });
}

if (findings.length > 0) {
  console.error("Security scan failed:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}
console.log(`Security scan: ${files.length} tracked text files checked`);
