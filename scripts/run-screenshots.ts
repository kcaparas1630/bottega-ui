import { execFileSync } from "node:child_process";
import { closeSync, existsSync, openSync, readSync } from "node:fs";
import path from "node:path";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const playwrightImage = "mcr.microsoft.com/playwright:v1.65.1-noble";
const updating = process.argv.includes("--update");
const pointerSignature = "version https://git-lfs";

function startsLikeAnLfsPointer(filePath: string) {
  const start = Buffer.alloc(pointerSignature.length);
  const descriptor = openSync(path.join(repositoryRoot, filePath), "r");

  readSync(descriptor, start, 0, start.length, 0);
  closeSync(descriptor);

  return start.toString("utf8") === pointerSignature;
}

function listBaselinesStillAsPointers() {
  return execFileSync(
    "git",
    ["ls-files", "packages/ui/src/**/__screenshots__/**/*.png"],
    { cwd: repositoryRoot, encoding: "utf8" },
  )
    .split("\n")
    .filter((filePath) => filePath.length > 0)
    .filter((filePath) => existsSync(path.join(repositoryRoot, filePath)))
    .filter((filePath) => startsLikeAnLfsPointer(filePath));
}

const stepsInsideContainer = [
  "npm install --global bun@1.2.18 > /dev/null",
  "bun install --frozen-lockfile",
  "bun run build",
  `bun run --cwd packages/ui test:screenshots${updating ? " --update" : ""}`,
].join(" && ");

const baselinesStillAsPointers = listBaselinesStillAsPointers();

if (baselinesStillAsPointers.length > 0) {
  console.error(
    `${String(baselinesStillAsPointers.length)} screenshot baselines are Git LFS pointers, not images. Install Git LFS, then run: git lfs install --skip-repo && git lfs pull`,
  );
  process.exitCode = 1;
} else {
  execFileSync(
    "docker",
    [
      "run",
      "--rm",
      "--ipc=host",
      "--volume",
      `${repositoryRoot}:/repository`,
      "--volume",
      "bottega-ui-linux-node-modules:/repository/node_modules",
      "--volume",
      "bottega-ui-linux-package-node-modules:/repository/packages/ui/node_modules",
      "--workdir",
      "/repository",
      playwrightImage,
      "bash",
      "-c",
      stepsInsideContainer,
    ],
    { stdio: "inherit" },
  );
}
