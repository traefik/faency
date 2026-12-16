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

import { badgeRecipe, interactiveBadgeRecipe } from './Badge.css';

export const COLORS = ['gray', 'red', 'blue', 'green', 'neon', 'orange', 'purple'] as const;

type BadgeRecipeVariants = RecipeVariantProps<typeof badgeRecipe>;

interface BadgeOwnProps extends Omit<BadgeRecipeVariants, 'color'>, CSSProps {
  interactive?: boolean;
}

export type BadgeProps<C extends ElementType = 'span'> = PolymorphicComponentProps<
  C,
  BadgeOwnProps
>;

type BadgeComponent = PolymorphicComponent<'span', BadgeOwnProps>;

const BadgeComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'span'>(
    { as, interactive, className, css, style, ...rest }: BadgeProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || (interactive ? 'button' : 'span');
    const [variants, props] = splitVariants(badgeRecipe, rest);

    const mergedStyles = useInlineStyle(css, style);

    const recipe = interactive ? interactiveBadgeRecipe : badgeRecipe;
    const recipeClass = recipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

BadgeComponentImpl.displayName = 'Badge';

export const Badge = BadgeComponentImpl as BadgeComponent;
