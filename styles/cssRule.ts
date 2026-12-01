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

/** Whether a `css` object needs a stylesheet rule: selectors, at-rules, nested objects or `!important`. */
export const needsCssRule = (css: Record<string, unknown>): boolean =>
  Object.entries(css).some(
    ([key, value]) =>
      /^[&@:]/.test(key) ||
      (key !== 'vars' && value !== null && typeof value === 'object') ||
      (typeof value === 'string' && value.includes('!important')),
  );

const toVarName = (name: string) => name.replace(/^var\((.+)\)$/, '$1');

/** Turns a `css` object without selectors into inline styles, resolved like `styleRule()`. */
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

const cache = new Map<string, CssRule>();

/**
 * Turns a `css` object into a stylesheet rule, for what inline styles can't hold. The element is
 * matched through a custom property in its inline style, so components only pass `style` along.
 */
export const toCssRule = (css: FaencyStyle, onUnknownToken?: UnknownTokenHandler): CssRule => {
  const key = JSON.stringify(css);
  const cached = cache.get(key);
  if (cached) return cached;

  const template = toBlocks(css, ROOT, onUnknownToken)
    .map((block) => {
      const rule = `${block.selector}{${toDeclarations(block.declarations)}}`;
      return block.media.length > 0 ? `@media ${combineMedia(block.media)}{${rule}}` : rule;
    })
    .join('');
  const marker = `--faency-${hash(template)}`;
  // Doubled so the rule outranks the component's own classes.
  const selector = `[style*="${marker}"][style*="${marker}"]`;
  const rule = { marker, cssText: template.split(ROOT).join(selector) };
  cache.set(key, rule);
  return rule;
};

const inserted = new Set<string>();
let styleElement: HTMLStyleElement | undefined;

export const insertCssRule = ({ marker, cssText }: CssRule) => {
  if (inserted.has(marker) || typeof document === 'undefined') return;
  inserted.add(marker);
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.setAttribute('data-faency', '');
  }
  styleElement.appendChild(document.createTextNode(cssText));
  // Moved last so it follows stylesheets loaded after it.
  document.head.appendChild(styleElement);
};
