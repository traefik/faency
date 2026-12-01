import { BookmarkIcon } from '@radix-ui/react-icons';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import {
  AccordionContent,
  AccordionItem,
  AccordionRoot,
  AccordionRootProps,
  AccordionTrigger,
  AccordionTriggerProps,
} from './Accordion';

describe('Accordion', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  const renderAccordion = (
    triggerProps: Partial<AccordionTriggerProps> = {},
    rootProps: Partial<Omit<Extract<AccordionRootProps, { type: 'single' }>, 'type'>> = {},
  ) =>
    renderWithTheme(
      <AccordionRoot type="single" data-testid="root" {...rootProps}>
        <AccordionItem value="one" data-testid="item">
          <AccordionTrigger {...triggerProps}>One</AccordionTrigger>
          <AccordionContent data-testid="content">Content one</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Two</AccordionTrigger>
          <AccordionContent>Content two</AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );

  it('should render the trigger in an h3 by default', () => {
    renderAccordion();

    expect(screen.getByRole('heading', { level: 3, name: 'One' })).toContainElement(
      screen.getByRole('button', { name: 'One' }),
    );
  });

  it('should render the trigger in a heading of the given level', () => {
    renderAccordion({ headingLevel: 2 });

    expect(screen.getByRole('heading', { level: 2, name: 'One' })).toBeInTheDocument();
  });

  it('should render the trigger without a heading', () => {
    renderAccordion({ headingLevel: 'none' });

    expect(screen.queryByRole('heading', { name: 'One' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();
  });

  it('should render a hidden chevron by default', () => {
    renderAccordion();
    const icon = screen.getByRole('button', { name: 'One' }).querySelector('svg');

    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('should render a custom icon', () => {
    renderAccordion({ customIcon: <BookmarkIcon data-testid="custom-icon" /> });

    expect(screen.getByTestId('custom-icon').parentElement).toHaveAttribute('aria-hidden');
    expect(screen.getByRole('button', { name: 'One' }).querySelectorAll('svg')).toHaveLength(1);
  });

  it('should render no icon', () => {
    renderAccordion({ noIcon: true });

    expect(screen.getByRole('button', { name: 'One' }).querySelector('svg')).toBeNull();
  });

  it('should expand and collapse a collapsible single accordion', () => {
    renderAccordion({}, { collapsible: true });
    const one = screen.getByRole('button', { name: 'One' });

    fireEvent.click(one);
    expect(one).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Content one')).toBeInTheDocument();

    fireEvent.click(one);
    expect(one).toHaveAttribute('aria-expanded', 'false');
  });

  it('should open several items in a multiple accordion', () => {
    renderWithTheme(
      <AccordionRoot type="multiple">
        <AccordionItem value="one">
          <AccordionTrigger>One</AccordionTrigger>
          <AccordionContent>Content one</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Two</AccordionTrigger>
          <AccordionContent>Content two</AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'One' }));
    fireEvent.click(screen.getByRole('button', { name: 'Two' }));

    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('should not open a disabled item', () => {
    renderAccordion({ disabled: true });
    const one = screen.getByRole('button', { name: 'One' });

    fireEvent.click(one);

    expect(one).toBeDisabled();
    expect(one).toHaveAttribute('aria-expanded', 'false');
  });

  it('should render with custom className', () => {
    renderAccordion({ className: 'trigger-class' }, { className: 'root-class' });

    expect(screen.getByTestId('root')).toHaveClass('root-class');
    expect(screen.getByRole('button', { name: 'One' })).toHaveClass('trigger-class');
  });

  it('should apply size and elevation variants', () => {
    (['small', 'medium', 'large'] as const).forEach((size, index) => {
      const { unmount } = renderAccordion({ size }, { elevation: index as 0 | 1 | 2 });

      expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply CSS prop and style prop', () => {
    renderAccordion({ css: { px: '$3' }, style: { color: 'red' } }, { css: { m: '$2' } });
    const trigger = screen.getByRole('button', { name: 'One' });

    expect(styleOf(trigger).paddingLeft).toBe('var(--space-3)');
    expect(styleOf(trigger).color).toBe('red');
    expect(styleOf(screen.getByTestId('root')).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderAccordion({ css: { px: '$3', py: '$1' }, style: { paddingLeft: '30px' } });
    const trigger = screen.getByRole('button', { name: 'One' });

    expect(styleOf(trigger).paddingLeft).toBe('30px');
    expect(styleOf(trigger).paddingTop).toBe('var(--space-1)');
  });

  it('should forward refs', () => {
    const rootRef = React.createRef<HTMLDivElement>();
    const itemRef = React.createRef<HTMLDivElement>();
    const triggerRef = React.createRef<HTMLButtonElement>();
    const contentRef = React.createRef<HTMLDivElement>();
    renderWithTheme(
      <AccordionRoot type="single" defaultValue="one" ref={rootRef}>
        <AccordionItem value="one" ref={itemRef}>
          <AccordionTrigger ref={triggerRef}>One</AccordionTrigger>
          <AccordionContent ref={contentRef}>Content</AccordionContent>
        </AccordionItem>
      </AccordionRoot>,
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(itemRef.current).toBeInstanceOf(HTMLDivElement);
    expect(triggerRef.current).toBe(screen.getByRole('button', { name: 'One' }));
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    renderAccordion({ 'aria-describedby': 'hint' }, { defaultValue: 'one' });

    expect(screen.getByTestId('item')).toBeInTheDocument();
    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-describedby', 'hint');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderAccordion({ headingLevel: 2 }, { defaultValue: 'one' });

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should work with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider forcedTheme={theme}>
          <AccordionRoot type="single" defaultValue="one">
            <AccordionItem value="one">
              <AccordionTrigger>One</AccordionTrigger>
              <AccordionContent>Content</AccordionContent>
            </AccordionItem>
          </AccordionRoot>
        </FaencyProvider>,
      );

      expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();
      unmount();
    });
  });
});
