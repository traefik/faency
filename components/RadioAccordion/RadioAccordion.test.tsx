import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import {
  RadioAccordionContent,
  RadioAccordionItem,
  RadioAccordionRoot,
  RadioAccordionTrigger,
  RadioAccordionTriggerProps,
} from './RadioAccordion';

describe('RadioAccordion', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  const renderAccordion = (
    triggerProps: Partial<RadioAccordionTriggerProps> = {},
    rootProps: Partial<React.ComponentProps<typeof RadioAccordionRoot>> = {},
  ) =>
    renderWithTheme(
      <RadioAccordionRoot data-testid="root" {...rootProps}>
        <RadioAccordionItem value="one" data-testid="item">
          <RadioAccordionTrigger {...triggerProps}>One</RadioAccordionTrigger>
          <RadioAccordionContent data-testid="content">Content one</RadioAccordionContent>
        </RadioAccordionItem>
        <RadioAccordionItem value="two">
          <RadioAccordionTrigger>Two</RadioAccordionTrigger>
          <RadioAccordionContent>Content two</RadioAccordionContent>
        </RadioAccordionItem>
      </RadioAccordionRoot>,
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

  it('should not pass headingLevel to the button', () => {
    renderAccordion({ headingLevel: 2 });

    expect(screen.getByRole('button', { name: 'One' })).not.toHaveAttribute('headingLevel');
  });

  it('should open one item at a time and not collapse the open one', () => {
    const onValueChange = jest.fn();
    renderAccordion({}, { onValueChange });
    const one = screen.getByRole('button', { name: 'One' });
    const two = screen.getByRole('button', { name: 'Two' });

    fireEvent.click(one);
    expect(one).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Content one')).toBeInTheDocument();

    fireEvent.click(one);
    expect(one).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(two);
    expect(two).toHaveAttribute('aria-expanded', 'true');
    expect(one).toHaveAttribute('aria-expanded', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith('two');
  });

  it('should render a hidden radio before the label of each trigger', () => {
    renderAccordion();

    ['One', 'Two'].forEach((name) => {
      const radio = screen.getByRole('button', { name }).firstElementChild;

      expect(radio?.tagName).toBe('DIV');
      expect(radio).toHaveAttribute('aria-hidden', 'true');
      expect(radio?.firstElementChild).toBeInTheDocument();
    });
  });

  it('should mark only the open trigger as open, which fills its radio', () => {
    renderAccordion({}, { defaultValue: 'two' });

    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('data-state', 'open');
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('data-state', 'closed');

    fireEvent.click(screen.getByRole('button', { name: 'One' }));

    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('data-state', 'open');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('data-state', 'closed');
  });

  it('should not open a disabled trigger', () => {
    renderAccordion({ disabled: true });
    const one = screen.getByRole('button', { name: 'One' });

    fireEvent.click(one);

    expect(one).toBeDisabled();
    expect(one).toHaveAttribute('data-state', 'closed');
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
      <RadioAccordionRoot ref={rootRef} defaultValue="one">
        <RadioAccordionItem value="one" ref={itemRef}>
          <RadioAccordionTrigger ref={triggerRef}>One</RadioAccordionTrigger>
          <RadioAccordionContent ref={contentRef}>Content</RadioAccordionContent>
        </RadioAccordionItem>
      </RadioAccordionRoot>,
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
          <RadioAccordionRoot defaultValue="one">
            <RadioAccordionItem value="one">
              <RadioAccordionTrigger>One</RadioAccordionTrigger>
              <RadioAccordionContent>Content</RadioAccordionContent>
            </RadioAccordionItem>
          </RadioAccordionRoot>
        </FaencyProvider>,
      );

      expect(screen.getByRole('button', { name: 'One' })).toBeInTheDocument();
      unmount();
    });
  });
});
