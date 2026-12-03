import { ElementType, forwardRef } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';

import { Card, CardProps } from '@/components/Card/Card';

import { alertRecipe } from './Alert.css';

type AlertOwnProps = Pick<CardProps, 'elevation' | 'active' | 'interactive'> &
  RecipeVariantProps<typeof alertRecipe> &
  CSSProps;

export type AlertProps<C extends ElementType = 'div'> = PolymorphicComponentProps<C, AlertOwnProps>;

const AlertComponentImpl = forwardRef(
  // Not generic: TS can't match a generic `as` against Card's; the export cast types `as`.
  ({ className, ...rest }: AlertProps<ElementType>, ref?: PolymorphicRef<ElementType>) => {
    const [variants, props] = splitVariants(alertRecipe, rest);

    return <Card ref={ref} className={cx(alertRecipe(variants), className)} {...props} />;
  },
);

AlertComponentImpl.displayName = 'Alert';

export const Alert = AlertComponentImpl as PolymorphicComponent<'div', AlertOwnProps>;
