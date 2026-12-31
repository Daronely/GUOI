import { syntaxIssue } from "../src/syntax.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { parser } from "@exercism/codemirror-lang-csharp";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import { html } from "@codemirror/lang-html";
for (const [name, grammar, valid, invalid] of [
  [
    "C#",
    parser,
    "class A { static void Main() { int value = 5; } }",
    "class A { static void Main( { int value = ; } }",
  ],
  [
    "C",
    cpp().language.parser,
    "int main() { return 0; }",
    "int main() { return (1; }",
  ],
  [
    "Java",
    java().language.parser,
    "class A { public static void main(String[] args) {} }",
    "class A { public static void main( {} }",
  ],
  [
    "Python",
    python().language.parser,
    "def hello():\n    return 3",
    "def hello(:\n    return 3",
  ],
  ["HTML", html().language.parser, "<div>test</div>", "<div></span>"],
])
  test(name + " distinguishes valid and broken syntax", () => {
    const errors = (code) => {
      let count = 0;
      grammar.parse(code).iterate({
        enter(n) {
          if (syntaxIssue(n)) count++;
        },
      });
      return count;
    };
    assert.equal(errors(valid), 0);
    assert.ok(errors(invalid) > 0);
  });
