import { afterAll } from "vitest";

// Imported lazily so that test files can mock sass-embedded.
afterAll(async () => {
  const { disposeCompiler } = await import("../utils/compiler.js");

  await disposeCompiler();
});
