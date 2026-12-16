import React, { ElementType, forwardRef, ReactNode } from 'react';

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

import {
  navigationContainer,
  navigationDrawerRecipe,
  navigationItem,
  navigationItemEnd,
  navigationItemLabel,
  navigationItemStart,
} from './Navigation.css';

export type NavigationContainerProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  CSSProps
>;

type NavigationContainerComponent = PolymorphicComponent<'div', CSSProps>;

const NavigationContainerImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, ...props }: NavigationContainerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'div';
    const mergedStyles = useInlineStyle(css, style);

    return (
      <Component
        ref={ref}
        className={cx(navigationContainer, className)}
        style={mergedStyles}
        {...props}
      />
    );
  },
);

NavigationContainerImpl.displayName = 'NavigationContainer';

export const NavigationContainer = NavigationContainerImpl as NavigationContainerComponent;

type NavigationDrawerVariants = RecipeVariantProps<typeof navigationDrawerRecipe>;

export interface NavigationDrawerOwnProps extends NavigationDrawerVariants, CSSProps {}

export type NavigationDrawerProps<C extends ElementType = 'nav'> = PolymorphicComponentProps<
  C,
  NavigationDrawerOwnProps
>;

type NavigationDrawerComponent = PolymorphicComponent<'nav', NavigationDrawerOwnProps>;

const NavigationDrawerImpl = forwardPolymorphicRef(
  <C extends ElementType = 'nav'>(
    { as, className, css, style, ...rest }: NavigationDrawerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'nav';
    const [variants, props] = splitVariants(navigationDrawerRecipe, rest);
    const mergedStyles = useInlineStyle(css, style);

    return (
      <Component
        ref={ref}
        className={cx(navigationDrawerRecipe(variants), className)}
        style={mergedStyles}
        {...props}
      />
    );
  },
);

NavigationDrawerImpl.displayName = 'NavigationDrawer';

export const NavigationDrawer = NavigationDrawerImpl as NavigationDrawerComponent;

export interface NavigationItemOwnProps extends CSSProps {
  active?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

export type NavigationItemProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  NavigationItemOwnProps
>;

type NavigationItemComponent = PolymorphicComponent<'button', NavigationItemOwnProps>;

const NavigationItemImpl = forwardPolymorphicRef(
  <C extends ElementType = 'button'>(
    {
      as,
      active = false,
      startAdornment,
      endAdornment,
      children,
      className,
      css,
      style,
      ...props
    }: NavigationItemProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = as || 'button';
    const isButton = Component === 'button';
    const mergedStyles = useInlineStyle(css, style);

    return (
      <Component
        ref={ref}
        type={isButton ? 'button' : undefined}
        aria-current={active && !isButton ? 'page' : undefined}
        data-active={active ? '' : undefined}
        className={cx(navigationItem, className)}
        style={mergedStyles}
        {...props}
      >
        {startAdornment ? <span className={navigationItemStart}>{startAdornment}</span> : null}
        <span className={navigationItemLabel}>{children}</span>
        {endAdornment ? <span className={navigationItemEnd}>{endAdornment}</span> : null}
      </Component>
    );
  },
);

NavigationItemImpl.displayName = 'NavigationItem';

export const NavigationItem = NavigationItemImpl as NavigationItemComponent;

export type NavigationLinkProps = Omit<NavigationItemProps<'a'>, 'as' | 'ref'>;

export const NavigationLink = forwardRef<HTMLAnchorElement, NavigationLinkProps>((props, ref) => (
  <NavigationItem as="a" ref={ref} {...props} />
));

NavigationLink.displayName = 'NavigationLink';
