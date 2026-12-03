import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { CheckIcon, DividerHorizontalIcon } from '@radix-ui/react-icons';
import React from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { type RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { useFieldControl } from '@/components/Field/FieldContext';

import {
  checkboxCheckIcon,
  checkboxIndeterminateIcon,
  checkboxIndicator,
  checkboxRecipe,
} from './Checkbox.css';

type CheckboxRecipeVariants = RecipeVariantProps<typeof checkboxRecipe>;

export interface CheckboxOwnProps extends CSSProps {
  size?: CheckboxRecipeVariants['size'];
}

export type CheckboxProps = Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  'asChild'
> &
  CheckboxOwnProps;

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(
  (
    {
      id,
      disabled,
      className,
      css,
      style,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    forwardedRef,
  ) => {
    const [variants, props] = splitVariants(checkboxRecipe, rest);
    const control = useFieldControl({
      id,
      disabled,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
    });

    const mergedStyles = useInlineStyle(css, style);

    return (
      <CheckboxPrimitive.Root
        {...props}
        id={control.id}
        disabled={control.disabled}
        aria-describedby={control['aria-describedby']}
        aria-invalid={control['aria-invalid']}
        className={cx(checkboxRecipe(variants), className)}
        style={mergedStyles}
        ref={forwardedRef}
      >
        <CheckboxPrimitive.Indicator className={checkboxIndicator}>
          <CheckIcon className={checkboxCheckIcon} height={40} width={40} aria-hidden />
          <DividerHorizontalIcon
            className={checkboxIndeterminateIcon}
            height={40}
            width={40}
            aria-hidden
          />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );
  },
);

Checkbox.displayName = 'Checkbox';
