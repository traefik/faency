import React from 'react';

import { Badge } from '@/components/Badge/Badge';
import { Box } from '@/components/Box/Box';
import { Bubble } from '@/components/Bubble/Bubble';
import { Button } from '@/components/Button/Button';
import { H1 } from '@/components/Heading/Heading';
import { NavigationItem } from '@/components/Navigation/Navigation';
import { NavigationTreeItem } from '@/components/NavigationTree/NavigationTree';
import { PopoverAnchor, PopoverTrigger } from '@/components/Popover/Popover';
import { Text } from '@/components/Text/Text';

// Checked by `yarn typecheck`: each @ts-expect-error fails the build if its line stops erroring.
describe('polymorphic component props', () => {
  it('accept the native props of the rendered element', () => {
    const elements = [
      <Button key="button" type="submit" onClick={() => {}} />,
      <Bubble key="bubble-as-a" as="a" href="/docs" />,
      <Text key="text-as-label" as="label" htmlFor="id" />,
      <Box key="box-ref" as="input" ref={(el: HTMLInputElement | null) => el} />,
      <H1 key="h1-as-span" as="span" />,
      <PopoverTrigger key="trigger-as-a" as="a" href="/docs" />,
      <PopoverAnchor key="anchor-virtual-ref" virtualRef={{ current: null }} />,
      <NavigationItem key="nav-item-as-a" as="a" href="/docs" />,
      <NavigationTreeItem key="tree-item-as-a" as="a" href="/docs" label="Docs" />,
    ];

    expect(elements).toHaveLength(9);
  });

  it('reject props the rendered element does not have', () => {
    const elements = [
      // @ts-expect-error unknown prop
      <Bubble key="bubble-unknown" notAProp />,
      // @ts-expect-error href on a div
      <Bubble key="bubble-href" href="/docs" />,
      // @ts-expect-error htmlFor on a span
      <Text key="text-html-for" htmlFor="id" />,
      // @ts-expect-error handler of the wrong type
      <Button key="button-click" onClick={42} />,
      // @ts-expect-error unknown prop
      <Badge key="badge-unknown" notAProp />,
      // @ts-expect-error ref of the wrong element
      <Box key="box-ref" as="input" ref={(el: HTMLTableElement | null) => el} />,
      // @ts-expect-error unknown prop on a Radix part
      <PopoverTrigger key="trigger-unknown" notAProp />,
      // @ts-expect-error href on a button
      <NavigationItem key="nav-item-href" href="/docs" />,
      // @ts-expect-error unknown prop on a wrapping component
      <NavigationTreeItem key="tree-item-unknown" label="Docs" notAProp />,
    ];

    expect(elements).toHaveLength(9);
  });
});
