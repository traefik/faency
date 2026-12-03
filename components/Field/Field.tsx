import React from 'react';

import { CSSProps } from '@/styles/cssProps';
import { useInlineStyle } from '@/styles/useInlineStyle';

import { Box } from '@/components/Box';
import { Label } from '@/components/Label';
import { Text } from '@/components/Text';
import { VisuallyHidden } from '@/components/VisuallyHidden';

import { endLabelRow, startControl, startLabel, startRow } from './Field.css';
import { FieldBaseProps, FieldContext, useAnnouncedError, useFieldRoot } from './FieldContext';

export type FieldProps = FieldBaseProps & { css?: CSSProps['css'] };

const MESSAGE_CSS = { display: 'block', m: 0, mt: '$1', lineHeight: 1.4 };
// The tall line of a label makes room for a control right under it. Before a hint or beside a control, it is a gap.
const COMPACT_LABEL_CSS = { lineHeight: 1.4 };
const HINT_ABOVE_CONTROL_CSS = { ...MESSAGE_CSS, mb: '$2' };

/**
 * Gives a label, a hint, a description and an error to the one form control inside it.
 * For more than one control, use `group`.
 */
export const Field = ({
  label,
  hint,
  description,
  error,
  announceError,
  labelPosition = 'top',
  children,
  css,
  ...props
}: FieldProps) => {
  const {
    context,
    ids,
    groupProps,
    messageSize,
    labelFor,
    labelVariant,
    hasLabel,
    hasHint,
    hasDescription,
    hasError,
    onFocus,
    onBlur,
  } = useFieldRoot({ label, hint, description, error, ...props });
  const announcedError = useAnnouncedError(
    Boolean(announceError),
    hasError ? ids.errorId : undefined,
    ids.labelId,
  );
  const rootStyle = useInlineStyle(css);

  const labelNode = React.useMemo(() => {
    if (!hasLabel || !ids.labelId) {
      return null;
    }
    if (typeof label === 'function') {
      return label({ variant: labelVariant, htmlFor: labelFor, id: ids.labelId });
    }
    return (
      <Label
        variant={labelVariant}
        htmlFor={labelFor}
        id={ids.labelId}
        css={hasHint || labelPosition === 'start' ? COMPACT_LABEL_CSS : undefined}
      >
        {label}
      </Label>
    );
  }, [hasLabel, hasHint, label, labelPosition, labelVariant, labelFor, ids.labelId]);

  const hintNode = hasHint && (
    <Text
      as="p"
      id={ids.hintId}
      size={messageSize}
      variant="subtle"
      css={labelPosition === 'top' ? HINT_ABOVE_CONTROL_CSS : MESSAGE_CSS}
    >
      {hint}
    </Text>
  );

  const messages = (
    <>
      {hasDescription && (
        <Text as="p" id={ids.descriptionId} size={messageSize} variant="subtle" css={MESSAGE_CSS}>
          {description}
        </Text>
      )}
      {hasError && (
        <Text as="p" id={ids.errorId} size={messageSize} variant="invalid" css={MESSAGE_CSS}>
          {error}
        </Text>
      )}
    </>
  );

  return (
    <FieldContext.Provider value={context}>
      <div
        className={labelPosition === 'start' ? startRow : undefined}
        style={rootStyle}
        onFocus={onFocus}
        onBlur={onBlur}
        {...groupProps}
      >
        {labelPosition === 'start' ? (
          <>
            <Box className={startLabel}>
              {labelNode}
              {hintNode}
            </Box>
            <Box className={startControl}>
              {children}
              {messages}
            </Box>
          </>
        ) : labelPosition === 'end' ? (
          <>
            <Box className={endLabelRow}>
              {children}
              {labelNode}
            </Box>
            {hintNode}
            {messages}
          </>
        ) : (
          <>
            {labelNode}
            {hintNode}
            {children}
            {messages}
          </>
        )}
        {announceError && <VisuallyHidden aria-live="polite">{announcedError}</VisuallyHidden>}
      </div>
    </FieldContext.Provider>
  );
};
