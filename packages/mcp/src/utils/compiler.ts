// A live compiler keeps the Node process running, so it is disposed once idle.

import * as sass from "sass-embedded";

export const IDLE_MS = 5000;

let compiler: Promise<sass.AsyncCompiler> | undefined;
let pending = 0;
let idle: ReturnType<typeof setTimeout> | undefined;
let disposing: Promise<void> = Promise.resolve();

function getCompiler(): Promise<sass.AsyncCompiler> {
  compiler ??= sass.initAsyncCompiler().catch((error: unknown) => {
    compiler = undefined;
    throw error;
  });

  return compiler;
}

export async function compileString(
  source: string,
  options?: sass.StringOptions<"async">,
): Promise<sass.CompileResult> {
  clearTimeout(idle);
  pending++;

  try {
    return await (await getCompiler()).compileStringAsync(source, options);
  } finally {
    if (--pending === 0) {
      idle = setTimeout(disposeCompiler, IDLE_MS);
    }
  }
}

export function disposeCompiler(): Promise<void> {
  clearTimeout(idle);

  const current = compiler;

  compiler = undefined;

  if (current) {
    const disposal = current.then(
      (instance) => instance.dispose(),
      () => undefined,
    );

    disposing = Promise.all([disposing, disposal]).then(() => undefined);
  }

  return disposing;
}
