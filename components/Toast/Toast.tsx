import {
  CheckCircledIcon,
  Cross2Icon,
  CrossCircledIcon,
  ExclamationTriangleIcon,
  InfoCircledIcon,
} from '@radix-ui/react-icons';
import * as ToastPrimitive from '@radix-ui/react-toast';
import React, {
  ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  ReactNode,
  useContext,
} from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { Button } from '@/components/Button/Button';
import { IconButton } from '@/components/IconButton/IconButton';

import {
  toastAction,
  toastClose,
  toastContent,
  toastDescription,
  toastFilledRecipe,
  toastIconRecipe,
  toastRoot,
  toastTitle,
  ToastVariant,
} from './Toast.css';

export type { ToastVariant };

export type ToastAppearance = 'outline' | 'filled';

const ToastAppearanceContext = createContext<ToastAppearance>('outline');

export const ToastAppearanceProvider = ToastAppearanceContext.Provider;

const DEFAULT_ICONS: Record<ToastVariant, ReactNode> = {
  gray: null,
  info: <InfoCircledIcon />,
  success: <CheckCircledIcon />,
  warning: <ExclamationTriangleIcon />,
  error: <CrossCircledIcon />,
};

export interface ToastProps
  extends Omit<ComponentPropsWithoutRef<typeof ToastPrimitive.Root>, 'asChild'>, CSSProps {
  variant?: ToastVariant;
  /** `filled` colors the whole toast by variant; gray stays as is. */
  appearance?: ToastAppearance;
  /** Replaces the variant icon. Pass `null` to show no icon. */
  icon?: ReactNode;
  closeLabel?: string;
}

export const Toast = forwardRef<HTMLLIElement, ToastProps>(
  (
    {
      variant = 'gray',
      appearance: appearanceProp,
      icon,
      closeLabel = 'Close',
      type,
      className,
      css,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const mergedStyles = useInlineStyle(css, style);
    const defaultAppearance = useContext(ToastAppearanceContext);
    const appearance = appearanceProp ?? defaultAppearance;
    const resolvedIcon = icon === undefined ? DEFAULT_ICONS[variant] : icon;

    return (
      <ToastPrimitive.Root
        ref={ref}
        type={type ?? (variant === 'error' ? 'foreground' : 'background')}
        className={cx(
          toastRoot,
          appearance === 'filled' && variant !== 'gray' && toastFilledRecipe({ variant }),
          className,
        )}
        style={mergedStyles}
        {...props}
      >
        {resolvedIcon ? (
          <span className={toastIconRecipe({ variant })} aria-hidden>
            {resolvedIcon}
          </span>
        ) : null}
        <div className={toastContent}>{children}</div>
        <ToastPrimitive.Close asChild>
          <IconButton size="1" aria-label={closeLabel} className={toastClose}>
            <Cross2Icon aria-hidden />
          </IconButton>
        </ToastPrimitive.Close>
      </ToastPrimitive.Root>
    );
  },
);

Toast.displayName = 'Toast';

export interface ToastTitleProps
  extends Omit<ComponentPropsWithoutRef<typeof ToastPrimitive.Title>, 'asChild'>, CSSProps {}

export const ToastTitle = forwardRef<HTMLDivElement, ToastTitleProps>(
  ({ className, css, style, ...props }, ref) => (
    <ToastPrimitive.Title
      ref={ref}
      className={cx(toastTitle, className)}
      style={useInlineStyle(css, style)}
      {...props}
    />
  ),
);

ToastTitle.displayName = 'ToastTitle';

export interface ToastDescriptionProps
  extends Omit<ComponentPropsWithoutRef<typeof ToastPrimitive.Description>, 'asChild'>, CSSProps {}

export const ToastDescription = forwardRef<HTMLDivElement, ToastDescriptionProps>(
  ({ className, css, style, ...props }, ref) => (
    <ToastPrimitive.Description
      ref={ref}
      className={cx(toastDescription, className)}
      style={useInlineStyle(css, style)}
      {...props}
    />
  ),
);

ToastDescription.displayName = 'ToastDescription';

export interface ToastActionProps
  extends Omit<ComponentPropsWithoutRef<typeof ToastPrimitive.Action>, 'asChild'>, CSSProps {}

export const ToastAction = forwardRef<HTMLButtonElement, ToastActionProps>(
  ({ altText, className, css, ...props }, ref) => (
    <ToastPrimitive.Action altText={altText} asChild>
      <Button
        ref={ref}
        variant="secondary"
        size="small"
        css={css}
        className={cx(toastAction, className)}
        {...props}
      />
    </ToastPrimitive.Action>
  ),
);

ToastAction.displayName = 'ToastAction';
