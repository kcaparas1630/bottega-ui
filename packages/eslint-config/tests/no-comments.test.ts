import { RuleTester } from "@typescript-eslint/rule-tester";
import { noComments } from "../src/no-comments";

const ruleTester = new RuleTester();

ruleTester.run("no-comments", noComments, {
  valid: [
    "const total = 1;",
    '"use client";\nconst total = 1;',
    'const address = "https://example.com/a//b";',
  ],
  invalid: [
    { code: "// a note\nconst total = 1;", errors: [{ messageId: "comment" }] },
    {
      code: "/* a note */ const total = 1;",
      errors: [{ messageId: "comment" }],
    },
    {
      code: "/** Adds up. */\nfunction sum() {}",
      errors: [{ messageId: "comment" }],
    },
    {
      code: "// @ts-expect-error\nconst total: number = 1;",
      errors: [{ messageId: "comment" }],
    },
    {
      code: "// one\n// two\nconst total = 1;",
      errors: [{ messageId: "comment" }, { messageId: "comment" }],
    },
  ],
});
