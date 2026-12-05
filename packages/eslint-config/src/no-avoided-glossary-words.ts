import path from "node:path";
import {
  AST_NODE_TYPES,
  ESLintUtils,
  type TSESLint,
  type TSESTree,
} from "@typescript-eslint/utils";

const createRule = ESLintUtils.RuleCreator.withoutDocs;

function splitIntoWords(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word.length > 0)
    .map((word) => word.toLowerCase());
}

function isFormOf(word: string, termWord: string, isLastWord: boolean) {
  if (word === termWord) {
    return true;
  }

  if (!isLastWord) {
    return false;
  }

  const plurals = [`${termWord}s`, `${termWord}es`];
  if (termWord.endsWith("y")) {
    plurals.push(`${termWord.slice(0, -1)}ies`);
  }

  return plurals.includes(word);
}

function startsWithTerm(
  words: readonly string[],
  termWords: readonly string[],
) {
  return termWords.every((termWord, offset) => {
    const word = words[offset];
    const isLastWord = offset === termWords.length - 1;

    return word !== undefined && isFormOf(word, termWord, isLastWord);
  });
}

function containsTerm(words: readonly string[], term: string) {
  const termWords = term.split(/\s+/);
  for (let start = 0; start < words.length; start++) {
    if (startsWithTerm(words.slice(start), termWords)) {
      return true;
    }
  }

  return false;
}

function findAvoidedTerm(name: string, terms: readonly string[]) {
  const words = splitIntoWords(name);

  return terms.find((term) => containsTerm(words, term));
}

type NamedNode =
  | TSESTree.Property
  | TSESTree.PropertyDefinition
  | TSESTree.MethodDefinition
  | TSESTree.TSPropertySignature
  | TSESTree.TSMethodSignature;

function readKeyName(node: NamedNode): string | undefined {
  if (node.computed) {
    return undefined;
  }

  if (node.key.type === AST_NODE_TYPES.Identifier) {
    return node.key.name;
  }

  if (
    node.key.type === AST_NODE_TYPES.Literal &&
    typeof node.key.value === "string"
  ) {
    return node.key.value;
  }

  return undefined;
}

function isImportedUnderItsOwnName(definition: TSESLint.Scope.Definition) {
  return (
    definition.node.type === AST_NODE_TYPES.ImportSpecifier &&
    definition.node.imported.type === AST_NODE_TYPES.Identifier &&
    definition.node.imported.name === definition.node.local.name
  );
}

function listDeclaringIdentifiers(scopes: readonly TSESLint.Scope.Scope[]) {
  const definitions = scopes
    .flatMap((scope) => scope.variables)
    .flatMap((variable) => variable.defs)
    .filter((definition) => !isImportedUnderItsOwnName(definition));

  return new Set(definitions.map((definition) => definition.name));
}

interface GlossaryOptions {
  terms: string[];
}

export const noAvoidedGlossaryWords = createRule<
  [GlossaryOptions],
  "avoidedWord"
>({
  meta: {
    defaultOptions: [{ terms: [] }],
    type: "problem",
    docs: {
      description: "Names use glossary terms, never a word from an Avoid line.",
    },
    messages: {
      avoidedWord:
        '"{{name}}" uses "{{term}}", which GLOSSARY.md lists under Avoid. Use the glossary term instead.',
    },
    schema: [
      {
        type: "object",
        properties: {
          terms: { type: "array", items: { type: "string" } },
        },
        required: ["terms"],
        additionalProperties: false,
      },
    ],
  },
  create(context, [{ terms }]) {
    function checkName(name: string, node: TSESTree.Node) {
      const term = findAvoidedTerm(name, terms);
      if (term !== undefined) {
        context.report({
          node,
          messageId: "avoidedWord",
          data: { name, term },
        });
      }
    }

    function checkKey(node: NamedNode) {
      const name = readKeyName(node);
      if (name !== undefined) {
        checkName(name, node.key);
      }
    }

    return {
      Program(program) {
        const relativePath = path.relative(context.cwd, context.filename);
        for (const segment of relativePath.split(path.sep)) {
          checkName(segment.replace(/\..*$/, ""), program);
        }
      },
      "Program:exit"() {
        const scopes = context.sourceCode.scopeManager?.scopes ?? [];
        for (const identifier of listDeclaringIdentifiers(scopes)) {
          if (identifier.type === AST_NODE_TYPES.Identifier) {
            checkName(identifier.name, identifier);
          }
        }
      },
      Property(node) {
        if (node.parent.type === AST_NODE_TYPES.ObjectExpression) {
          checkKey(node);
        }
      },
      PropertyDefinition: checkKey,
      MethodDefinition: checkKey,
      TSPropertySignature: checkKey,
      TSMethodSignature: checkKey,
      TSEnumMember(node) {
        if (node.id.type === AST_NODE_TYPES.Identifier) {
          checkName(node.id.name, node.id);
        }
      },
    };
  },
});
