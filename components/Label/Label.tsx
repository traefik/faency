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

import { labelRecipe } from './Label.css';

type LabelRecipeVariants = RecipeVariantProps<typeof labelRecipe>;

interface LabelOwnProps extends LabelRecipeVariants, CSSProps {}

export type LabelProps<C extends ElementType = 'label'> = PolymorphicComponentProps<
  C,
  LabelOwnProps
>;

type LabelComponent = PolymorphicComponent<'label', LabelOwnProps>;

const LabelComponentImpl = forwardPolymorphicRef(
  <C extends ElementType = 'label'>(
    { as, className, css, style, ...rest }: LabelProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'label';
    const [variants, props] = splitVariants(labelRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    const recipeClass = labelRecipe(variants);

    return (
      <Component ref={ref} className={cx(recipeClass, className)} style={mergedStyles} {...props} />
    );
  },
);

LabelComponentImpl.displayName = 'Label';

export const Label = LabelComponentImpl as LabelComponent;
