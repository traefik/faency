import { resetWarnings } from '@/utils/warnOnce';

import { resolveColor } from './resolveColor';

jest.mock('./tokens.css', () => ({
  tokens: { colors: { primary: 'var(--primary)' } },
}));

const colors = { primary: '#0090ff', blue9: '#0090ff' };

describe('resolveColor', () => {
  beforeEach(() => resetWarnings());
  afterEach(() => jest.restoreAllMocks());

  it('prefers the token, so overrides apply', () => {
    expect(resolveColor('$primary', colors)).toBe('var(--primary)');
  });

  it('falls back to the theme color', () => {
    expect(resolveColor('$blue9', colors)).toBe('#0090ff');
  });

  it('returns plain values as is', () => {
    expect(resolveColor('red', colors)).toBe('red');
  });

  it('returns unknown names as is and warns', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(resolveColor('$unknown', colors)).toBe('$unknown');
    expect(warn).toHaveBeenCalledWith('Faency: unknown color token "$unknown".');
  });
});
