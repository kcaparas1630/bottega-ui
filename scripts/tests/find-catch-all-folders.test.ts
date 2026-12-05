import { findCatchAllFolders } from "../find-catch-all-folders";

describe("finding catch-all folders in the package", () => {
  it("reports a family named for no purpose", () => {
    expect(
      findCatchAllFolders(["packages/ui/src/primitives/utils/format.ts"]),
    ).toEqual(["packages/ui/src/primitives/utils"]);
  });

  it("reports a slice named for no purpose", () => {
    expect(
      findCatchAllFolders(["packages/ui/src/primitives/button/helpers/a.tsx"]),
    ).toEqual(["packages/ui/src/primitives/button/helpers"]);
  });

  it("reports a layer named for no purpose", () => {
    expect(findCatchAllFolders(["packages/ui/src/common/a.ts"])).toEqual([
      "packages/ui/src/common",
    ]);
  });

  it("reports a catch-all folder in the behaviour layer", () => {
    expect(findCatchAllFolders(["packages/ui/src/behaviour/lib/a.ts"])).toEqual(
      ["packages/ui/src/behaviour/lib"],
    );
  });

  it("allows lib for a folder inside a slice", () => {
    expect(
      findCatchAllFolders([
        "packages/ui/src/primitives/button/magnetic/lib/a.ts",
      ]),
    ).toEqual([]);
  });

  it("reports a catch-all name whatever its case", () => {
    expect(
      findCatchAllFolders(["packages/ui/src/primitives/Utils/a.ts"]),
    ).toEqual(["packages/ui/src/primitives/Utils"]);
  });

  it("reports each catch-all folder once", () => {
    expect(
      findCatchAllFolders([
        "packages/ui/src/primitives/utils/a.ts",
        "packages/ui/src/primitives/utils/b.ts",
      ]),
    ).toEqual(["packages/ui/src/primitives/utils"]);
  });

  it("accepts the package as it stands", () => {
    expect(
      findCatchAllFolders([
        "packages/ui/src/primitives/button/button.tsx",
        "packages/ui/src/primitives/button/tests/button.browser.test.tsx",
        "packages/ui/src/tokens/fonts/house.woff2",
        "scripts/lib/a.ts",
      ]),
    ).toEqual([]);
  });
});
