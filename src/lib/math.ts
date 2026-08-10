import { renderToString } from 'katex';

const MAX_TEX_LENGTH = 10_000;

export interface RenderMathOptions {
  display?: boolean;
}

export function renderMath(tex: string, options: RenderMathOptions = {}): string {
  if (typeof tex !== 'string') {
    throw new TypeError('Math tex must be a string.');
  }

  const trimmedTex = tex.trim();

  if (trimmedTex.length === 0) {
    throw new Error('Math tex must not be empty.');
  }

  if (trimmedTex.length > MAX_TEX_LENGTH) {
    throw new Error(`Math tex must contain at most ${MAX_TEX_LENGTH.toLocaleString()} characters.`);
  }

  return renderToString(trimmedTex, {
    displayMode: options.display ?? false,
    throwOnError: true,
    output: 'htmlAndMathml',
    trust: false,
  });
}
