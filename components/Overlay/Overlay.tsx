import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { overlay } from './Overlay.css';

export type OverlayProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, CSSProps>;

type OverlayComponent = PolymorphicComponent<'div', OverlayProps<ElementType>>;

const OverlayComponent = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...props }: OverlayProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';

    const mergedStyles = useInlineStyle(css, style);

    return (
      <Component ref={ref} className={cx(overlay, className)} style={mergedStyles} {...props} />
    );
  },
);

OverlayComponent.displayName = 'Overlay';

export const Overlay = OverlayComponent as OverlayComponent;
