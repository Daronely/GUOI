import type { SyntaxNodeRef } from "@lezer/common";
export function syntaxIssue(n: SyntaxNodeRef) {
  return n.type.isError || n.name === "MismatchedCloseTag";
}
