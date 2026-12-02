import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sassdoc from "sassdoc";
import { describe, expect, it } from "vitest";

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const componentThemesRoot = path.join(
  packageRoot,
  "sass",
  "themes",
  "components",
);

function closingParenthesis(source: string, openingIndex: number): number {
  let depth = 0;
  let quote = "";

  for (let index = openingIndex; index < source.length; index += 1) {
    const character = source[index];

    if (quote) {
      if (character === "\\") {
        index += 1;
      } else if (character === quote) {
        quote = "";
      }
      continue;
    }

    if (character === "'" || character === '"') {
      quote = character;
    } else if (character === "(") {
      depth += 1;
    } else if (character === ")") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }

  throw new Error("Unclosed component theme function parameter list.");
}

function splitParameters(source: string): string[] {
  const parameters: string[] = [];
  let start = 0;
  let depth = 0;
  let quote = "";

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quote) {
      if (character === "\\") {
        index += 1;
      } else if (character === quote) {
        quote = "";
      }
      continue;
    }

    if (character === "'" || character === '"') {
      quote = character;
    } else if (character === "(" || character === "[" || character === "{") {
      depth += 1;
    } else if (character === ")" || character === "]" || character === "}") {
      depth -= 1;
    } else if (character === "," && depth === 0) {
      parameters.push(source.slice(start, index));
      start = index + 1;
    }
  }

  if (source.slice(start).trim()) parameters.push(source.slice(start));
  return parameters;
}

function withoutCommentsAndStringLiterals(code: string): string {
  const withoutStrings = code.replace(
    /(["'])(?:\\.|(?!\1)[\s\S])*?\1/gu,
    (literal) =>
      [...literal.matchAll(/#\{([^}]*)\}/gu)]
        .map(([, expression]) => withoutCommentsAndStringLiterals(expression))
        .join(" "),
  );

  return withoutStrings
    .replace(/\/\*[\s\S]*?\*\//gu, "")
    .replace(/\/\/.*$/gmu, "");
}

function hasVariableReference(code: string, variable: string): boolean {
  const executableCode = withoutCommentsAndStringLiterals(code);
  let index = executableCode.indexOf(variable);

  while (index !== -1) {
    const next = executableCode[index + variable.length];
    if (!next || !/[\w-]/u.test(next)) return true;
    index = executableCode.indexOf(variable, index + 1);
  }

  return false;
}

describe("Sass variable reference scan", () => {
  it.each([
    { code: "$background", expected: true },
    { code: '"plain $background"', expected: false },
    { code: 'content: "#{$background}"', expected: true },
    { code: `content: "#{ '$background' }"`, expected: false },
    { code: "// $background", expected: false },
    { code: "color: red; // $background", expected: false },
    { code: "/* $background */", expected: false },
    { code: "$background-color", expected: false },
  ])("detects Sass references correctly in $code", ({ code, expected }) => {
    expect(hasVariableReference(code, "$background")).toBe(expected);
  });
});

describe("component theme function parameters", () => {
  it("reads every declared parameter in the function body", async () => {
    const functions = await sassdoc.parse(
      path.join(componentThemesRoot, "**", "*-theme.scss"),
      {
        verbose: false,
        logger: {
          log() {},
          warn() {},
          error(message: string) {
            throw new Error(String(message));
          },
        },
      },
    );
    const sourceByFile = new Map<string, string>();
    const unused: string[] = [];
    let themeFunctionCount = 0;

    for (const fn of functions) {
      if (fn.context.type !== "function" || !fn.context.name.endsWith("-theme"))
        continue;
      themeFunctionCount += 1;

      let source = sourceByFile.get(fn.file.path);
      if (!source) {
        source = await readFile(
          path.join(componentThemesRoot, fn.file.path),
          "utf8",
        );
        sourceByFile.set(fn.file.path, source);
      }

      const lineStart = source
        .split(/\r?\n/u)
        .slice(0, fn.context.line.start - 1)
        .join("\n").length;
      const declaration = source.indexOf("@function", lineStart);
      const open = source.indexOf("(", declaration);
      const close = closingParenthesis(source, open);
      const parameters = splitParameters(source.slice(open + 1, close));
      const body = String(fn.context.code ?? "");

      for (const parameter of parameters) {
        const variable = parameter.trim().match(/^\$[\w-]+/u)?.[0];
        if (variable && !hasVariableReference(body, variable)) {
          unused.push(`${fn.context.name} (${variable}) in ${fn.file.path}`);
        }
      }
    }

    expect(themeFunctionCount).toBeGreaterThan(0);
    expect(unused).toEqual([]);
  });
});
