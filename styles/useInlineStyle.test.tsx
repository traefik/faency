import { render } from '@testing-library/react';

import { resetWarnings } from '@/utils/warnOnce';

import { Box } from '@/components/Box';

import { FaencyProvider } from './themeContext';

jest.mock('./breakpoints.css', () => ({ breakpoints: { tablet: '(min-width: 768px)' } }));
jest.mock('./tokens.css', () => ({
  tokens: { colors: { primary: 'var(--primary)' }, space: { '2': 'var(--space-2)' } },
}));

const renderBox = (ui: React.ReactElement) =>
  render(<FaencyProvider>{ui}</FaencyProvider>).container.firstChild as HTMLElement;

const faencyStyles = () => document.head.querySelector('style[data-faency]')?.textContent ?? '';

describe('useInlineStyle', () => {
  beforeEach(() => resetWarnings());
  afterEach(() => jest.restoreAllMocks());

  it('moves plain css to a stylesheet rule, so component states still apply', () => {
    const box = renderBox(<Box css={{ color: 'red', p: '$2' }} />);
    const marker = /--faency-[0-9a-z]{7}/.exec(box.getAttribute('style') ?? '')?.[0];

    expect(box.style.color).toBe('');
    expect(faencyStyles()).toContain(
      `[style*="${marker}"]:not(_):not(_){color:red;padding:var(--space-2)}`,
    );
  });

  it('adds nothing for an empty css object', () => {
    const box = renderBox(<Box css={{}} />);

    expect(box.getAttribute('style')).toBeNull();
  });

  it('warns about unknown tokens', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    renderBox(<Box css={{ p: '$nope$2' }} />);

    expect(warn).toHaveBeenCalledWith('css prop: unknown token "$nope$2" in "p".');
  });

  it('keeps the other inline styles when vars are invalid', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const box = renderBox(<Box css={{ color: 'red', p: '$2', vars: { '--x': '$2' } }} />);

    expect(box.style.color).toBe('red');
    expect(box.getAttribute('style')).toContain('padding: var(--space-2)');
    expect(box.getAttribute('style')).not.toContain('--x');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('is ambiguous'));
  });

  it('keeps the other inline styles when vars make the rule fail', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const box = renderBox(
      <Box css={{ color: 'red', vars: { '--x': '$2' }, '&:hover': { p: 0 } }} />,
    );

    expect(box.style.color).toBe('red');
    expect(box.getAttribute('style')).not.toContain('--x');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('is ambiguous'));
  });

  it('moves !important to a stylesheet rule, as inline styles drop it', () => {
    const box = renderBox(<Box css={{ mt: '8px !important' }} />);

    expect(box.getAttribute('style')).toMatch(/--faency-/);
    expect(faencyStyles()).toContain('{margin-top:8px !important}');
  });

  it('moves css with selectors to a stylesheet rule matched by a marker', () => {
    const box = renderBox(
      <Box css={{ color: 'red', '&:hover': { color: 'blue' } }} style={{ margin: '4px' }} />,
    );
    const marker = /--faency-[0-9a-z]{7}/.exec(box.getAttribute('style') ?? '')?.[0];

    expect(marker).toBeDefined();
    expect(box).toHaveStyle({ margin: '4px' });
    expect(box.style.color).toBe('');
    expect(faencyStyles()).toContain(`[style*="${marker}"]:not(#\\#):hover{color:blue}`);
  });

  it('inserts each rule once', () => {
    const css = { '&:focus': { color: 'green' } };
    renderBox(
      <>
        <Box css={css} />
        <Box css={{ ...css }} />
      </>,
    );

    expect(faencyStyles().match(/:focus\{color:green\}/g)).toHaveLength(1);
  });

  it('falls back to inline styles and warns when the rule is invalid', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const box = renderBox(<Box css={{ color: 'red', '@supports (gap: 1px)': { gap: 1 } }} />);

    expect(box.style.color).toBe('red');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('unsupported at-rule'));
  });
});
