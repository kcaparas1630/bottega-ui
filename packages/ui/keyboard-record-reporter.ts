import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Reporter, TestModule, Vitest } from "vitest/node";
import {
  keyboardRecord,
  recordAction,
} from "./src/tokens/tests/keyboard-record";

const browserTestEnding = ".browser.test.tsx";

function recordNameOf(testModule: TestModule) {
  const file = path.basename(testModule.moduleId);
  const inPrimitives = testModule.moduleId
    .split(path.sep)
    .join("/")
    .includes("/src/primitives/");

  return inPrimitives && file.endsWith(browserTestEnding)
    ? file.slice(0, -browserTestEnding.length)
    : undefined;
}

function someTestSkipped(testModule: TestModule) {
  return [...testModule.children.allTests()].some(
    (test) => test.result().state === "skipped",
  );
}

export default class KeyboardRecordReporter implements Reporter {
  private rewritesRecords = false;
  private filteredByName = false;
  private recordsFolder = "";

  onInit(vitest: Vitest) {
    this.rewritesRecords =
      vitest.config.snapshotOptions.updateSnapshot === "all";
    this.filteredByName = Boolean(vitest.config.testNamePattern);
    this.recordsFolder = path.join(vitest.config.root, "accessibility");
  }

  onTestRunEnd(testModules: readonly TestModule[]) {
    const stale: string[] = [];

    for (const testModule of testModules) {
      const name = recordNameOf(testModule);

      if (!name) continue;

      const record = keyboardRecord(
        [...testModule.children.allTests()].map((test) => ({
          name: test.name,
          criteria: test.meta().criteria,
          passed: test.result().state === "passed",
        })),
      );
      const file = path.join(this.recordsFolder, `${name}.keyboard.json`);
      const committed = existsSync(file) ? readFileSync(file, "utf8") : "";

      const action = recordAction({
        filteredByName: this.filteredByName,
        someTestSkipped: someTestSkipped(testModule),
        matches: committed === record,
        rewrites: this.rewritesRecords,
      });

      if (action === "rewrite") writeFileSync(file, record);

      if (action === "stale") stale.push(name);
    }

    if (stale.length > 0) {
      throw new Error(
        `The keyboard records of ${stale.join(", ")} no longer match their tests. Run the browser tests with -u to rewrite them.`,
      );
    }
  }
}
