import { needsCssRule, toCssRule, toInlineStyle } from './cssRule';

jest.mock('./tokens.css', () => ({
  tokens: {
    colors: {
      primary: 'var(--primary)',
      contentBg: 'var(--content-bg)',
      blue: { '9': 'var(--blue-9)' },
    },
    space: { '2': 'var(--space-2)', '5': 'var(--space-5)', '6': 'var(--space-6)' },
    radii: { '2': 'var(--radii-2)', button: 'var(--radii-button)' },
    fontSizes: { '3': 'var(--font-size-3)' },
    fontWeights: { medium: 'var(--font-weight-medium)' },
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
    [{ mt: '8px !important' }, true],
    [{ c: 'red', p: '$2', size: 10 }, false],
    [{ vars: { '--gap': '4px' } }, false],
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

  it('adds px to unitless numbers, except for unitless and custom properties', () => {
    const { marker, cssText } = toCssRule({
      width: 10,
      lineHeight: 1.5,
      zIndex: 2,
      top: 0,
      '--cols': 3,
      '&:hover': { opacity: 0.5 },
    });

    expect(cssText).toBe(
      `${rootOf(marker)}{width:10px;line-height:1.5;z-index:2;top:0;--cols:3}${rootOf(marker)}:hover{opacity:0.5}`,
    );
  });

  it('keeps the unitless properties React keeps, prefixed or not', () => {
    const { marker, cssText } = toCssRule({
      stopOpacity: 0.5,
      borderImageWidth: 2,
      WebkitLineClamp: 3,
      WebkitFlexGrow: 1,
      '&:hover': { strokeDashoffset: 4 },
    });

    expect(cssText).toBe(
      `${rootOf(marker)}{stop-opacity:0.5;border-image-width:2;-webkit-line-clamp:3;-webkit-flex-grow:1}` +
        `${rootOf(marker)}:hover{stroke-dashoffset:4}`,
    );
  });

  it('keeps the case of custom property names', () => {
    const { marker, cssText } = toCssRule({
      '--gapSize': '8px',
      '@tablet': { '--gapSize': '16px' },
    });

    expect(cssText).toBe(
      `${rootOf(marker)}{--gapSize:8px}@media (min-width: 768px){${rootOf(marker)}{--gapSize:16px}}`,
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

  it('uses a `:` key that contains `&` as written', () => {
    const { marker, cssText } = toCssRule({ ':focus > &': { c: 'white' } });

    expect(cssText).toBe(`:focus > ${rootOf(marker)}{color:white}`);
  });

  it('keeps !important', () => {
    const { marker, cssText } = toCssRule({ mt: '8px !important' });

    expect(cssText).toBe(`${rootOf(marker)}{margin-top:8px !important}`);
  });

  it('passes unknown tokens to the handler', () => {
    const onUnknownToken = jest.fn();
    toCssRule({ '&:hover': { bc: '$selectFocusBg' } }, onUnknownToken);

    expect(onUnknownToken).toHaveBeenCalledWith('$selectFocusBg', 'bc');
  });
});

describe('toInlineStyle', () => {
  it('resolves tokens the same way as the rule', () => {
    expect(
      toInlineStyle({
        p: '$2',
        br: '$button',
        gap: '$2 $5',
        border: '1px solid $blue9',
        c: '$primary',
        fontSize: '3',
        fontWeight: '$medium',
        width: 10,
      }),
    ).toEqual({
      padding: 'var(--space-2)',
      borderRadius: 'var(--radii-button)',
      gap: 'var(--space-2) var(--space-5)',
      border: '1px solid var(--blue-9)',
      color: 'var(--primary)',
      fontSize: 'var(--font-size-3)',
      fontWeight: 'var(--font-weight-medium)',
      width: 10,
    });
  });

  it('expands shorthands, vendor prefixes and custom properties', () => {
    expect(
      toInlineStyle({
        px: '$2',
        us: 'none',
        vars: { '--accent': '$primary', 'var(--gap)': '4px' },
      }),
    ).toEqual({
      paddingLeft: 'var(--space-2)',
      paddingRight: 'var(--space-2)',
      WebkitUserSelect: 'none',
      userSelect: 'none',
      '--accent': 'var(--primary)',
      '--gap': '4px',
    });
  });

  it('keeps unknown tokens and passes them to the handler', () => {
    const onUnknownToken = jest.fn();

    expect(toInlineStyle({ bc: '$selectFocusBg' }, onUnknownToken)).toEqual({
      backgroundColor: '$selectFocusBg',
    });
    expect(onUnknownToken).toHaveBeenCalledWith('$selectFocusBg', 'bc');
  });
});
