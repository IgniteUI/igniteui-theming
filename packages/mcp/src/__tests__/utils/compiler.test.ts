import * as sass from "sass-embedded";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compileString,
  disposeCompiler,
  IDLE_MS,
} from "../../utils/compiler.js";

vi.mock("sass-embedded", async (importOriginal) => {
  const actual = await importOriginal<typeof sass>();

  return { ...actual, initAsyncCompiler: vi.fn(actual.initAsyncCompiler) };
});

const init = vi.mocked(sass.initAsyncCompiler);

afterEach(async () => {
  vi.useRealTimers();
  await disposeCompiler();
  init.mockClear();
});

describe("compileString", () => {
  it("compiles Sass", async () => {
    const { css } = await compileString("a { b: 1 + 1; }");

    expect(css).toContain("b: 2;");
  });

  it("starts one compiler for the compilations that run together", async () => {
    await Promise.all([
      compileString("a { b: c; }"),
      compileString("a { b: d; }"),
    ]);
    await compileString("a { b: e; }");

    expect(init).toHaveBeenCalledTimes(1);
  });

  it("disposes the compiler once it has been idle", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    await compileString("a { b: c; }");

    const compiler = await init.mock.results[0].value;
    const dispose = vi.spyOn(compiler, "dispose");

    vi.advanceTimersByTime(IDLE_MS - 1);
    expect(dispose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    await vi.waitFor(() => expect(dispose).toHaveBeenCalledTimes(1));
  });

  it("starts a new compiler after the last one is disposed", async () => {
    await compileString("a { b: c; }");
    await disposeCompiler();
    await compileString("a { b: c; }");

    expect(init).toHaveBeenCalledTimes(2);
  });

  it("restarts the idle wait with each compilation", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    await compileString("a { b: c; }");

    const compiler = await init.mock.results[0].value;
    const dispose = vi.spyOn(compiler, "dispose");

    vi.advanceTimersByTime(IDLE_MS - 1);
    await compileString("a { b: c; }");
    vi.advanceTimersByTime(IDLE_MS - 1);

    expect(init).toHaveBeenCalledTimes(1);
    expect(dispose).not.toHaveBeenCalled();
  });

  it("waits for a disposal already in progress", async () => {
    await compileString("a { b: c; }");

    const compiler = await init.mock.results[0].value;
    const dispose = compiler.dispose.bind(compiler);
    let disposed = false;

    vi.spyOn(compiler, "dispose").mockImplementation(async () => {
      await dispose();
      disposed = true;
    });

    void disposeCompiler();
    await disposeCompiler();

    expect(disposed).toBe(true);
  });

  it("reports a compile error", async () => {
    await expect(compileString("a { b: $missing; }")).rejects.toThrow(
      "Undefined variable",
    );
  });
});
