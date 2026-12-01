import { needsCssRule, toCssRule } from './cssRule';

jest.mock('./tokens.css', () => ({
  tokens: {
    colors: { primary: 'var(--primary)', contentBg: 'var(--content-bg)' },
    space: { '2': 'var(--space-2)', '5': 'var(--space-5)', '6': 'var(--space-6)' },
    radii: { '2': 'var(--radii-2)' },
  },
}));

jest.mock('./breakpoints.css', () => ({
  breakpoints: { tablet: '(min-width: 768px)', hover: '(any-hover: hover)' },
}));

const rootOf = (marker: string) => `[style*="${marker}"][style*="${marker}"]`;

describe('needsCssRule', () => {
  it.each([
    [{ '&:hover': { c: 'red' } }, true],
    [{ '@tablet': { p: 0 } }, true],
    [{ ':focus': { outline: 'none' } }, true],
    [{ span: { c: 'red' } }, true],
    [{ c: 'red', p: '$2', size: 10 }, false],
  ])('%p → %p', (css, expected) => {
    expect(needsCssRule(css)).toBe(expected);
  });
});

describe('toCssRule', () => {
  it('writes the plain declarations, selectors and breakpoints under one marker', () => {
    const { marker, cssText } = toCssRule({
      padding: '$5 $6',
      bc: '$contentBg',
      '&:hover': { c: '$primary' },
      '& > span': { mx: '$2' },
      '@tablet': { br: '$2' },
    });
    const root = rootOf(marker);

    expect(marker).toMatch(/^--faency-[0-9a-z]{7}$/);
    expect(cssText).toBe(
      `${root}{padding:var(--space-5) var(--space-6);background-color:var(--content-bg)}` +
        `${root}:hover{color:var(--primary)}` +
        `${root} > span{margin-left:var(--space-2);margin-right:var(--space-2)}` +
        `@media (min-width: 768px){${root}{border-radius:var(--radii-2)}}`,
    );
  });

  it('adds px to unitless numbers, except for unitless properties', () => {
    const { marker, cssText } = toCssRule({
      width: 10,
      lineHeight: 1.5,
      zIndex: 2,
      top: 0,
      '&:hover': { opacity: 0.5 },
    });

    expect(cssText).toBe(
      `${rootOf(marker)}{width:10px;line-height:1.5;z-index:2;top:0}${rootOf(marker)}:hover{opacity:0.5}`,
    );
  });

  it('writes vendor prefixes and custom properties', () => {
    const { marker, cssText } = toCssRule({
      us: 'none',
      vars: { '--accent': '$primary', 'var(--gap)': '4px' },
      '&:hover': { color: 'var(--accent)' },
    });

    expect(cssText).toContain(
      `${rootOf(marker)}{-webkit-user-select:none;user-select:none;--accent:var(--primary);--gap:4px}`,
    );
  });

  it('gives the same marker to the same styles, and another to different ones', () => {
    const hover = { '&:hover': { c: 'red' } };

    expect(toCssRule({ ...hover }).marker).toBe(toCssRule({ ...hover }).marker);
    expect(toCssRule(hover).marker).not.toBe(toCssRule({ '&:hover': { c: 'blue' } }).marker);
  });

  it('throws on unsupported at-rules', () => {
    expect(() => toCssRule({ '@supports (gap: 1px)': { gap: 1 } })).toThrow('unsupported at-rule');
  });
});
