import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";

/**
 * A server module may only render a "use client" module's components: calling
 * its functions or reading its constants throws at request time ("Attempted
 * to call … from the server"), which tsc, dom tests and `next build` all miss
 * (/tips in Production, 9.5). Anything not named like a component must
 * therefore not cross over.
 */
const SRC = path.resolve(__dirname, "..");
const ENTRY = /^(page|layout|template|loading|not-found|default|route)\.tsx?$/;
const COMPONENT = /^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/;

const parse = (file: string) => ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest);

function isClient(source: ts.SourceFile): boolean {
  const first = source.statements.at(0);
  return first !== undefined && ts.isExpressionStatement(first) && ts.isStringLiteral(first.expression) && first.expression.text === "use client";
}

function resolve(from: string, spec: string): string | null {
  if (!spec.startsWith("@/") && !spec.startsWith(".")) return null;
  const base = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : path.resolve(path.dirname(from), spec);
  return ["", ".tsx", ".ts", "/index.ts", "/index.tsx"].map((end) => base + end).find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

/** The value names each import or re-export of `source` takes, by module; `*` for a whole module. */
function valueImports(source: ts.SourceFile): { spec: string; names: string[] }[] {
  return source.statements.flatMap((node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      if (clause?.isTypeOnly) return [];
      const bindings = clause?.namedBindings;
      const named = bindings === undefined ? [] : ts.isNamespaceImport(bindings) ? ["*"] : bindings.elements.filter((e) => !e.isTypeOnly).map((e) => (e.propertyName ?? e.name).text);
      return [{ spec: node.moduleSpecifier.text, names: named }];
    }
    if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.exportClause;
      const named = clause && ts.isNamedExports(clause) ? clause.elements.filter((e) => !e.isTypeOnly).map((e) => (e.propertyName ?? e.name).text) : ["*"];
      return [{ spec: node.moduleSpecifier.text, names: named }];
    }
    return [];
  });
}

it("server modules take only components from client modules", () => {
  const queue = globSync("app/**/*.{ts,tsx}", { cwd: SRC })
    .filter((file) => ENTRY.test(path.basename(file)))
    .map((file) => path.join(SRC, file));
  const seen = new Set<string>();
  const wrong: string[] = [];
  let crossings = 0;
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    const source = parse(file);
    if (isClient(source)) continue;
    for (const { spec, names } of valueImports(source)) {
      const target = resolve(file, spec);
      if (target === null || !/\.tsx?$/.test(target)) continue;
      queue.push(target);
      if (!isClient(parse(target))) continue;
      crossings += 1;
      for (const name of names) if (!COMPONENT.test(name)) wrong.push(`${path.relative(SRC, file)}: ${name} from ${path.relative(SRC, target)}`);
    }
  }
  expect(crossings).toBeGreaterThan(10);
  expect(wrong).toEqual([]);
});
