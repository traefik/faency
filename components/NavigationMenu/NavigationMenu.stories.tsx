import { GearIcon, PersonIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Container } from '../Container';
import { Link } from '../Link';
import { NavigationLink } from '../Navigation';
import { Text } from '../Text';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './NavigationMenu';

const Component: Meta<typeof NavigationMenu> = {
  title: 'Components/NavigationMenu',
  component: NavigationMenu,
};

const Template: StoryFn<typeof NavigationMenu> = (args) => (
  <Container>
    <NavigationMenu {...args}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>
            <Text css={{ cursor: 'pointer' }}>Links</Text>
          </NavigationMenuTrigger>
          <NavigationMenuContent css={{ display: 'flex', flexDirection: 'column', gap: '$1' }}>
            <NavigationMenuLink as={Link} href="#">
              A link
            </NavigationMenuLink>
            <NavigationMenuLink as={Link} href="#">
              Another link
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger>
            <Text css={{ cursor: 'pointer' }}>Navigation items</Text>
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink as={NavigationLink} href="#" startAdornment={<PersonIcon />}>
              Profile
            </NavigationMenuLink>
            <NavigationMenuLink as={NavigationLink} href="#" startAdornment={<GearIcon />}>
              Settings
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </Container>
);

export const Basic: StoryFn<typeof NavigationMenu> = Template.bind({});

export default Component;
