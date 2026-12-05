import { catchAllNames, findCatchAllFolders } from "./find-catch-all-folders";
import { listRepositoryFiles } from "./list-repository-files";

const catchAllFolders = findCatchAllFolders(listRepositoryFiles());

if (catchAllFolders.length > 0) {
  console.error(
    `A layer, family or slice is named for what it holds, never ${catchAllNames.join(", ")}. A folder inside a slice may use those names. Found:`,
  );

  for (const folder of catchAllFolders) {
    console.error(`  ${folder}`);
  }

  process.exitCode = 1;
} else {
  console.log("No layer, family or slice is a catch-all folder.");
}
