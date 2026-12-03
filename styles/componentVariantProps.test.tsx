import React from 'react';

import {
  AccordionContent,
  AccordionRoot,
  AccordionTrigger,
} from '@/components/Accordion/Accordion';
import { Alert } from '@/components/Alert/Alert';
import { AriaCaption, AriaTh } from '@/components/AriaTable/AriaTable';
import { Avatar } from '@/components/Avatar/Avatar';
import { Badge } from '@/components/Badge/Badge';
import { Blockquote } from '@/components/Blockquote/Blockquote';
import { Bubble } from '@/components/Bubble/Bubble';
import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { Container } from '@/components/Container/Container';
import { DialogContent } from '@/components/Dialog/Dialog';
import { DropdownMenuContent } from '@/components/DropdownMenu/DropdownMenu';
import { Elevation } from '@/components/Elevation/Elevation';
import { H1 } from '@/components/Heading/Heading';
import { IconButton } from '@/components/IconButton/IconButton';
import { Input } from '@/components/Input/Input';
import { Label } from '@/components/Label/Label';
import { Link } from '@/components/Link/Link';
import { Li } from '@/components/List/List';
import { NavigationDrawer, NavigationItem } from '@/components/Navigation/Navigation';
import { NavigationMenuContent } from '@/components/NavigationMenu/NavigationMenu';
import { NavigationTreeDrawer } from '@/components/NavigationTree/NavigationTree';
import { Paragraph } from '@/components/Paragraph/Paragraph';
import { PopoverContent } from '@/components/Popover/Popover';
import { Radio } from '@/components/Radio/Radio';
import {
  RadioAccordionRoot,
  RadioAccordionTrigger,
} from '@/components/RadioAccordion/RadioAccordion';
import { Select } from '@/components/Select/Select';
import { SidePanel } from '@/components/SidePanel/SidePanel';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Switch } from '@/components/Switch/Switch';
import { Caption, Th } from '@/components/Table/Table';
import { Text } from '@/components/Text/Text';
import { Textarea } from '@/components/Textarea/Textarea';
import { TooltipContent } from '@/components/Tooltip/Tooltip';

