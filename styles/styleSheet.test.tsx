import { act } from '@testing-library/react';
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';

import { Box } from '@/components/Box';

import { FaencyStyleSheet } from './styleSheet';
import { FaencyProvider } from './themeContext';

const Page = () => (
  <FaencyProvider>
    <Box css={{ color: 'red', '&:hover': { color: 'blue' } }}>A</Box>
    <Box css={{ color: 'red', '&:hover': { color: 'blue' } }}>B</Box>
    <Box css={{ mt: 4 }}>C</Box>
  </FaencyProvider>
);

const faencyCss = () =>
  Array.from(document.querySelectorAll('style[data-faency]'))
    .map((style) => style.textContent)
    .join('');

describe('FaencyStyleSheet', () => {
  it('collects each rule of a server render once', () => {
    const sheet = new FaencyStyleSheet();
    renderToString(sheet.collect(<Page />));
    const style = renderToStaticMarkup(sheet.getStyleElement());

    expect(style.match(/:hover\{color:blue\}/g)).toHaveLength(1);
    expect(style).toContain('{margin-top:4px}');
    expect(style).toMatch(/^<style data-faency="--faency-\w+ --faency-\w+">/);
  });

  it('flushes only the rules collected since the last flush', () => {
    const sheet = new FaencyStyleSheet();
    renderToString(sheet.collect(<Box css={{ mt: 1 }} />));
    const first = renderToStaticMarkup(<>{sheet.flush()}</>);
    renderToString(sheet.collect(<Box css={{ mt: 2 }} />));
    const second = renderToStaticMarkup(<>{sheet.flush()}</>);

    expect(first).toContain('{margin-top:1px}');
    expect(second).toContain('{margin-top:2px}');
    expect(second).not.toContain('margin-top:1px');
    expect(sheet.flush()).toBeNull();
  });

  it('keeps a css value from closing the style tag', () => {
    const sheet = new FaencyStyleSheet();
    renderToString(sheet.collect(<Box css={{ content: '"</style><script>"' }} />));

    expect(renderToStaticMarkup(sheet.getStyleElement())).not.toContain('</style><script>');
  });

  it('does not add the server rules again on hydration', async () => {
    const sheet = new FaencyStyleSheet();
    const container = document.createElement('div');
    container.innerHTML = renderToString(sheet.collect(<Page />));
    document.head.innerHTML = renderToStaticMarkup(sheet.getStyleElement());
    document.body.appendChild(container);

    await act(async () => {
      hydrateRoot(container, <Page />);
    });

    expect(faencyCss().match(/:hover\{color:blue\}/g)).toHaveLength(1);
    expect(faencyCss().match(/\{margin-top:4px\}/g)).toHaveLength(1);
  });

  it('does not add rules streamed in after hydration started', async () => {
    const Late = () => <Box css={{ mt: 9 }}>Late</Box>;
    const sheet = new FaencyStyleSheet();
    const container = document.createElement('div');
    container.innerHTML = renderToString(sheet.collect(<Late />));
    document.body.insertAdjacentHTML('beforeend', renderToStaticMarkup(sheet.getStyleElement()));
    document.body.appendChild(container);

    await act(async () => {
      hydrateRoot(container, <Late />);
    });

    expect(faencyCss().match(/\{margin-top:9px\}/g)).toHaveLength(1);
  });
});
