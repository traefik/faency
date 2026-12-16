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

import { panelStyle } from './Panel.css';

export type PanelProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, CSSProps>;

type PanelComponent = PolymorphicComponent<'div', CSSProps>;

const PanelComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...props }: PanelProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const mergedStyles = useInlineStyle(css, style);

    return (
      <Component ref={ref} className={cx(panelStyle, className)} style={mergedStyles} {...props} />
    );
  },
);

PanelComponentImpl.displayName = 'Panel';

export const Panel = PanelComponentImpl as PanelComponent;
