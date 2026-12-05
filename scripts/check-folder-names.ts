import { execFileSync } from "node:child_process";
import { findCatchAllFolders } from "./find-catch-all-folders";

const repositoryFiles = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .split("\n")
  .filter((filePath) => filePath.length > 0);

const catchAllFolders = findCatchAllFolders(repositoryFiles);

if (catchAllFolders.length > 0) {
  console.error(
    "A layer, family or slice is named for what it holds, never lib, utils, helpers or common. lib is allowed only as a segment inside a slice. Found:",
  );

  for (const folder of catchAllFolders) {
    console.error(`  ${folder}`);
  }

  process.exitCode = 1;
} else {
  console.log("No layer, family or slice is a catch-all folder.");
}
