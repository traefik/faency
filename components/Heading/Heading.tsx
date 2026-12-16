import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import type { RecipeVariantProps } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import {
  h1Recipe,
  h1Style,
  h2Recipe,
  h2Style,
  h3Recipe,
  h3Style,
  h4Recipe,
  h4Style,
  h5Recipe,
  h5Style,
  h6Recipe,
  h6Style,
} from './Heading.css';

type HeadingRecipeVariants = RecipeVariantProps<typeof h1Recipe>;

interface HeadingOwnProps extends HeadingRecipeVariants, CSSProps {}

type HeadingProps<C extends ElementType> = PolymorphicComponentProps<C, HeadingOwnProps>;

function createHeadingComponent<C extends ElementType>(
  defaultElement: C,
  recipe: typeof h1Recipe,
  baseStyle: string,
  displayName: string,
) {
  type HeadingComponent = PolymorphicComponent<C, HeadingOwnProps>;

  const HeadingImpl = forwardPolymorphicRef(
    <E extends ElementType = C>(
      { as, className, css, style, transform, ...props }: HeadingProps<E>,
      ref?: PolymorphicRef<E>,
    ) => {
      const Component = (as || defaultElement) as ElementType;
      const mergedStyles = useInlineStyle(css, style);

      const combinedClassName = cx(transform ? recipe({ transform }) : baseStyle, className);

      return <Component ref={ref} className={combinedClassName} style={mergedStyles} {...props} />;
    },
  );

  HeadingImpl.displayName = displayName;

  return HeadingImpl as HeadingComponent;
}

export type H1Props<C extends ElementType = 'h1'> = HeadingProps<C>;
export type H2Props<C extends ElementType = 'h2'> = HeadingProps<C>;
export type H3Props<C extends ElementType = 'h3'> = HeadingProps<C>;
export type H4Props<C extends ElementType = 'h4'> = HeadingProps<C>;
export type H5Props<C extends ElementType = 'h5'> = HeadingProps<C>;
export type H6Props<C extends ElementType = 'h6'> = HeadingProps<C>;

export const H1 = createHeadingComponent<'h1'>('h1', h1Recipe, h1Style, 'H1');
export const H2 = createHeadingComponent<'h2'>('h2', h2Recipe, h2Style, 'H2');
export const H3 = createHeadingComponent<'h3'>('h3', h3Recipe, h3Style, 'H3');
export const H4 = createHeadingComponent<'h4'>('h4', h4Recipe, h4Style, 'H4');
export const H5 = createHeadingComponent<'h5'>('h5', h5Recipe, h5Style, 'H5');
export const H6 = createHeadingComponent<'h6'>('h6', h6Recipe, h6Style, 'H6');
