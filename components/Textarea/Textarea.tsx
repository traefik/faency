import React from 'react';

import { CSSProps } from '@/styles/cssProps';
import { cx } from '@/styles/cx';
import type { RecipeVariantProps } from '@/styles/recipeVariants';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { Field } from '@/components/Field/Field';
import { FieldLabelProps, useFieldControl } from '@/components/Field/FieldContext';
import { Label } from '@/components/Label';

import { adornmentWrapperEnd, styledTextareaRecipe, textareaWrapperRecipe } from './Textarea.css';

type StyledTextareaRecipeVariants = RecipeVariantProps<typeof styledTextareaRecipe>;

export interface TextareaOwnProps extends CSSProps {
  variant?: StyledTextareaRecipeVariants['variant'];
  state?: StyledTextareaRecipeVariants['state'];
  cursor?: StyledTextareaRecipeVariants['cursor'];
  resize?: StyledTextareaRecipeVariants['resize'];
  label?: string;
  description?: React.ReactNode;
  error?: React.ReactNode;
  announceError?: boolean;
  endAdornment?: React.ReactNode;
  rootCss?: CSSProps['css'];
}

export type TextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> &
  TextareaOwnProps;

type TextareaControlProps = Omit<
  TextareaProps,
  'label' | 'description' | 'error' | 'announceError' | 'rootCss'
>;

const TextareaControl = React.forwardRef<HTMLTextAreaElement, TextareaControlProps>(
  (
    {
      state,
      disabled,
      id,
      css,
      endAdornment,
      variant,
      cursor,
      resize,
      className,
      style,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const control = useFieldControl({
      id,
      disabled,
      invalid: state === 'invalid',
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
    });
    const resolvedState = control.invalid ? 'invalid' : state;
    const hasEndAdornment = Boolean(endAdornment);

    const mergedStyles = useInlineStyle(css, style);

    const textareaWrapperClass = textareaWrapperRecipe({
      state: resolvedState,
      disabled: control.disabled,
    });
    const styledTextareaClass = styledTextareaRecipe({
      variant,
      state: resolvedState,
      cursor,
      resize,
      endAdornment: hasEndAdornment,
    });

    return (
      <div className={textareaWrapperClass}>
        <textarea
          id={control.id}
          disabled={control.disabled}
          ref={forwardedRef}
          className={cx(styledTextareaClass, className)}
          style={mergedStyles}
          aria-describedby={control['aria-describedby']}
          aria-invalid={control['aria-invalid']}
          {...props}
        />
        {hasEndAdornment && <div className={adornmentWrapperEnd}>{endAdornment}</div>}
      </div>
    );
  },
);

TextareaControl.displayName = 'TextareaControl';

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, description, error, announceError, id, rootCss, state, ...props }, forwardedRef) => {
    return (
      <Field
        id={id}
        label={
          label &&
          ((labelProps: FieldLabelProps) => (
            <Label {...labelProps} css={{ display: 'block' }}>
              {label}
            </Label>
          ))
        }
        description={description}
        error={error}
        announceError={announceError}
        invalid={state === 'invalid'}
        disabled={props.disabled}
        css={rootCss}
      >
        <TextareaControl ref={forwardedRef} id={id} state={state} {...props} />
      </Field>
    );
  },
);

Textarea.displayName = 'Textarea';
