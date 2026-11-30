import { ESLintUtils } from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator.withoutDocs;

export const noComments = createRule({
  meta: {
    defaultOptions: [],
    type: "problem",
    docs: { description: "Source files carry no comments of any kind." },
    messages: {
      comment:
        "Comments are not allowed. A name or a test title carries the meaning instead (ADR 0004).",
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: "comment" });
        }
      },
    };
  },
});
