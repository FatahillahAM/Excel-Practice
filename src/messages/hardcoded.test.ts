import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Every text the app shows comes from `messages` (two languages, 9.9). This
// guard reads the JSX of src/app and src/components: words written as an
// element's text, in an expression inside it, or in an attribute that is
// read or shown. /health is for the developer only.

const src = fileURLToPath(new URL("..", import.meta.url));

/** The same in both languages: the brand, the user's name, "Level" and its short form. */
const SAME = /\b(?:WORKING HARD|with EXCEL|El Zavier|EZ|Level|L)\b/g;
const SHOWN = new Set(["aria-label", "aria-roledescription", "alt", "closeLabel", "intro", "label", "message", "placeholder", "text", "title"]);

/** The words an expression can render: its string literals, through `?:`, `&&`, `??` and templates; not a call's arguments. */
function literals(node: ts.Expression | ts.TemplateLiteral): string[] {
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isTemplateExpression(node)) {
    return [node.head.text, ...node.templateSpans.flatMap((span) => [...literals(span.expression), span.literal.text])];
  }
  if (ts.isParenthesizedExpression(node)) return literals(node.expression);
  if (ts.isConditionalExpression(node)) return [...literals(node.whenTrue), ...literals(node.whenFalse)];
  if (ts.isBinaryExpression(node) && /^(?:&&|\|\||\?\?|\+)$/.test(node.operatorToken.getText())) return [...literals(node.left), ...literals(node.right)];
  return [];
}

function shownTexts(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) found.push(node.text);
    else if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) found.push(...literals(node.expression));
    else if (ts.isJsxAttribute(node) && SHOWN.has(node.name.getText()) && node.initializer) {
      if (ts.isStringLiteral(node.initializer)) found.push(node.initializer.text);
      else if (ts.isJsxExpression(node.initializer) && node.initializer.expression) found.push(...literals(node.initializer.expression));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found.map((text) => text.replace(/\s+/g, " ").trim()).filter((text) => /\p{L}{2}/u.test(text.replace(SAME, "")));
}

const files = globSync("{app,components}/**/*.tsx", { cwd: src }).filter((file) => !file.includes(".test.") && !file.startsWith("app/health/"));

describe("app texts", () => {
  it("are read from `messages`, never written in a component", () => {
    expect(files.length).toBeGreaterThan(60);
    const written = files.flatMap((file) => shownTexts(path.join(src, file)).map((text) => `${file}: ${text}`));
    expect(written).toEqual([]);
  });
});