// Checked by `yarn typecheck`: each @ts-expect-error fails the build if its line stops erroring.
describe('component variant props', () => {
  it('accept valid variants, including numbers for numeric keys', () => {
    const elements = [
      <Text key="text" size={2} variant="subtle" />,
      <Paragraph key="paragraph" size={2} />,
      <Avatar key="avatar" size={2} />,
      <Container key="container" size={2} />,
      <IconButton key="icon-button" size={2} aria-label="Icon" />,
      <Button key="button" size="small" variant="primary" />,
      <H1 key="h1" transform="uppercase" />,
      <Caption key="caption" size={2} />,
      <Th key="th" size={2} />,
      <AriaCaption key="aria-caption" size={2} />,
      <AriaTh key="aria-th" size={2} />,
      <Card key="card" elevation={2} variant="inner" />,
      <Elevation key="elevation" variant={2} />,
      <Bubble key="bubble" size="small" variant="red" />,
      <Skeleton key="skeleton" variant="circle" />,
      <Input key="input" size="small" variant="ghost" />,
      <Textarea key="textarea" variant="ghost" resize="vertical" />,
      <Li key="li" elevation={2} />,
      <Select key="select" size="small" variant="ghost" state="invalid" />,
      <Switch key="switch" size={2} />,
      <Checkbox key="checkbox" size="large" />,
      <Radio key="radio" value="a" size={2} />,
      <AccordionRoot key="accordion" type="single" elevation={2} />,
      <AccordionTrigger key="accordion-trigger" size="large" />,
      <AccordionContent key="accordion-content" size="medium" />,
      <RadioAccordionRoot key="radio-accordion" elevation={2} />,
      <RadioAccordionTrigger key="radio-accordion-trigger" size="large" />,
      <DropdownMenuContent key="dropdown-menu-content" elevation={2} />,
      <PopoverContent key="popover-content" elevation={2} />,
      <Alert key="alert" variant="info" elevation={2} />,
      <TooltipContent key="tooltip-content" multiline />,
      <DialogContent key="dialog-content" elevation={3} />,
      <SidePanel key="side-panel" side="left" onOpenChange={() => {}} />,
      <NavigationDrawer key="navigation-drawer" elevation={2} fullWidth />,
      <NavigationItem key="navigation-item" active />,
      <NavigationTreeDrawer key="navigation-tree-drawer" elevation={2} fullWidth />,
      <NavigationMenuContent key="navigation-menu-content" elevation={2} />,
      <Link key="link" variant="primary" />,
    ];

    expect(elements).toHaveLength(38);
  });

  it('reject invalid variants', () => {
    const elements = [
      // @ts-expect-error unknown variant
      <Text key="text-variant" variant="nope" />,
      // @ts-expect-error size outside the recipe keys
      <Text key="text-size" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <Label key="label" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <Blockquote key="blockquote" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <Paragraph key="paragraph" size={3} />,
      // @ts-expect-error size outside the recipe keys
      <Avatar key="avatar" size={9} />,
      // @ts-expect-error size outside the recipe keys
      <Container key="container" size={9} />,
      // @ts-expect-error size outside the recipe keys
      <IconButton key="icon-button" size={9} aria-label="Icon" />,
      // @ts-expect-error non-numeric keys do not accept numbers
      <Button key="button-size" size={1} />,
      // @ts-expect-error unknown variant
      <Button key="button-variant" variant="nope" />,
      // @ts-expect-error unknown variant
      <Badge key="badge" variant="nope" />,
      // @ts-expect-error unknown transform
      <H1 key="h1" transform="nope" />,
      // @ts-expect-error size outside the recipe keys
      <Caption key="caption" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <Th key="th" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <AriaCaption key="aria-caption" size={42} />,
      // @ts-expect-error size outside the recipe keys
      <AriaTh key="aria-th" size={42} />,
      // @ts-expect-error elevation outside the recipe keys
      <Card key="card" elevation={9} />,
      // @ts-expect-error elevation outside the recipe keys
      <Elevation key="elevation" variant={9} />,
      // @ts-expect-error unknown variant
      <Bubble key="bubble" variant="nope" />,
      // @ts-expect-error unknown variant
      <Skeleton key="skeleton" variant="nope" />,
      // @ts-expect-error unknown size
      <Input key="input" size="huge" />,
      // @ts-expect-error unknown resize
      <Textarea key="textarea" resize="diagonal" />,
      // @ts-expect-error elevation outside the recipe keys
      <Li key="li" elevation={9} />,
      // @ts-expect-error unknown size
      <Select key="select" size="huge" />,
      // @ts-expect-error size outside the recipe keys
      <Switch key="switch" size={9} />,
      // @ts-expect-error unknown size
      <Checkbox key="checkbox" size="huge" />,
      // @ts-expect-error size outside the recipe keys
      <Radio key="radio" value="a" size={9} />,
      // @ts-expect-error elevation outside the recipe keys
      <AccordionRoot key="accordion" type="single" elevation={9} />,
      // @ts-expect-error unknown size
      <AccordionTrigger key="accordion-trigger" size="huge" />,
      // @ts-expect-error unknown size
      <RadioAccordionTrigger key="radio-accordion-trigger" size="huge" />,
      // @ts-expect-error elevation outside the recipe keys
      <DropdownMenuContent key="dropdown-menu-content" elevation={9} />,
      // @ts-expect-error elevation outside the recipe keys
      <PopoverContent key="popover-content" elevation={9} />,
      // @ts-expect-error unknown variant
      <Alert key="alert" variant="nope" />,
      // @ts-expect-error Card's own variant is not exposed
      <Alert key="alert-card-variant" variant="inner" />,
      // @ts-expect-error unknown multiline value
      <TooltipContent key="tooltip-content" multiline="yes" />,
      // @ts-expect-error elevation outside the recipe keys
      <DialogContent key="dialog-content" elevation={9} />,
      // @ts-expect-error unknown side
      <SidePanel key="side-panel" side="center" onOpenChange={() => {}} />,
      // @ts-expect-error elevation outside the recipe keys
      <NavigationDrawer key="navigation-drawer" elevation={9} />,
      // @ts-expect-error active is a boolean
      <NavigationItem key="navigation-item" active="yes" />,
      // @ts-expect-error elevation outside the recipe keys
      <NavigationTreeDrawer key="navigation-tree-drawer" elevation={9} />,
      // @ts-expect-error elevation outside the recipe keys
      <NavigationMenuContent key="navigation-menu-content" elevation={9} />,
      // @ts-expect-error unknown variant
      <Link key="link" variant="red" />,
    ];

    expect(elements).toHaveLength(42);
  });
});
