import { globalStyle, style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

import { breakpoints } from '@/styles/breakpoints.css';
import { stateLayers } from '@/styles/stateLayers';
import { tokens } from '@/styles/tokens.css';

const FOCUS_SHADOW =
  '0 1px 5px 0 hsla(0, 0%, 0%, 0.2), 0 3px 1px -2px hsla(0, 0%, 0%, 0.12), 0 2px 2px 0 hsla(0, 0%, 0%, 0.14)';
const CARET_WIDTH = '15px';

const triggerSize = (height: string, radius: string, fontSize: string, space: string) => ({
  height,
  borderRadius: radius,
  fontSize,
  paddingInlineStart: space,
  paddingInlineEnd: `calc(${space} / 2)`,
  gap: `calc(${space} / 2)`,
});

export const selectTriggerRecipe = recipe({
  base: {
    appearance: 'none',
    border: 'none',
    margin: 0,
    outline: 'none',
    WebkitTapHighlightColor: 'rgba(0,0,0,0)',
    boxSizing: 'border-box',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    backgroundColor: tokens.colors.selectBg,
    boxShadow: `inset 0 0 0 1px ${tokens.colors.selectBorder}`,
    color: tokens.colors.selectText,
    fontFamily: tokens.fonts.rubik,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: tokens.fontWeights.regular,
    textAlign: 'start',
    cursor: 'default',

    selectors: {
      '&[data-placeholder]': {
        color: tokens.colors.selectPlaceholder,
      },
      '&:focus-visible': {
        boxShadow: `inset 0 0 0 2px ${tokens.colors.selectFocusBorder}, ${FOCUS_SHADOW}`,
      },
      '&:disabled': {
        pointerEvents: 'none',
        opacity: 0.7,
        color: tokens.colors.selectDisabledText,
      },
    },

    '@media': {
      [breakpoints.hover]: {
        selectors: {
          '&:hover': {
            backgroundImage: stateLayers(tokens.colors.primaryTint, tokens.colors.selectHoverBg),
          },
        },
      },
    },
  },

  variants: {
    size: {
      small: triggerSize(
        tokens.sizes['5'],
        tokens.radii['2'],
        tokens.fontSizes['1'],
        tokens.space['2'],
      ),
      medium: triggerSize(
        tokens.sizes['6'],
        tokens.radii['3'],
        tokens.fontSizes['3'],
        tokens.space['3'],
      ),
      large: triggerSize(
        tokens.sizes['7'],
        tokens.radii['3'],
        tokens.fontSizes['3'],
        tokens.space['3'],
      ),
    },
    variant: {
      ghost: {
        boxShadow: 'none',
        backgroundColor: 'transparent',
        selectors: {
          '&:focus-visible': {
            backgroundColor: tokens.colors.loContrast,
            boxShadow: `inset 0 0 0 1px ${tokens.colors.selectFocusBorder}, 0 0 0 1px ${tokens.colors.selectFocusBorder}`,
          },
        },
        '@media': {
          [breakpoints.hover]: {
            selectors: {
              '&:hover': {
                boxShadow: `inset 0 0 0 1px ${tokens.colors.slate.A7}`,
                backgroundColor: tokens.colors.selectHoverBg,
              },
            },
          },
        },
      },
    },
    state: {
      invalid: {
        boxShadow: `inset 0 0 0 1px ${tokens.colors.selectInvalidBorder}`,
        selectors: {
          '&:focus-visible': {
            boxShadow: `inset 0 0 0 2px ${tokens.colors.selectInvalidBorder}, ${FOCUS_SHADOW}`,
          },
        },
        '@media': {
          [breakpoints.hover]: {
            selectors: {
              '&:hover': {
                backgroundImage: stateLayers(
                  tokens.colors.selectInvalidHoverTint,
                  tokens.colors.selectHoverBg,
                ),
              },
            },
          },
        },
      },
    },
  },

  defaultVariants: {
    size: 'medium',
  },
});

export const selectValue = style({
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const selectIcon = style({
  flexShrink: 0,
  width: CARET_WIDTH,
  height: CARET_WIDTH,
});

export const selectContent = style({
  zIndex: tokens.zIndices.max,
  boxSizing: 'border-box',
  minWidth: 'var(--radix-select-trigger-width)',
  maxWidth: 'var(--radix-select-content-available-width)',
  maxHeight: 'min(320px, var(--radix-select-content-available-height))',
  overflow: 'hidden',
  backgroundColor: tokens.colors.cardBackground,
  border: `1px solid ${tokens.colors.comboboxContentBorder}`,
  borderRadius: tokens.radii['3'],
  fontFamily: tokens.fonts.rubik,
  outline: 'none',
});

export const selectViewport = style({
  padding: tokens.space['1'],

  selectors: {
    '&[data-scrollable]': {
      paddingInlineEnd: 0,
    },
  },
});

// Radix hides the scrollbar of the viewport: the extra attribute outranks its rule.
const viewportScrollbar = `${selectViewport}[data-radix-select-viewport]`;

globalStyle(viewportScrollbar, {
  scrollbarWidth: 'thin',
  scrollbarColor: `${tokens.colors.selectScrollbarThumb} transparent`,
});

// For browsers without scrollbar-width, which ignore these when it is supported.
globalStyle(`${viewportScrollbar}::-webkit-scrollbar`, {
  display: 'block',
  width: 8,
});

globalStyle(`${viewportScrollbar}::-webkit-scrollbar-thumb`, {
  backgroundColor: tokens.colors.selectScrollbarThumb,
  borderRadius: tokens.radii.pill,
});

const textSizeVariants = {
  small: { fontSize: tokens.fontSizes['1'] },
  medium: { fontSize: tokens.fontSizes['3'] },
  large: { fontSize: tokens.fontSizes['3'] },
};

export const selectItemRecipe = recipe({
  base: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: tokens.space['2'],
    paddingBlock: tokens.space['2'],
    paddingInline: tokens.space['2'],
    borderRadius: tokens.radii['2'],
    color: tokens.colors.hiContrast,
    lineHeight: 1.3,
    outline: 'none',
    userSelect: 'none',
    cursor: 'pointer',

    selectors: {
      '&[data-highlighted]': {
        backgroundImage: stateLayers(tokens.colors.comboboxOptionHighlightBg),
      },
      '&[data-disabled]': {
        color: tokens.colors.textSubtle,
        opacity: 0.7,
        cursor: 'default',
      },
      '&[hidden]': {
        display: 'none',
      },
    },
  },

  variants: {
    size: textSizeVariants,
  },

  defaultVariants: {
    size: 'medium',
  },
});

export const selectItemContent = style({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  overflowWrap: 'anywhere',
});

export const selectItemDescriptionRecipe = recipe({
  base: {
    color: tokens.colors.textSubtle,
  },

  variants: {
    size: {
      small: { fontSize: tokens.fontSizes['0'] },
      medium: { fontSize: tokens.fontSizes['1'] },
      large: { fontSize: tokens.fontSizes['1'] },
    },
  },

  defaultVariants: {
    size: 'medium',
  },
});

export const selectItemIndicator = style({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: CARET_WIDTH,
  height: CARET_WIDTH,
});

export const selectLabelRecipe = recipe({
  base: {
    paddingBlock: tokens.space['1'],
    paddingInline: tokens.space['2'],
    color: tokens.colors.textSubtle,
    fontWeight: tokens.fontWeights.medium,
    lineHeight: 1.3,
  },

  variants: {
    size: {
      small: { fontSize: tokens.fontSizes['0'] },
      medium: { fontSize: tokens.fontSizes['1'] },
      large: { fontSize: tokens.fontSizes['1'] },
    },
  },

  defaultVariants: {
    size: 'medium',
  },
});

export const selectSeparator = style({
  height: 1,
  marginBlock: tokens.space['1'],
  backgroundColor: tokens.colors.divider,
});

// Same inline padding as the trigger, so the icons line up with its text and caret.
const searchSize = (height: string, fontSize: string, space: string) => ({
  height,
  fontSize,
  paddingInlineStart: space,
  paddingInlineEnd: `calc(${space} / 2)`,
});

export const selectSearchRecipe = recipe({
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.space['2'],
    flexShrink: 0,
    borderBottom: `1px solid ${tokens.colors.divider}`,
    color: tokens.colors.textSubtle,
  },

  variants: {
    size: {
      small: searchSize(tokens.sizes['5'], tokens.fontSizes['1'], tokens.space['2']),
      medium: searchSize(tokens.sizes['6'], tokens.fontSizes['3'], tokens.space['3']),
      large: searchSize(tokens.sizes['7'], tokens.fontSizes['3'], tokens.space['3']),
    },
  },

  defaultVariants: {
    size: 'medium',
  },
});

export const selectSearchInput = style({
  flex: 1,
  minWidth: 0,
  height: '100%',
  padding: 0,
  border: 'none',
  outline: 'none',
  backgroundColor: 'transparent',
  color: tokens.colors.inputText,
  fontFamily: 'inherit',
  fontSize: 'inherit',

  '::placeholder': {
    color: tokens.colors.inputPlaceholder,
  },
});

export const selectStatusRecipe = recipe({
  base: {
    paddingBlock: tokens.space['2'],
    paddingInline: tokens.space['3'],
    color: tokens.colors.textSubtle,
    lineHeight: 1.3,
  },

  variants: {
    size: textSizeVariants,
  },

  defaultVariants: {
    size: 'medium',
  },
});
