import { execFileSync } from "node:child_process";
import path from "node:path";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const playwrightImage = "mcr.microsoft.com/playwright:v1.65.1-noble";
const updating = process.argv.includes("--update");

const stepsInsideContainer = [
  "npm install --global bun@1.2.18 > /dev/null",
  "bun install --frozen-lockfile",
  "bun run build",
  `cd packages/ui && bunx vitest run --project screenshots --passWithNoTests${updating ? " --update" : ""}`,
].join(" && ");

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
