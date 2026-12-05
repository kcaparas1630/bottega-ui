export const catchAllNames = ["lib", "utils", "helpers", "common"];

const componentLayers = new Set(["primitives", "patterns", "sections"]);
const packageSource = "packages/ui/src/";

function listLayerFamilyAndSliceFolders(filePath: string) {
  if (!filePath.startsWith(packageSource)) {
    return [];
  }

  const folders = filePath.slice(packageSource.length).split("/").slice(0, -1);
  const [layer, family, slice] = folders;
  const depths = [1, 2];

  if (layer !== undefined && componentLayers.has(layer) && family && slice) {
    depths.push(3);
  }

  return depths
    .filter((depth) => depth <= folders.length)
    .map((depth) => folders.slice(0, depth));
}

function isCatchAll(folders: readonly string[]) {
  const name = folders.at(-1)?.toLowerCase() ?? "";

  return catchAllNames.includes(name);
}

export function findCatchAllFolders(filePaths: readonly string[]) {
  const catchAll = filePaths
    .flatMap(listLayerFamilyAndSliceFolders)
    .filter(isCatchAll)
    .map((folders) => `${packageSource}${folders.join("/")}`);

  return [...new Set(catchAll)];
}
