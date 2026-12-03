/** Test helper: an element's inline styles over its `css` prop's plain declarations, as written. */
export const styleOf = (element: Element | null | undefined): CSSStyleDeclaration => {
  const inline = (element as HTMLElement).style;
  const marker = /--faency-[0-9a-z]{7}/.exec(inline.cssText)?.[0];
  const sheet = document.head.querySelector('style[data-faency]')?.textContent ?? '';
  const plain = marker ? sheet.split(`[style*="${marker}"]:not(_):not(_){`)[1]?.split('}')[0] : '';
  const probe = document.createElement('div');
  probe.style.cssText = [plain, inline.cssText].filter(Boolean).join(';');
  return probe.style;
};
