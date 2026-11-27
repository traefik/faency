import {
  ArchiveIcon,
  EnvelopeClosedIcon,
  EnvelopeOpenIcon,
  EyeClosedIcon,
  EyeOpenIcon,
} from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useState } from 'react';

import {
  NavigationTreeContainer,
  NavigationTreeDrawer,
  NavigationTreeItem,
} from './NavigationTree';

const Component: Meta<typeof NavigationTreeContainer> = {
  title: 'Components/NavigationTree',
  component: NavigationTreeContainer,
  argTypes: {
    defaultCollapseIcon: {
      options: ['Default', 'Eye', 'Envelope'],
      mapping: {
        Default: undefined,
        Eye: <EyeClosedIcon />,
        Envelope: <EnvelopeOpenIcon />,
      },
    },
    defaultExpandIcon: {
      options: ['Default', 'Eye', 'Envelope'],
      mapping: {
        Default: undefined,
        Eye: <EyeOpenIcon />,
        Envelope: <EnvelopeClosedIcon />,
      },
    },
  },
};

const useRoute = (initialRoute = '/') => {
  const [currentRoute, setCurrentRoute] = useState(initialRoute);

  return (route: string) => ({
    active: route === currentRoute,
    onClick: () => setCurrentRoute(route),
  });
};

const Template: StoryFn<typeof NavigationTreeContainer> = (args) => {
  const navigationHandlerProps = useRoute();

  return (
    <NavigationTreeDrawer>
      <NavigationTreeContainer {...args}>
        <NavigationTreeItem {...navigationHandlerProps('one')} label="One" subtitle="/one">
          <NavigationTreeItem
            {...navigationHandlerProps('one-one')}
            as="a"
            label="One.One"
            subtitle="/one-one"
          />
          <NavigationTreeItem {...navigationHandlerProps('one-two')} label="One.Two">
            <NavigationTreeItem
              {...navigationHandlerProps('one-two-one')}
              startAdornment={<ArchiveIcon />}
              label="One.Two.One"
            />
          </NavigationTreeItem>
        </NavigationTreeItem>
        <NavigationTreeItem
          {...navigationHandlerProps('two')}
          label="Two"
          subtitle="/two"
          defaultExpanded
        >
          <NavigationTreeItem
            {...navigationHandlerProps('two-one')}
            as="a"
            label="Two.One"
            subtitle="/two-one"
          />
          <NavigationTreeItem
            {...navigationHandlerProps('two-two')}
            label="Two.Two"
            subtitle="/two-two"
          >
            <NavigationTreeItem
              {...navigationHandlerProps('two-two-one')}
              startAdornment={<ArchiveIcon />}
              label="Two.Two.One"
            />
          </NavigationTreeItem>
        </NavigationTreeItem>
        <NavigationTreeItem {...navigationHandlerProps('three')} label="Three" />
      </NavigationTreeContainer>
    </NavigationTreeDrawer>
  );
};

export const Basic: StoryFn<typeof NavigationTreeContainer> = Template.bind({});

Basic.args = {};

const FullWidthTemplate: StoryFn<typeof NavigationTreeContainer> = (args) => {
  const navigationHandlerProps = useRoute();

  return (
    <NavigationTreeDrawer fullWidth>
      <NavigationTreeContainer {...args}>
        <NavigationTreeItem label="One" subtitle="/one">
          <NavigationTreeItem
            {...navigationHandlerProps('one-one')}
            as="a"
            label="One.One"
            subtitle="/one-one"
          />
          <NavigationTreeItem label="One.Two">
            <NavigationTreeItem
              {...navigationHandlerProps('one-two-one')}
              startAdornment={<ArchiveIcon />}
              label="One.Two.One"
            />
          </NavigationTreeItem>
        </NavigationTreeItem>
        <NavigationTreeItem label="Two" subtitle="/two" defaultExpanded>
          <NavigationTreeItem
            {...navigationHandlerProps('two-one')}
            as="a"
            label="Two.One"
            subtitle="/two-one"
          />
          <NavigationTreeItem label="Two.Two" subtitle="/two-two">
            <NavigationTreeItem label="Two.Two.One">
              <NavigationTreeItem
                {...navigationHandlerProps('two-two-one-one')}
                startAdornment={<ArchiveIcon />}
                label="Two.Two.One.One"
              />
            </NavigationTreeItem>
          </NavigationTreeItem>
        </NavigationTreeItem>
        <NavigationTreeItem {...navigationHandlerProps('three')} label="Three" />
      </NavigationTreeContainer>
    </NavigationTreeDrawer>
  );
};

export const FullWidth: StoryFn<typeof NavigationTreeContainer> = FullWidthTemplate.bind({});

FullWidth.args = {};

export default Component;
