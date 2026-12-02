const packageSource = "^packages/ui/src/";
const componentLayers = "(?:primitives|patterns|sections)";
const familyFile = `^packages/ui/src/${componentLayers}/[^/]+/`;
const familyOrSliceEntry = [
  `^packages/ui/src/${componentLayers}/[^/]+/index\\.tsx?$`,
  `^packages/ui/src/${componentLayers}/[^/]+/[^/]+/index\\.tsx?$`,
];

const site = "apps/catalogue-site";
const sliceLayers = "(?:screens|widgets|features)";
const siteSliceRoot = `^${site}/src/(${sliceLayers}/[^/]+)/`;
const siteSliceInternals = `^${site}/src/${sliceLayers}/[^/]+/(?!index\\.tsx?$)`;
const siteSliceRootFile = `^${site}/src/${sliceLayers}/[^/]+/(?!index\\.tsx?$)[^/]+$`;
const siteSliceEntryComment =
  "A catalogue site slice is imported only through its index.ts.";

const baseUi = "(^|/)node_modules/@base-ui(-components)?/";
const animationLibraries =
  "(^|/)node_modules/(gsap|@gsap|three|@react-three|motion|framer-motion)/";

const packageLayersBottomToTop = [
  "tokens",
  "behaviour",
  "primitives",
  "patterns",
  "sections",
];

const packageLayerRules = packageLayersBottomToTop
  .slice(0, -1)
  .map((layer, index) => {
    const higherLayers = packageLayersBottomToTop.slice(index + 1);

    return {
      name: `package-${layer}-imports-downward-only`,
      comment: `A package layer imports only the layers below it. ${layer} may not import ${higherLayers.join(", ")}.`,
      severity: "error",
      from: { path: `${packageSource}${layer}/` },
      to: { path: `${packageSource}(${higherLayers.join("|")})/` },
    };
  });

const siteLayersTopToBottom = [
  "setup",
  "screens",
  "widgets",
  "features",
  "shared",
];

const siteLayerRules = siteLayersTopToBottom.slice(1).map((layer, index) => {
  const higherLayers = siteLayersTopToBottom.slice(0, index + 1);

  return {
    name: `site-${layer}-imports-downward-only`,
    comment: `A catalogue site layer imports only the layers below it. ${layer} may not import ${higherLayers.join(", ")}.`,
    severity: "error",
    from: { path: `^${site}/src/${layer}/` },
    to: { path: `^${site}/src/(${higherLayers.join("|")})/` },
  };
});

export default {
  forbidden: [
    {
      name: "no-circular",
      comment: "No dependency cycles anywhere.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    ...packageLayerRules,
    {
      name: "only-the-behaviour-layer-imports-base-ui",
      comment:
        "Base UI is hidden behind the behaviour layer (ADR 0003). Nothing else, in the package or the catalogue site, imports it.",
      severity: "error",
      from: { pathNot: `${packageSource}behaviour/` },
      to: { path: baseUi },
    },
    {
      name: "the-core-package-animates-with-css-only",
      comment:
        "The core package adds no animation library. GSAP arrives behind its own optional entry point, with its own rule.",
      severity: "error",
      from: { path: packageSource },
      to: { path: animationLibraries },
    },
    {
      name: "package-never-imports-the-catalogue-site",
      comment: "The package knows nothing about the apps that use it.",
      severity: "error",
      from: { path: "^packages/" },
      to: { path: "^apps/" },
    },
    {
      name: "family-through-its-entry-points-from-outside",
      comment:
        "Outside a family, a family and its slices are imported only through their index.ts.",
      severity: "error",
      from: { path: `^packages/ui/src/(${componentLayers}/[^/]+)/` },
      to: {
        path: familyFile,
        pathNot: [`^packages/ui/src/$1/`, ...familyOrSliceEntry],
      },
    },
    {
      name: "family-through-its-entry-points-from-lower-layers",
      comment:
        "Outside a family, a family and its slices are imported only through their index.ts.",
      severity: "error",
      from: { path: packageSource, pathNot: familyFile },
      to: { path: familyFile, pathNot: familyOrSliceEntry },
    },
    {
      name: "styled-slice-reaches-the-package-only-by-its-public-names",
      comment:
        "A styled slice is ejected into a host app as it stands, so anything outside its own family is imported through @bottega/ui, @bottega/ui/behaviour or @bottega/ui/tokens, never by a relative path (ADR 0007).",
      severity: "error",
      from: {
        path: `^packages/ui/src/(${componentLayers}/[^/]+)/`,
        pathNot: "/tests/",
      },
      to: {
        path: "^packages/ui/src/",
        pathNot: "^packages/ui/src/$1/",
        dependencyTypesNot: ["aliased-tsconfig"],
      },
    },
    {
      name: "slice-never-imports-a-sibling-slice",
      comment:
        "A slice is ejected alone, so it never imports another slice of its family. It may import its family's base component.",
      severity: "error",
      from: { path: `^packages/ui/src/(${componentLayers}/[^/]+)/([^/]+)/` },
      to: {
        path: `^packages/ui/src/$1/[^/]+/`,
        pathNot: `^packages/ui/src/$1/$2/`,
      },
    },
    {
      name: "site-reaches-the-package-only-by-its-name",
      comment:
        "The catalogue site imports the package as a host app does, through @bottega/ui, never through a path into packages/.",
      severity: "error",
      from: { path: `^${site}/` },
      to: {
        path: "^packages/",
        dependencyTypes: ["local", "aliased-tsconfig"],
      },
    },
    {
      name: "site-app-imports-only-setup-and-screens",
      comment:
        "Files under app/ re-export routes from the setup and screens layers only.",
      severity: "error",
      from: { path: `^${site}/app/` },
      to: { path: `^${site}/src/(?!setup/|screens/)` },
    },
    ...siteLayerRules,
    {
      name: "site-slice-through-index-from-outside-slices",
      comment: siteSliceEntryComment,
      severity: "error",
      from: { pathNot: siteSliceRoot },
      to: { path: siteSliceInternals },
    },
    {
      name: "site-slice-through-index-from-other-slices",
      comment: siteSliceEntryComment,
      severity: "error",
      from: { path: siteSliceRoot },
      to: { path: siteSliceInternals, pathNot: `^${site}/src/$1/` },
    },
    {
      name: "site-slice-root-holds-only-its-index",
      comment:
        "A catalogue site slice keeps its files in segments (ui/, model/, lib/). Only index.ts sits at its root.",
      severity: "error",
      from: {},
      to: { path: siteSliceRootFile },
    },
    {
      name: "site-slice-never-imports-a-sibling",
      comment: "A slice never imports another slice on its own layer.",
      severity: "error",
      from: { path: `^${site}/src/(screens|widgets|features)/([^/]+)/` },
      to: { path: `^${site}/src/$1/`, pathNot: `^${site}/src/$1/$2/` },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: {
      path: "(^|/)(node_modules|\\.impeccable|\\.next|dist|\\.git|\\.husky)/",
    },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      extensions: [".ts", ".tsx", ".js", ".mjs", ".json"],
      conditionNames: ["import", "require", "node", "default", "types"],
    },
  },
};
