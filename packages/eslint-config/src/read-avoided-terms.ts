export function readAvoidedTerms(glossary: string): string[] {
  return glossary
    .split(/\r?\n/)
    .filter((line) => line.startsWith("_Avoid_:"))
    .flatMap((line) => line.slice("_Avoid_:".length).split(","))
    .map((term) =>
      term
        .replace(/\(.*\)/, "")
        .trim()
        .toLowerCase(),
    )
    .filter((term) => term.length > 0);
}
