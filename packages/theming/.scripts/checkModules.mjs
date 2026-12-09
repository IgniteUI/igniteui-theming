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
const AGGREGATES = new Set(["sass/themes/theme", "sass/themes/charts/theme"]);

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

const compiler = await sass.initAsyncCompiler();
const results = [];

try {
  for await (const file of glob("sass/**/*.scss", { cwd: PACKAGE_ROOT })) {
    const module = toModule(file);
    const { css, loadedUrls } = await compiler.compileStringAsync(
      `@use '${module}' as m;`,
      { loadPaths: [PACKAGE_ROOT], quietDeps: true },
    );

    results.push({
      file: path.join(PACKAGE_ROOT, file),
      module,
      emits: css.trim() !== "",
      loaded: loadedUrls.map((url) => fileURLToPath(url)),
    });
  }
} finally {
  await compiler.dispose();
}

const errors = [];
const emitting = new Set();

// From the fewest loaded files up, so CSS is reported where it's emitted, not in every module that loads it.
for (const { file, module, emits, loaded } of results.sort(
  (a, b) => a.loaded.length - b.loaded.length,
)) {
  if (emits && !loaded.some((url) => emitting.has(url))) {
    emitting.add(file);
    errors.push(`${module} emits CSS when it's used.`);
  }

  if (
    loaded.length > MAX_FILES &&
    path.basename(file) !== "_index.scss" &&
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
