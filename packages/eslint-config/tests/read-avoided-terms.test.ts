import { readAvoidedTerms } from "../src/read-avoided-terms";

test("reads every Avoid word from the glossary, without its bracketed note", () => {
  const glossary = [
    "**Expense**:",
    "Money the household paid to a payee.",
    "_Avoid_: Transaction, payment",
    "",
    "**Receipt state**:",
    "_Avoid_: Status (reserved for line statuses)",
    "",
    "**Duplicate**:",
    "A scan whose fingerprint matches.",
  ].join("\n");

  expect(readAvoidedTerms(glossary)).toEqual([
    "transaction",
    "payment",
    "status",
  ]);
});
