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

import { image } from './Image.css';

export type ImageProps<C extends ElementType = 'img'> = PolymorphicComponentProps<C, CSSProps>;

type ImageComponent = PolymorphicComponent<'img', CSSProps>;

const ImageImpl = forwardPolymorphicRef(
  <C extends ElementType = 'img'>(
    { as, className, css, style, ...props }: ImageProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'img';
    const mergedStyles = useInlineStyle(css, style);

    return <Component ref={ref} className={cx(image, className)} style={mergedStyles} {...props} />;
  },
);

ImageImpl.displayName = 'Image';

export const Image = ImageImpl as ImageComponent;
