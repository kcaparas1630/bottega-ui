import path from "node:path";
import { RuleTester } from "@typescript-eslint/rule-tester";
import { noAvoidedGlossaryWords } from "../src/no-avoided-glossary-words";

const root = path.resolve("packages/ui/src");
const options: [{ terms: string[] }] = [
  { terms: ["consumer", "client app", "kit"] },
];
const filename = path.join(root, "primitives", "button", "button.tsx");

const ruleTester = new RuleTester();

ruleTester.run("no-avoided-glossary-words", noAvoidedGlossaryWords, {
  valid: [
    { code: "const hostApp = 1;", filename, options },
    {
      code: "function readMotionToken(tokens: string[]) {}",
      filename,
      options,
    },
    { code: "const consumerism = true;", filename, options },
    { code: "const client = { app: 1 };", filename, options },
    {
      code: 'import { consumerLimit } from "a-library";',
      filename,
      options,
    },
    { code: "library.consumers.total();", filename, options },
  ],
  invalid: [
    {
      code: "function listConsumers() {}",
      filename,
      options,
      errors: [
        {
          messageId: "avoidedWord",
          data: { name: "listConsumers", term: "consumer" },
        },
      ],
    },
    {
      code: "const clientApp = 1;",
      filename,
      options,
      errors: [
        {
          messageId: "avoidedWord",
          data: { name: "clientApp", term: "client app" },
        },
      ],
    },
    {
      code: "const CLIENT_APP = 1;",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "const buttonKITSize = 1;",
      filename,
      options,
      errors: [
        {
          messageId: "avoidedWord",
          data: { name: "buttonKITSize", term: "kit" },
        },
      ],
    },
    {
      code: "class ConsumerSummary {}",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "interface ButtonProps { consumer: number }",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "type Consumer = number;",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "const button = { consumer: 1 };",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "function total(consumer: number) {}",
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: 'import { limit as consumerLimit } from "a-library";',
      filename,
      options,
      errors: [{ messageId: "avoidedWord" }],
    },
    {
      code: "const total = 1;",
      filename: path.join(root, "kits", "total.ts"),
      options,
      errors: [
        {
          messageId: "avoidedWord",
          data: { name: "kits", term: "kit" },
        },
      ],
    },
  ],
});
