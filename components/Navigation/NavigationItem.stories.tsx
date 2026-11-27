import {
  DashboardIcon,
  GearIcon,
  PersonIcon,
  QuestionMarkCircledIcon,
} from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Badge } from '../Badge';
import { NavigationDrawer, NavigationItem, NavigationLink } from './Navigation';

const Component: Meta<typeof NavigationItem> = {
  title: 'Components/NavigationItem',
  component: NavigationItem,
  argTypes: {
    as: {
      options: ['a', 'button'],
    },
    href: {
      control: 'text',
    },
    startAdornment: {
      options: ['Dashboard', 'Gear', 'Person', 'Question'],
      mapping: {
        Dashboard: <DashboardIcon />,
        Gear: <GearIcon />,
        Person: <PersonIcon />,
        Question: <QuestionMarkCircledIcon />,
      },
    },
    endAdornment: {
      control: 'number',
    },
    active: {
      control: 'boolean',
    },
  },
};

const badgeCss = {
  height: '$3',
  borderRadius: '$pill',
  fontSize: '$0',
  fontWeight: '$medium',
  color: '$hiContrast',
};

const Template: StoryFn<typeof NavigationItem> = (args) => (
  <NavigationDrawer css={{ height: '200px' }}>
    <NavigationItem
      {...args}
      endAdornment={!!args.endAdornment && <Badge css={badgeCss}>{args.endAdornment}</Badge>}
    >
      Navigation Item
    </NavigationItem>
  </NavigationDrawer>
);

export const Basic: StoryFn<typeof NavigationItem> = Template.bind({});

Basic.args = {
  as: 'a',
  href: '#',
  startAdornment: 'Gear',
  endAdornment: 1,
  active: false,
};

export const ButtonProps: StoryFn<typeof NavigationItem> = (args) => {
  const noop = () => undefined;
  return (
    <NavigationDrawer css={{ height: '200px' }}>
      <NavigationItem {...args} onClick={noop} onMouseEnter={noop} onMouseLeave={noop}>
        Navigation Item
      </NavigationItem>
    </NavigationDrawer>
  );
};

export const LinkProps: StoryFn<typeof NavigationItem> = () => (
  <NavigationDrawer css={{ height: '200px' }}>
    <NavigationItem as="a" href="https://traefik.io">
      Navigation Item
    </NavigationItem>
  </NavigationDrawer>
);

export const States: StoryFn = () => (
  <NavigationDrawer css={{ width: 260 }}>
    <NavigationItem>No adornment</NavigationItem>
    <NavigationItem startAdornment={<DashboardIcon />}>Start adornment</NavigationItem>
    <NavigationItem startAdornment={<GearIcon />} endAdornment={<Badge css={badgeCss}>12</Badge>}>
      Both adornments
    </NavigationItem>
    <NavigationItem startAdornment={<PersonIcon />} active>
      Active
    </NavigationItem>
    <NavigationLink href="#link" startAdornment={<QuestionMarkCircledIcon />}>
      Link
    </NavigationLink>
    <NavigationLink href="#active-link" startAdornment={<QuestionMarkCircledIcon />} active>
      Active link
    </NavigationLink>
  </NavigationDrawer>
);

export default Component;
