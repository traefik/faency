import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { type RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { skeletonRecipe } from './Skeleton.css';

type SkeletonRecipeVariants = RecipeVariantProps<typeof skeletonRecipe>;

interface SkeletonOwnProps extends SkeletonRecipeVariants, CSSProps {}

export type SkeletonProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  SkeletonOwnProps
>;

type SkeletonComponent = PolymorphicComponent<'div', SkeletonOwnProps>;

const SkeletonImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...rest }: SkeletonProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(skeletonRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = skeletonRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

SkeletonImpl.displayName = 'Skeleton';

export const Skeleton = SkeletonImpl as SkeletonComponent;
