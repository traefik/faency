import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import { ElementType } from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { forwardPolymorphicRef } from '@/styles/forwardPolymorphicRef';
import {
  PolymorphicComponent,
  PolymorphicComponentProps,
  PolymorphicRef,
} from '@/styles/polymorphic';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { buttonSwitchContainer, buttonSwitchItem } from './ButtonSwitch.css';

// Container Component
interface ButtonSwitchContainerOwnProps extends CSSProps {
  type?: 'single' | 'multiple';
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: any) => void;
  disabled?: boolean;
  rovingFocus?: boolean;
  loop?: boolean;
  orientation?: 'horizontal' | 'vertical';
  dir?: 'ltr' | 'rtl';
}

export type ButtonSwitchContainerProps<C extends ElementType = 'div'> = PolymorphicComponentProps<
  C,
  ButtonSwitchContainerOwnProps
>;

type ButtonSwitchContainerComponent = PolymorphicComponent<'div', ButtonSwitchContainerOwnProps>;

const ButtonSwitchContainerImpl = forwardPolymorphicRef(
  <C extends ElementType = 'div'>(
    { as, className, css, style, children, ...props }: ButtonSwitchContainerProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = (as || 'div') as any;
    const mergedStyles = useInlineStyle(css, style);

    if (as) {
      return (
        <Component
          ref={ref}
          className={cx(buttonSwitchContainer, className)}
          style={mergedStyles}
          role="group"
          {...props}
        >
          {children}
        </Component>
      );
    }

    return (
      <ToggleGroupPrimitive.Root
        ref={ref as any}
        className={cx(buttonSwitchContainer, className)}
        style={mergedStyles}
        {...(props as any)}
      >
        {children}
      </ToggleGroupPrimitive.Root>
    );
  },
);

ButtonSwitchContainerImpl.displayName = 'ButtonSwitchContainer';

export const ButtonSwitchContainer = ButtonSwitchContainerImpl as ButtonSwitchContainerComponent;

// Item Component
interface ButtonSwitchItemOwnProps extends CSSProps {
  value: string;
  disabled?: boolean;
}

export type ButtonSwitchItemProps<C extends ElementType = 'button'> = PolymorphicComponentProps<
  C,
  ButtonSwitchItemOwnProps
>;

type ButtonSwitchItemComponent = PolymorphicComponent<'button', ButtonSwitchItemOwnProps>;

const ButtonSwitchItemImpl = forwardPolymorphicRef(
  <C extends ElementType = 'button'>(
    { as, className, css, style, children, ...props }: ButtonSwitchItemProps<C>,
    ref?: PolymorphicRef<C>,
  ) => {
    const Component = (as || 'button') as any;
    const mergedStyles = useInlineStyle(css, style);

    if (as) {
      return (
        <Component
          ref={ref}
          className={cx(buttonSwitchItem, className)}
          style={mergedStyles}
          role="radio"
          {...props}
        >
          {children}
        </Component>
      );
    }

    return (
      <ToggleGroupPrimitive.Item
        ref={ref as any}
        className={cx(buttonSwitchItem, className)}
        style={mergedStyles}
        {...(props as any)}
      >
        {children}
      </ToggleGroupPrimitive.Item>
    );
  },
);

ButtonSwitchItemImpl.displayName = 'ButtonSwitchItem';

export const ButtonSwitchItem = ButtonSwitchItemImpl as ButtonSwitchItemComponent;
