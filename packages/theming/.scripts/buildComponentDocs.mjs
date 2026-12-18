import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sassdoc from "sassdoc";
import report from "./report.mjs";

/**
 * TODO: Ideally, all parts of the description would be structured in SassDoc via custom annotations.
 * For now we have a convention of writing the PRIMARY TOKENS list in the description text.
 * This function parses that convention.
 * Parses the SassDoc description to extract PRIMARY TOKENS into structured data.
 * Returns { title, primaryTokens, summary } where:
 * - title: the first line (e.g., "Calendar Theme")
 * - primaryTokens: array of { name, description } from the PRIMARY TOKENS block
 * - summary: any remaining non-token prose after the tokens list
 */
function parsePrimaryTokens(rawDescription) {
  if (!rawDescription?.trim()) {
    return { title: "", primaryTokens: [], summary: "" };
  }

  const text = rawDescription.trim();
  const primaryMarkerIndex = text.indexOf("PRIMARY TOKENS");

  // No PRIMARY TOKENS block — return everything as title
  if (primaryMarkerIndex === -1) {
    return { title: text, primaryTokens: [], summary: "" };
  }

  const title = text.slice(0, primaryMarkerIndex).trim();

  // Everything after the marker line
  const afterMarker = text.slice(primaryMarkerIndex);
  // Skip the "PRIMARY TOKENS..." header line itself
  const lines = afterMarker.split("\n");
  const contentLines = lines.slice(1); // skip "PRIMARY TOKENS (set these first...):" line

  const primaryTokens = [];
  const summaryLines = [];
  let parsingTokens = true;

  for (let i = 0; i < contentLines.length; i++) {
    const line = contentLines[i].trim();

    if (parsingTokens && line.startsWith("- `$")) {
      // Token line: - `$name` - description (may continue on next lines)
      const tokenMatch = line.match(/^- `\$([^`]+)`\s*[-—]\s*(.+)$/);

      if (tokenMatch) {
        let desc = tokenMatch[2];

        // Gather continuation lines (indented, not starting with -)
        while (i + 1 < contentLines.length) {
          const nextLine = contentLines[i + 1].trim();

          if (
            nextLine &&
            !nextLine.startsWith("- `$") &&
            !nextLine.startsWith("-")
          ) {
            // Looks like a continuation of the same token description
            // But only if it doesn't look like a summary sentence
            if (
              nextLine.match(/^[a-z]/i) &&
              !nextLine.startsWith("Setting") &&
              !nextLine.startsWith("If ") &&
              !nextLine.startsWith("For ") &&
              !nextLine.startsWith("Does ") &&
              !nextLine.startsWith("Toggle") &&
              !nextLine.startsWith("Text") &&
              !nextLine.startsWith("Behavior")
            ) {
              desc += ` ${nextLine}`;
              i++;
            } else {
              break;
            }
          } else {
            break;
          }
        }
        primaryTokens.push({ name: tokenMatch[1], description: desc.trim() });
      }
    } else if (line === "") {
      // Empty line — could be separator between tokens and summary
      if (parsingTokens && primaryTokens.length > 0) {
        parsingTokens = false;
      }
    } else if (
      !parsingTokens ||
      (parsingTokens && primaryTokens.length > 0 && !line.startsWith("- `$"))
    ) {
      parsingTokens = false;
      if (line) {
        summaryLines.push(line);
      }
    }
  }

  return {
    title,
    primaryTokens,
    summary: summaryLines.join(" ").trim(),
  };
}

function convertParamsToTokens(params = []) {
  return params
    .filter((p) => p.name !== "schema")
    .map((p) => ({
      name: p.name,
      type: p.type || "unknown",
      description: p.description || "",
    }));
}

const SCHEMAS_DIR = "./sass/themes/schemas/components/light";
const MODULE_ROOT = "igniteui-theming/sass/themes";

/**
 * Returns the Material component schemas by their key in `$light-material-schema`,
 * such as `paginator` for `$material-pagination`, with the module that declares each one.
 */
async function materialSchemas() {
  const index = await readFile(path.join(SCHEMAS_DIR, "_index.scss"), "utf8");
  const block = index.slice(index.indexOf("$light-material-schema:"));
  const body = block.slice(0, block.indexOf(");"));
  const modules = new Map();

  const files = (await readdir(SCHEMAS_DIR)).filter((file) =>
    file.endsWith(".scss"),
  );

  for (const file of files) {
    const source = await readFile(path.join(SCHEMAS_DIR, file), "utf8");

    for (const [, name] of source.matchAll(/^\$material-([a-z-]+):/gm)) {
      modules.set(name, file.replace(/^_|\.scss$/g, ""));
    }
  }

  return new Map(
    [...body.matchAll(/^\s*([a-z-]+): \$material-([a-z-]+),?$/gm)].map(
      ([, key, name]) => [key, { name, file: modules.get(name) }],
    ),
  );
}

/**
 * Returns the modules a theme function needs: its own, and the light and dark modules
 * of its component's schema, with the schema's name, such as `avatar` in `$material-avatar`.
 * The schema is the one the function reads with `component-schema()`.
 */
function componentThemeModules(fn, schemas, code) {
  const file = fn.file.path;
  const key = code?.match(/component-schema\(\$schema, '([a-z-]+)'/)?.[1];
  const schema = schemas.get(key);

  if (!schema?.file) {
    throw new Error(
      `${fn.context.name}: expected a component-schema() call with a key of $light-material-schema in ${file}.`,
    );
  }

  return {
    module: `${MODULE_ROOT}/components/${file.replace(/(^|\/)_([^/]+)\.scss$/, "$1$2")}`,
    schema: {
      name: schema.name,
      light: `${MODULE_ROOT}/schemas/components/light/${schema.file}`,
      dark: `${MODULE_ROOT}/schemas/components/dark/${schema.file}`,
    },
  };
}

async function extractComponentThemes() {
  const data = await sassdoc.parse("./sass/themes/components/**/*-theme.scss", {
    verbose: false,
  });

  // Filter to theme functions only
  const themeFunctions = data.filter(
    (item) =>
      item.context.type === "function" && item.context.name.endsWith("-theme"),
  );

  const components = {};
  const schemas = await materialSchemas();

  for (const fn of themeFunctions) {
    let code = fn.context.code;

    // This is an alias to another theme function;
    // Get the parameters from the alias
    if (!fn.parameter && fn.alias) {
      const alias = data.find((item) => item.context.name === fn.alias);

      if (alias) {
        fn.parameter = alias.parameter;
        code = alias.context.code;
      }
    }

    const componentName = fn.context.name.replace(/-theme$/, "");

    const parsed = parsePrimaryTokens(fn.description || "");

    components[componentName] = {
      name: componentName,
      themeFunctionName: fn.context.name,
      description: parsed.title,
      primaryTokens: parsed.primaryTokens,
      primaryTokensSummary: parsed.summary || undefined,
      tokens: convertParamsToTokens(fn.parameter),
      ...componentThemeModules(fn, schemas, code),
    };
  }

  await mkdir("./dist/json/components", { recursive: true });
  await writeFile(
    "./dist/json/components/themes.json",
    JSON.stringify(components, null, 2),
  );

  report.info(`Extracted ${Object.keys(components).length} component themes`);
}

extractComponentThemes();
