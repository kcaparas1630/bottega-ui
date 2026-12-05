import { execFileSync } from "node:child_process";

export function listRepositoryFiles() {
  return execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter((filePath) => filePath.length > 0);
}
