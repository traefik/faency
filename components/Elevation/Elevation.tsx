import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { elevationRecipe } from './Elevation.css';

type ElevationRecipeVariants = RecipeVariantProps<typeof elevationRecipe>;

interface ElevationOwnProps extends CSSProps {
  variant?: ElevationRecipeVariants['variant'];
}

export type ElevationProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  ElevationOwnProps
>;

type ElevationComponent = PolymorphicComponent<'div', ElevationOwnProps>;

const ElevationComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...rest }: ElevationProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const [variants, props] = splitVariants(elevationRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);
    const recipeClass = elevationRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

ElevationComponentImpl.displayName = 'Elevation';

export const Elevation = ElevationComponentImpl as ElevationComponent;
