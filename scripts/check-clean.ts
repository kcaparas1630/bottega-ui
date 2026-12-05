import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: repositoryRoot,
  encoding: "utf8",
}).trim();
const freshClone = mkdtempSync(path.join(tmpdir(), "bottega-check-clean-"));
const withoutScreenshotBaselines = { ...process.env, GIT_LFS_SKIP_SMUDGE: "1" };

function runInFreshClone(command: string, arguments_: string[]) {
  execFileSync(command, arguments_, {
    cwd: freshClone,
    stdio: "inherit",
    env: withoutScreenshotBaselines,
  });
}

console.log(`Checking ${commit.slice(0, 7)} in a fresh clone at ${freshClone}`);

try {
  runInFreshClone("git", ["clone", "--quiet", repositoryRoot, "."]);
  runInFreshClone("git", ["checkout", "--quiet", "--detach", commit]);
  runInFreshClone("bun", ["install", "--frozen-lockfile"]);
  runInFreshClone("bun", ["run", "check"]);
} finally {
  rmSync(freshClone, { recursive: true, force: true, maxRetries: 5 });
}
