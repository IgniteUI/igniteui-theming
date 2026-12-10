import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Logger } from "sass-embedded";
import sassTrue from "sass-true";
import { describe, it } from "vitest";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sassFile = path.join(__dirname, "_index.scss");

const logger: Logger = {
  warn(message, options) {
    if (options.deprecation || !message.includes("deprecated")) {
      process.stderr.write(`WARNING: ${message}\n${options.stack ?? ""}\n`);
    }
  },
};

sassTrue.runSass({ describe, it }, sassFile, {
  loadPaths: [
    path.join(__dirname, "..", "node_modules"),
    path.join(__dirname, "..", "..", "..", "node_modules"),
    path.join(__dirname, "..", "sass"),
  ],
  logger,
});
