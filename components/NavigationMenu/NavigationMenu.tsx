import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu';
import React, { ElementType, forwardRef } from 'react';

import { createPolymorphicPart } from '@/styles/createPolymorphicPart';
import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { PolymorphicComponentProps } from '@/styles/polymorphic';
import { RecipeVariantProps, splitVariants } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import {
  navigationMenuContentRecipe,
  navigationMenuItem,
  navigationMenuList,
  navigationMenuTrigger,
} from './NavigationMenu.css';

export type NavigationMenuProps = Omit<NavigationMenuPrimitive.NavigationMenuProps, 'asChild'> &
  CSSProps;

export const NavigationMenu = forwardRef<HTMLElement, NavigationMenuProps>(
  ({ css, style, ...props }, ref) => (
    <NavigationMenuPrimitive.Root ref={ref} style={useInlineStyle(css, style)} {...props} />
  ),
);

NavigationMenu.displayName = 'NavigationMenu';

export type NavigationMenuListProps<C extends ElementType = 'ul'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

export const NavigationMenuList = createPolymorphicPart<'ul'>(NavigationMenuPrimitive.List, {
  displayName: 'NavigationMenuList',
  className: navigationMenuList,
});

type NavigationMenuItemOwnProps = Pick<NavigationMenuPrimitive.NavigationMenuItemProps, 'value'>;

export type NavigationMenuItemProps<C extends ElementType = 'li'> = PolymorphicComponentProps<
  C,
  NavigationMenuItemOwnProps & CSSProps
>;

export const NavigationMenuItem = createPolymorphicPart<'li', NavigationMenuItemOwnProps>(
  NavigationMenuPrimitive.Item,
  { displayName: 'NavigationMenuItem', className: navigationMenuItem },
);

export type NavigationMenuTriggerProps<C extends ElementType = 'button'> =
  PolymorphicComponentProps<C, CSSProps>;

export const NavigationMenuTrigger = createPolymorphicPart<'button'>(
  NavigationMenuPrimitive.Trigger,
  { displayName: 'NavigationMenuTrigger', className: navigationMenuTrigger },
);

type NavigationMenuLinkOwnProps = Pick<
  NavigationMenuPrimitive.NavigationMenuLinkProps,
  'active' | 'onSelect'
>;

export type NavigationMenuLinkProps<C extends ElementType = 'a'> = PolymorphicComponentProps<
  C,
  NavigationMenuLinkOwnProps & CSSProps
>;

export const NavigationMenuLink = createPolymorphicPart<'a', NavigationMenuLinkOwnProps>(
  NavigationMenuPrimitive.Link,
  { displayName: 'NavigationMenuLink' },
);

type NavigationMenuContentVariants = RecipeVariantProps<typeof navigationMenuContentRecipe>;

export type NavigationMenuContentProps = Omit<
  NavigationMenuPrimitive.NavigationMenuContentProps,
  'asChild'
> &
  CSSProps &
  NavigationMenuContentVariants;

export const NavigationMenuContent = forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  ({ className, css, style, ...rest }, ref) => {
    const [variants, props] = splitVariants(navigationMenuContentRecipe, rest);

    return (
      <NavigationMenuPrimitive.Content
        ref={ref}
        className={cx(navigationMenuContentRecipe(variants), className)}
        style={useInlineStyle(css, style)}
        {...props}
      />
    );
  },
);

NavigationMenuContent.displayName = 'NavigationMenuContent';

type NavigationMenuForceMountProps = Pick<
  NavigationMenuPrimitive.NavigationMenuViewportProps,
  'forceMount'
>;

export type NavigationMenuViewportProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  NavigationMenuForceMountProps & CSSProps
>;

export const NavigationMenuViewport = createPolymorphicPart<'div', NavigationMenuForceMountProps>(
  NavigationMenuPrimitive.Viewport,
  { displayName: 'NavigationMenuViewport' },
);

export type NavigationMenuIndicatorProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  NavigationMenuForceMountProps & CSSProps
>;

export const NavigationMenuIndicator = createPolymorphicPart<'div', NavigationMenuForceMountProps>(
  NavigationMenuPrimitive.Indicator,
  { displayName: 'NavigationMenuIndicator' },
);
