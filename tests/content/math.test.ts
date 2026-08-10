import { describe, expect, it } from 'vitest';

import { renderMath } from '../../src/lib/math';

describe('math rendering', () => {
  it('renders inline math as static KaTeX HTML and MathML', () => {
    const html = renderMath(String.raw`p(y \mid x)`);

    expect(html).toContain('class="katex"');
    expect(html).toContain('<math');
    expect(html).toContain('annotation encoding="application/x-tex"');
    expect(html).toContain(String.raw`p(y \mid x)`);
  });

  it('renders display math with display mode enabled', () => {
    const html = renderMath(String.raw`\mathcal{L} = -\log p(y \mid x)`, {
      display: true,
    });

    expect(html).toContain('class="katex-display"');
    expect(html).toContain('<math');
  });

  it('rejects invalid and unsafe math input before publishing', () => {
    expect(() => renderMath('')).toThrow(/must not be empty/i);
    expect(() => renderMath('   ')).toThrow(/must not be empty/i);
    expect(() => renderMath(undefined as unknown as string)).toThrow(/must be a string/i);
    expect(() => renderMath('x'.repeat(10_001))).toThrow(/at most 10,000/i);
    expect(() => renderMath(String.raw`\definitelyNotARealCommand`)).toThrow();
  });
});
