import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ModSample } from "../decks/day-9-codes";

/** Runs a multi-file sample with real Node ES modules and returns what it prints. */
export function runModule(sample: ModSample): string[] {
  const dir = mkdtempSync(join(tmpdir(), "day9-"));
  try {
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    for (const [name, code] of Object.entries(sample.files)) writeFileSync(join(dir, name), code);
    writeFileSync(join(dir, "main.js"), sample.main);
    try {
      const out = execFileSync("node", ["main.js"], {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 15000,
      });
      return out.replace(/\n$/, "").split("\n");
    } catch (e) {
      const err = e as { stdout?: string; stderr?: string };
      const lines = (err.stdout ?? "")
        .replace(/\n$/, "")
        .split("\n")
        .filter((l) => l !== "");
      const m = [...(err.stderr ?? "").matchAll(/^(\w*Error): (.*)$/gm)].pop();
      return m ? [...lines, `${m[1]}: ${m[2]}`] : lines;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
