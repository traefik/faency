import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { CheckIcon } from '@radix-ui/react-icons';
import React, { ElementType, forwardRef } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import {
  dropdownMenuContentRecipe,
  dropdownMenuItem,
  dropdownMenuItemIndicator,
  dropdownMenuLabel,
  dropdownMenuRadioDot,
  dropdownMenuRadioIndicator,
  dropdownMenuSeparator,
} from './DropdownMenu.css';

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

export type DropdownMenuTriggerProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const DropdownMenuTrigger = createPolymorphicPart<'button'>(DropdownMenuPrimitive.Trigger, {
  displayName: 'DropdownMenuTrigger',
});

type DropdownMenuContentVariants = RecipeVariantProps<typeof dropdownMenuContentRecipe>;

export type DropdownMenuContentProps = Omit<
  DropdownMenuPrimitive.DropdownMenuContentProps,
  'asChild'
> &
  CSSProps &
  DropdownMenuContentVariants;

export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(dropdownMenuContentRecipe, rest);

    return (
      <DropdownMenuPrimitive.Content
        ref={ref}
        className={cx(dropdownMenuContentRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

DropdownMenuContent.displayName = 'DropdownMenuContent';

type DropdownMenuItemOwnProps = Pick<
  DropdownMenuPrimitive.DropdownMenuItemProps,
  'disabled' | 'onSelect' | 'textValue'
>;

export type DropdownMenuItemProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  DropdownMenuItemOwnProps & CSSProps
>;

export const DropdownMenuItem = createPolymorphicPart<'div', DropdownMenuItemOwnProps>(
  DropdownMenuPrimitive.Item,
  { displayName: 'DropdownMenuItem', className: dropdownMenuItem },
);

export type DropdownMenuCheckboxItemProps = Omit<
  DropdownMenuPrimitive.DropdownMenuCheckboxItemProps,
  'asChild'
> &
  CSSProps;

export const DropdownMenuCheckboxItem = forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(
  ({ className, css, style, children, ...props }, ref) => (
    <DropdownMenuPrimitive.CheckboxItem
      ref={ref}
      className={cx(dropdownMenuItem, className)}
      style={useInlineStyle(css, style)}
      {...props}
    >
      <span className={dropdownMenuItemIndicator}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  ),
);

DropdownMenuCheckboxItem.displayName = 'DropdownMenuCheckboxItem';

export type DropdownMenuRadioItemProps = Omit<
  DropdownMenuPrimitive.DropdownMenuRadioItemProps,
  'asChild'
> &
  CSSProps;

export const DropdownMenuRadioItem = forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(
  ({ className, css, style, children, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioItem
      ref={ref}
      className={cx(dropdownMenuItem, className)}
      style={useInlineStyle(css, style)}
      {...props}
    >
      <span className={dropdownMenuItemIndicator}>
        <DropdownMenuPrimitive.ItemIndicator>
          <span className={dropdownMenuRadioIndicator}>
            <span className={dropdownMenuRadioDot} />
          </span>
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  ),
);

DropdownMenuRadioItem.displayName = 'DropdownMenuRadioItem';

export type DropdownMenuLabelProps = Omit<DropdownMenuPrimitive.DropdownMenuLabelProps, 'asChild'> &
  CSSProps;

export const DropdownMenuLabel = forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  ({ className, css, style, ...props }, ref) => (
    <DropdownMenuPrimitive.Label
      ref={ref}
      className={cx(dropdownMenuLabel, className)}
      style={useInlineStyle(css, style)}
      {...props}
    />
  ),
);

DropdownMenuLabel.displayName = 'DropdownMenuLabel';

export type DropdownMenuSeparatorProps = Omit<
  DropdownMenuPrimitive.DropdownMenuSeparatorProps,
  'asChild'
> &
  CSSProps;

export const DropdownMenuSeparator = forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(
  ({ className, css, style, ...props }, ref) => (
    <DropdownMenuPrimitive.Separator
      ref={ref}
      className={cx(dropdownMenuSeparator, className)}
      style={useInlineStyle(css, style)}
      {...props}
    />
  ),
);

DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

export type DropdownMenuGroupProps = Omit<DropdownMenuPrimitive.DropdownMenuGroupProps, 'asChild'> &
  CSSProps;

export const DropdownMenuGroup = forwardRef<HTMLDivElement, DropdownMenuGroupProps>(
  ({ css, style, ...props }, ref) => (
    <DropdownMenuPrimitive.Group ref={ref} style={useInlineStyle(css, style)} {...props} />
  ),
);

DropdownMenuGroup.displayName = 'DropdownMenuGroup';

export type DropdownMenuRadioGroupProps = Omit<
  DropdownMenuPrimitive.DropdownMenuRadioGroupProps,
  'asChild'
> &
  CSSProps;

export const DropdownMenuRadioGroup = forwardRef<HTMLDivElement, DropdownMenuRadioGroupProps>(
  ({ css, style, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioGroup ref={ref} style={useInlineStyle(css, style)} {...props} />
  ),
);

DropdownMenuRadioGroup.displayName = 'DropdownMenuRadioGroup';
