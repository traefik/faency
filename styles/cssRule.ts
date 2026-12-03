import type React from 'react';

import { Block, combineMedia, FaencyStyle, toBlocks, UnknownTokenHandler } from './styleRule';

const UNITLESS = new Set([
  'animationIterationCount',
  'aspectRatio',
  'borderImageOutset',
  'borderImageSlice',
  'borderImageWidth',
  'boxFlex',
  'boxFlexGroup',
  'boxOrdinalGroup',
  'columnCount',
  'columns',
  'fillOpacity',
  'flex',
  'flexGrow',
  'flexNegative',
  'flexOrder',
  'flexPositive',
  'flexShrink',
  'floodOpacity',
  'fontWeight',
  'gridArea',
  'gridColumn',
  'gridColumnEnd',
  'gridColumnSpan',
  'gridColumnStart',
  'gridRow',
  'gridRowEnd',
  'gridRowSpan',
  'gridRowStart',
  'lineClamp',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'scale',
  'stopOpacity',
  'strokeDasharray',
  'strokeDashoffset',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
  'tabSize',
  'widows',
  'zIndex',
  'zoom',
]);

const ROOT = '%root%';

export interface CssRule {
  marker: string;
  cssText: string;
}

const toVarName = (name: string) => name.replace(/^var\((.+)\)$/, '$1');

/** Turns a `css` object without selectors into inline styles, resolved like `styleRule()`: the fallback when its rule fails. */
export const toInlineStyle = (
  css: FaencyStyle,
  onUnknownToken?: UnknownTokenHandler,
): React.CSSProperties => {
  const [block] = toBlocks(css, ROOT, onUnknownToken);
  if (!block) return {};
  const { vars, ...declarations } = block.declarations;
  return {
    ...declarations,
    ...Object.fromEntries(
      Object.entries((vars ?? {}) as Record<string, string>).map(([name, value]) => [
        toVarName(name),
        value,
      ]),
    ),
  } as React.CSSProperties;
};

const toProperty = (name: string): string => {
  if (name.startsWith('--')) return name;
  const kebab = name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
  return name.startsWith('ms') ? `-${kebab}` : kebab;
};

const withoutVendorPrefix = (property: string): string =>
  property.replace(/^(?:Webkit|Moz|ms|O)([A-Z])/, (_, char: string) => char.toLowerCase());

// Same unitless properties as React inline styles, prefixed or not; custom properties stay unitless too.
const toValue = (property: string, value: string | number): string =>
  typeof value === 'number' &&
  value !== 0 &&
  !UNITLESS.has(withoutVendorPrefix(property)) &&
  !property.startsWith('--')
    ? `${value}px`
    : `${value}`;

const toDeclarations = ({ vars, ...declarations }: Block['declarations']): string =>
  [
    ...Object.entries(declarations).map(
      ([property, value]) =>
        `${toProperty(property)}:${toValue(property, value as string | number)}`,
    ),
    ...Object.entries((vars ?? {}) as Record<string, string>).map(
      ([name, value]) => `${toVarName(name)}:${value}`,
    ),
  ].join(';');

const hash = (text: string): string => {
  let value = 5381;
  for (let index = 0; index < text.length; index += 1) {
    value = (value * 33) ^ text.charCodeAt(index);
  }
  return (value >>> 0).toString(36).padStart(7, '0');
};

// Bounded, as a server keeps it for every request.
const CACHE_SIZE = 1000;
const cache = new Map<string, CssRule>();

// Plain declarations (0,1,2) beat a component's base classes but not its states, such as `.x:hover` (0,2,0).
const plainSelector = (marker: string) => `[style*="${marker}"]:not(_):not(_)`;
// Selectors written in `css` count as an ID, so they beat every component selector.
const nestedSelector = (marker: string) => `[style*="${marker}"]:not(#\\#)`;

/** Turns a `css` object into a stylesheet rule, matched through a custom property in the element's inline style. */
export const toCssRule = (css: FaencyStyle, onUnknownToken?: UnknownTokenHandler): CssRule => {
  const key = JSON.stringify(css);
  const cached = cache.get(key);
  if (cached) return cached;

  const blocks = toBlocks(css, ROOT, onUnknownToken).map((block) => {
    const rule = `${block.selector}{${toDeclarations(block.declarations)}}`;
    return {
      plain: block.selector === ROOT,
      text: block.media.length > 0 ? `@media ${combineMedia(block.media)}{${rule}}` : rule,
    };
  });
  const marker = `--faency-${hash(blocks.map(({ text }) => text).join(''))}`;
  const cssText = blocks
    .map(({ plain, text }) =>
      text.split(ROOT).join(plain ? plainSelector(marker) : nestedSelector(marker)),
    )
    .join('');
  const rule = { marker, cssText };
  if (cache.size >= CACHE_SIZE) cache.clear();
  cache.set(key, rule);
  return rule;
};

const inserted = new Set<string>();
let styleElement: HTMLStyleElement | undefined;
const ADOPTED = 'data-faency-adopted';

// Takes over the rules a server render wrote with `FaencyStyleSheet`, also those streamed in later.
const adoptServerRules = () => {
  document
    .querySelectorAll<HTMLStyleElement>(`style[data-faency]:not([${ADOPTED}])`)
    .forEach((element) => {
      element.setAttribute(ADOPTED, '');
      element.dataset.faency?.split(' ').forEach((marker) => marker && inserted.add(marker));
      document.head.appendChild(element);
    });
};

export const insertCssRule = ({ marker, cssText }: CssRule) => {
  if (typeof document === 'undefined') return;
  if (!inserted.has(marker)) adoptServerRules();
  if (inserted.has(marker)) return;
  inserted.add(marker);
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.setAttribute('data-faency', '');
    styleElement.setAttribute(ADOPTED, '');
  }
  styleElement.appendChild(document.createTextNode(cssText));
  // Moved last so it follows stylesheets loaded after it.
  document.head.appendChild(styleElement);
};
