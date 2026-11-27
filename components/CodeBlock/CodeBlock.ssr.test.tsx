/**
 * @jest-environment node
 */
import React from 'react';
import { renderToString } from 'react-dom/server';

import { FaencyProvider } from '../../styles/themeContext';
import { CodeBlock } from './CodeBlock';

describe('CodeBlock server rendering', () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it('renders without the useLayoutEffect warning', () => {
    const html = renderToString(
      <FaencyProvider>
        <CodeBlock code="const a = 1;" lang="javascript" copyable />
      </FaencyProvider>,
    );

    expect(html).toContain('const');
    expect(consoleError.mock.calls.flat().join('\n')).not.toContain('useLayoutEffect');
  });
});
