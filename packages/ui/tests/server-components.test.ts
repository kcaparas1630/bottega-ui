import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";

const source = path.join(import.meta.dirname, "..", "src");

function componentFiles(layer: string) {
  return readdirSync(path.join(source, layer), { recursive: true })
    .map(String)
    .filter(
      (file) =>
        /\.tsx?$/.test(file) &&
        !file.includes("tests") &&
        !file.endsWith(".d.ts"),
    )
    .map((file) => path.join(source, layer, file));
}

function isClientModule(text: string) {
  return /^\s*["']use client["']/.test(text);
}

function usesClientReact(text: string) {
  return /\b(createContext|useContext|useState|useEffect|useLayoutEffect|useRef|useId|useSyncExternalStore)\b/.test(
    text,
  );
}

function functionsHandedToComponents(file: string, text: string) {
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const declaredFunctions = new Set<string>();
  const handed: string[] = [];

  tree.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name !== undefined) {
      declaredFunctions.add(node.name.text);
    }
  });

  function visitValue(node: ts.Node) {
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      handed.push(node.getText().slice(0, 40));

      return;
    }

    if (ts.isIdentifier(node) && declaredFunctions.has(node.text)) {
      handed.push(node.text);

      return;
    }

    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isPropertyAssignment(property)) {
          visitValue(property.initializer);
        }
      }
    }
  }

  function visit(node: ts.Node) {
    if (
      ts.isJsxAttribute(node) &&
      node.initializer !== undefined &&
      ts.isJsxExpression(node.initializer) &&
      node.initializer.expression !== undefined
    ) {
      visitValue(node.initializer.expression);
    }

    node.forEachChild(visit);
  }

  visit(tree);

  return handed;
}

test("every component file that uses context or state is marked as a client module", () => {
  const unmarked = [
    ...componentFiles("behaviour"),
    ...componentFiles("primitives"),
  ]
    .filter((file) => file.endsWith(".tsx"))
    .filter((file) => {
      const text = readFileSync(file, "utf8");

      return usesClientReact(text) && !isClientModule(text);
    })
    .map((file) => path.relative(source, file));

  expect(unmarked).toEqual([]);
});

test("a styled component that hands a function to another component is marked as a client module, so it can be used in a server page", () => {
  const unmarked = componentFiles("primitives")
    .filter((file) => file.endsWith(".tsx"))
    .flatMap((file) => {
      const text = readFileSync(file, "utf8");

      return isClientModule(text)
        ? []
        : functionsHandedToComponents(file, text).map(
            (handed) => `${path.relative(source, file)}: ${handed}`,
          );
    });

  expect(unmarked).toEqual([]);
});

test("the Next.js server page renders every component the package exports", async () => {
  const exported: Record<string, unknown> = await import("bottega-ui");
  const page = readFileSync(
    path.join(
      import.meta.dirname,
      "..",
      "..",
      "server-page",
      "app",
      "page.tsx",
    ),
    "utf8",
  );
  const components = Object.entries(exported)
    .filter(
      ([name, value]) => /^[A-Z]/.test(name) && typeof value === "function",
    )
    .map(([name]) => name);
  const missing = components.filter(
    (name) =>
      ![" ", ">", "/", String.fromCharCode(10)].some((next) =>
        page.includes(`<${name}${next}`),
      ),
  );

  expect(components.length).toBeGreaterThan(10);
  expect(missing).toEqual([]);
});
