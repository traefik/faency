export const breakpointWidths = {
  tablet: 768,
  laptopS: 1024,
  laptop: 1280,
  desktop: 1440,
} as const;

export const breakpoints = {
  mobile: `(max-width: ${breakpointWidths.tablet - 0.02}px)`,
  tablet: `(min-width: ${breakpointWidths.tablet}px)`,
  laptopS: `(min-width: ${breakpointWidths.laptopS}px)`,
  laptop: `(min-width: ${breakpointWidths.laptop}px)`,
  desktop: `(min-width: ${breakpointWidths.desktop}px)`,
  motion: '(prefers-reduced-motion)',
  hover: '(any-hover: hover)',
  dark: '(prefers-color-scheme: dark)',
  light: '(prefers-color-scheme: light)',
} as const;
