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

import { box } from './Box.css';

export type BoxProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, CSSProps>;

type BoxComponent = PolymorphicComponent<'div', CSSProps>;

const BoxComponent = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...props }: BoxProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';

    const mergedStyles = useInlineStyle(css, style);

    return <Component ref={ref} className={cx(box, className)} style={mergedStyles} {...props} />;
  },
);

BoxComponent.displayName = 'Box';

export const Box = BoxComponent as BoxComponent;
