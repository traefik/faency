import React, { createContext, ReactNode } from 'react';

import type { CssRule } from './cssRule';

export const StyleSheetContext = createContext<FaencyStyleSheet | null>(null);

// Keeps a `</style>` in a css value from closing the tag.
const escapeStyleText = (css: string) => css.replace(/<\/(style)/gi, '<\\/$1');

const toStyleElement = (rules: [string, string][]) => (
  <style
    key="faency"
    data-faency={rules.map(([marker]) => marker).join(' ')}
    // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
    dangerouslySetInnerHTML={{ __html: escapeStyleText(rules.map(([, css]) => css).join('')) }}
  />
);

/**
 * Collects the `css` prop rules of a server render, so the HTML holds them before the page
 * hydrates. Create one per request.
 */
export class FaencyStyleSheet {
  private rules = new Map<string, string>();

  private flushedCount = 0;

  add({ marker, cssText }: CssRule) {
    if (!this.rules.has(marker)) this.rules.set(marker, cssText);
  }

  collect(children: ReactNode) {
    return <StyleSheetContext.Provider value={this}>{children}</StyleSheetContext.Provider>;
  }

  /** A `<style>` with every rule collected so far, for `<head>`. */
  getStyleElement() {
    return toStyleElement(Array.from(this.rules));
  }

  /** A `<style>` with the rules collected since the last flush, or `null`: for streaming. */
  flush() {
    const rules = Array.from(this.rules).slice(this.flushedCount);
    this.flushedCount = this.rules.size;
    return rules.length > 0 ? toStyleElement(rules) : null;
  }
}
