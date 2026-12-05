const catchAllNames = new Set(["lib", "utils", "helpers", "common"]);
const componentLayers = new Set(["primitives", "patterns", "sections"]);
const packageSource = "packages/ui/src/";

function listNamedFolders(filePath: string) {
  if (!filePath.startsWith(packageSource)) {
    return [];
  }

  const folders = filePath.slice(packageSource.length).split("/").slice(0, -1);
  const [layer, family, slice] = folders;
  const named = [folders.slice(0, 1), folders.slice(0, 2)];

  if (layer !== undefined && componentLayers.has(layer) && family && slice) {
    named.push(folders.slice(0, 3));
  }

  return named.filter((path) => path.length > 0).map((path) => path.join("/"));
}

export function findCatchAllFolders(filePaths: readonly string[]) {
  const catchAll = filePaths
    .flatMap(listNamedFolders)
    .filter((folder) => catchAllNames.has(folder.split("/").at(-1) ?? ""))
    .map((folder) => `${packageSource}${folder}`);

  return [...new Set(catchAll)];
}
