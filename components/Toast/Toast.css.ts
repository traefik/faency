import { createVar, keyframes, style } from '@vanilla-extract/css';
import { recipe } from '@vanilla-extract/recipes';

import { breakpoints } from '@/styles/breakpoints.css';
import type { RecipeVariantProps } from '@/styles/recipeVariants';
import { stateLayers } from '@/styles/stateLayers';
import { tokens } from '@/styles/tokens.css';

// Dark layers: lighter ones would drop the white text below 4.5:1.
const FILLED_HOVER_LAYER = 'rgba(0, 0, 0, 0.1)';
const FILLED_PRESSED_LAYER = 'rgba(0, 0, 0, 0.2)';

const enterX = createVar();
const enterY = createVar();

const slideIn = keyframes({
  from: { opacity: 0, transform: `translate(${enterX}, ${enterY})` },
  to: { opacity: 1, transform: 'translate(0, 0)' },
});

const fadeOut = keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
});

const swipeOut = keyframes({
  from: {
    transform: 'translate(var(--radix-toast-swipe-end-x), var(--radix-toast-swipe-end-y))',
  },
  to: { transform: `translate(${enterX}, ${enterY})` },
});

export const toastViewportRecipe = recipe({
  base: {
    position: 'fixed',
    zIndex: tokens.zIndices.max,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.space['2'],
    boxSizing: 'border-box',
    width: '380px',
    maxWidth: '100vw',
    margin: 0,
    padding: tokens.space['5'],
    listStyle: 'none',
    outline: 'none',
    pointerEvents: 'none',
    vars: { [enterX]: '0', [enterY]: '0' },
  },

  variants: {
    position: {
      'top-left': { top: 0, left: 0, vars: { [enterX]: '-100%' } },
      'top-center': {
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        vars: { [enterY]: '-100%' },
      },
      'top-right': { top: 0, right: 0, vars: { [enterX]: '100%' } },
      'bottom-left': { bottom: 0, left: 0, vars: { [enterX]: '-100%' } },
      'bottom-center': {
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        vars: { [enterY]: '100%' },
      },
      'bottom-right': { bottom: 0, right: 0, vars: { [enterX]: '100%' } },
    },
  },

  defaultVariants: {
    position: 'bottom-right',
  },
});

export type ToastPosition = NonNullable<RecipeVariantProps<typeof toastViewportRecipe>['position']>;

export const toastRoot = style({
  boxSizing: 'border-box',
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-start',
  gap: tokens.space['2'],
  padding: tokens.space['3'],
  backgroundColor: tokens.colors.cardBackground,
  border: `1px solid ${tokens.colors.toastBorder}`,
  borderRadius: tokens.radii['3'],
  color: tokens.colors.hiContrast,
  fontFamily: tokens.fonts.rubik,
  pointerEvents: 'auto',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${tokens.colors.focusOutline}`,
      outlineOffset: '2px',
    },
    '&[data-state="open"]': {
      animation: `${slideIn} 200ms cubic-bezier(0.16, 1, 0.3, 1)`,
    },
    '&[data-state="closed"]': {
      animation: `${fadeOut} 150ms ease-in`,
    },
    '&[data-swipe="move"]': {
      transform: 'translate(var(--radix-toast-swipe-move-x), var(--radix-toast-swipe-move-y))',
    },
    '&[data-swipe="cancel"]': {
      transform: 'translate(0, 0)',
      transition: 'transform 200ms ease-out',
    },
    '&[data-swipe="end"]': {
      animation: `${swipeOut} 100ms ease-out`,
    },
  },

  '@media': {
    [breakpoints.motion]: {
      selectors: {
        '&[data-state="open"], &[data-state="closed"], &[data-swipe="end"]': {
          animation: 'none',
        },
        '&[data-swipe="cancel"]': {
          transition: 'none',
        },
      },
    },
  },
});

export const toastFilled = style({
  borderColor: 'transparent',
  color: tokens.colors.toneOnFilled,
});

export const toastFilledRecipe = recipe({
  base: [toastFilled],

  variants: {
    variant: {
      info: { backgroundColor: tokens.colors.toneInfoFilled },
      success: { backgroundColor: tokens.colors.toneSuccessFilled },
      warning: { backgroundColor: tokens.colors.toneWarningFilled },
      error: { backgroundColor: tokens.colors.toneDangerFilled },
    },
  },
});

const inFilled = `${toastFilled} &`;

const filledFocus = { backgroundImage: stateLayers(FILLED_HOVER_LAYER) };

const filledPressed = {
  // `:hover:active` outranks the hover rules, which come later inside their media query.
  [`${inFilled}:active, ${inFilled}:hover:active`]: {
    backgroundImage: stateLayers(FILLED_PRESSED_LAYER),
  },
};

const onFilledHover = {
  [breakpoints.hover]: {
    selectors: { [`${inFilled}:hover`]: { backgroundImage: stateLayers(FILLED_HOVER_LAYER) } },
  },
};

export const toastIconRecipe = recipe({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: tokens.sizes['4'],
    height: tokens.sizes['4'],
    selectors: {
      [inFilled]: { color: tokens.colors.toneOnFilled },
    },
  },

  variants: {
    variant: {
      gray: { color: tokens.colors.toneNeutralText },
      info: { color: tokens.colors.toneInfoSolid },
      success: { color: tokens.colors.toneSuccessSolid },
      warning: { color: tokens.colors.toneWarningSolid },
      error: { color: tokens.colors.toneDangerSolid },
    },
  },

  defaultVariants: {
    variant: 'gray',
  },
});

export type ToastVariant = NonNullable<RecipeVariantProps<typeof toastIconRecipe>['variant']>;

export const toastContent = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: tokens.space['1'],
  flex: 1,
  minWidth: 0,
});

export const toastTitle = style({
  margin: 0,
  fontSize: tokens.fontSizes['3'],
  fontWeight: tokens.fontWeights.medium,
  lineHeight: tokens.sizes['4'],
  color: tokens.colors.hiContrast,
  overflowWrap: 'anywhere',
  selectors: {
    [inFilled]: { color: tokens.colors.toneOnFilled },
  },
});

export const toastDescription = style({
  margin: 0,
  fontSize: tokens.fontSizes['2'],
  lineHeight: tokens.sizes['4'],
  color: tokens.colors.textDefault,
  overflowWrap: 'anywhere',
  selectors: {
    [inFilled]: { color: tokens.colors.toneOnFilled },
  },
});

export const toastAction = style({
  marginTop: tokens.space['1'],
  selectors: {
    [inFilled]: {
      backgroundColor: 'transparent',
      color: tokens.colors.toneOnFilled,
      boxShadow: `inset 0 0 0 1px ${tokens.colors.toneOnFilled}`,
    },
    [`${inFilled}:focus-visible`]: {
      ...filledFocus,
      boxShadow: `inset 0 0 0 2px ${tokens.colors.toneOnFilled}`,
    },
    ...filledPressed,
  },
  '@media': onFilledHover,
});

export const toastClose = style({
  flexShrink: 0,
  selectors: {
    [inFilled]: { color: tokens.colors.toneOnFilled },
    [`${inFilled}:focus-visible`]: filledFocus,
    ...filledPressed,
  },
  '@media': onFilledHover,
});
