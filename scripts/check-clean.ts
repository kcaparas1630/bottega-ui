import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: repositoryRoot,
  encoding: "utf8",
}).trim();
const freshCloneFolder = mkdtempSync(
  path.join(tmpdir(), "bottega-check-clean-"),
);
const environmentWithoutGitOverrides = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
);
const cloneEnvironment = {
  ...environmentWithoutGitOverrides,
  GIT_LFS_SKIP_SMUDGE: "1",
};

function runInFreshClone(command: string, commandArguments: string[]) {
  execFileSync(command, commandArguments, {
    cwd: freshCloneFolder,
    stdio: "inherit",
    env: cloneEnvironment,
  });
}

function removeFreshClone() {
  try {
    rmSync(freshCloneFolder, { recursive: true, force: true, maxRetries: 5 });
  } catch {
    console.warn(`Could not remove ${freshCloneFolder}. Delete it by hand.`);
  }
}

process.on("SIGINT", () => {
  removeFreshClone();
  process.exit(130);
});

console.log(
  `Checking ${commit.slice(0, 7)} in a fresh clone at ${freshCloneFolder}`,
);

try {
  runInFreshClone("git", ["clone", "--quiet", repositoryRoot, "."]);
  runInFreshClone("git", ["checkout", "--quiet", "--detach", commit]);
  runInFreshClone("bun", ["install", "--frozen-lockfile"]);
  runInFreshClone("bun", ["run", "check"]);
} finally {
  removeFreshClone();
}
