import { createVar, style } from '@vanilla-extract/css';

import { tokens } from '@/styles/tokens.css';

import { navigationItemFullWidth } from '@/components/Navigation/Navigation.css';

export const navigationTreeNested = style({
  paddingLeft: tokens.space['4'],
});

export const navigationTreeLabel = style({
  width: '100%',
  color: 'inherit',
});

export const navigationTreeLabelIndented = style({
  marginLeft: tokens.space['4'],
});

export const navigationTreeDepth = createVar();

// The item spans the whole row and indents its own content by depth.
export const navigationTreeItemFullWidth = style([
  navigationItemFullWidth,
  {
    selectors: {
      // Beats the navigationItem base in any order, but not `css` props.
      '&:not(_)': {
        paddingLeft: `calc(${tokens.space['3']} + ${navigationTreeDepth} * ${tokens.space['4']})`,
      },
    },
  },
]);
