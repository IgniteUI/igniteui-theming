import { glob } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as sass from "sass-embedded";
import report from "./report.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_ROOT = path.resolve(__dirname, "..");

/** The most files a module that doesn't aggregate other modules may load. */
const MAX_FILES = 40;

/** Modules that aggregate others by design, besides the `_index.scss` modules. */
const AGGREGATES = new Set([
  "sass/themes/theme",
  "sass/themes/charts/theme",
  "sass/presets/material",
  "sass/presets/bootstrap",
  "sass/presets/fluent",
  "sass/presets/indigo",
]);

/**
 * Returns the module URL of a Sass file, such as `sass/themes/theme`.
 * @param {string} file - The file path, relative to the package root.
 */
function toModule(file) {
  return file
    .split(path.sep)
    .join("/")
    .replace(/(^|\/)_([^/]+)\.scss$/, "$1$2")
    .replace(/\.scss$/, "")
    .replace(/\/index$/, "");
}

/**
 * Returns the paths of the `file:` URLs in a list.
 * @param {Array<string | URL>} urls - The URLs.
 */
function toPaths(urls) {
  return urls
    .filter((url) => String(url).startsWith("file:"))
    .map((url) => fileURLToPath(url));
}

const compiler = await sass.initAsyncCompiler();
const results = [];
const errors = [];

try {
  for await (const file of glob("sass/**/*.scss", { cwd: PACKAGE_ROOT })) {
    const module = toModule(file);

    try {
      const { css, loadedUrls, sourceMap } = await compiler.compileStringAsync(
        `@use '${module}';`,
        { loadPaths: [PACKAGE_ROOT], quietDeps: true, sourceMap: true },
      );

      results.push({
        file: path.join(PACKAGE_ROOT, file),
        module,
        emits: css.trim() !== "",
        loaded: toPaths(loadedUrls),
        sources: toPaths(sourceMap.sources),
      });
    } catch (error) {
      errors.push(
        `${module} doesn't compile on its own: ${error.sassMessage ?? error.message}`,
      );
    }
  }
} finally {
  await compiler.dispose();
}

const byFile = new Map(results.map((result) => [result.file, result]));
const blamed = new Set();

/**
 * Returns the file to blame for CSS written in `source`: `source` itself when it emits on its own,
 * and otherwise the smallest emitting module that includes it, such as the one including a mixin.
 */
function blame(result, source) {
  if (byFile.get(source)?.emits) {
    return source;
  }

  const includers = result.loaded
    .map((file) => byFile.get(file))
    .filter((includer) => includer?.emits && includer.sources.includes(source))
    .sort((a, b) => a.loaded.length - b.loaded.length);

  return includers[0]?.file ?? result.file;
}

for (const result of results) {
  if (result.emits) {
    for (const source of result.sources.length
      ? result.sources
      : [result.file]) {
      blamed.add(blame(result, source));
    }
  }
}

for (const file of blamed) {
  errors.push(
    `${byFile.get(file).module} emits CSS or comments when it's used.`,
  );
}

for (const { file, module, loaded } of results) {
  if (
    loaded.length > MAX_FILES &&
    !/^_?index\.scss$/.test(path.basename(file)) &&
    !AGGREGATES.has(module)
  ) {
    errors.push(
      `${module} loads ${loaded.length} files, more than ${MAX_FILES}.`,
    );
  }
}

if (errors.length) {
  report.error(errors.join("\n"));
  process.exit(1);
}

report.success(
  `${results.length} modules emit no CSS when used, and none loads more than ${MAX_FILES} files unless it aggregates others.`,
);
