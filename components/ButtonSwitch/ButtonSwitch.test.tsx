import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { ButtonSwitchContainer, ButtonSwitchItem } from './ButtonSwitch';

describe('ButtonSwitch', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  describe('ButtonSwitchContainer', () => {
    it('should render as toggle group', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should render with custom className', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single" className="custom-container">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(containerElement.className).toContain('custom-container');
    });

    it('should apply custom styles via style prop', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single" style={{ backgroundColor: 'red', padding: '10px' }}>
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(styleOf(containerElement).backgroundColor).toBe('red');
      expect(styleOf(containerElement).padding).toBe('10px');
    });

    it('should apply CSS prop styles', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single" css={{ padding: '$4', margin: '$2' }}>
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(styleOf(containerElement).padding).toBe('var(--space-4)');
      expect(styleOf(containerElement).margin).toBe('var(--space-2)');
    });

    it('should merge style and css props correctly', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer
          type="single"
          css={{ padding: '$4', margin: '$2' }}
          style={{ backgroundColor: 'blue', padding: '30px' }}
        >
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(styleOf(containerElement).backgroundColor).toBe('blue');
      expect(styleOf(containerElement).padding).toBe('30px');
      expect(styleOf(containerElement).margin).toBe('var(--space-2)');
    });

    it('should handle single type', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(getByRole('radio', { name: 'Option 1' })).toBeInTheDocument();
      expect(getByRole('radio', { name: 'Option 2' })).toBeInTheDocument();
    });

    it('should handle multiple type', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="multiple">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(getByRole('button', { name: 'Option 1' })).toBeInTheDocument();
      expect(getByRole('button', { name: 'Option 2' })).toBeInTheDocument();
    });

    it('should handle defaultValue', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single" defaultValue="option1">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const option1 = getByRole('radio', { name: 'Option 1' });

      expect(option1).toHaveAttribute('data-state', 'on');
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderWithTheme(
        <ButtonSwitchContainer ref={ref} type="single">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(ref.current).not.toBeNull();
    });

    it('should pass through HTML attributes', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer
          type="single"
          data-testid="test-container"
          aria-label="Test Container"
        >
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(containerElement.getAttribute('data-testid')).toBe('test-container');
      expect(containerElement.getAttribute('aria-label')).toBe('Test Container');
    });

    it('should work with light theme', () => {
      const { container } = render(
        <FaencyProvider defaultTheme="light">
          <ButtonSwitchContainer type="single">
            <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          </ButtonSwitchContainer>
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should work with dark theme', () => {
      const { container } = render(
        <FaencyProvider defaultTheme="dark">
          <ButtonSwitchContainer type="single">
            <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          </ButtonSwitchContainer>
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('ButtonSwitchItem', () => {
    it('should render as toggle item', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(item).toBeInTheDocument();
      expect(item).toHaveTextContent('Option 1');
    });

    it('should render with custom className', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1" className="custom-item">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(item.className).toContain('custom-item');
    });

    it('should apply custom styles via style prop', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1" style={{ backgroundColor: 'red', padding: '10px' }}>
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(styleOf(item).backgroundColor).toBe('red');
      expect(styleOf(item).padding).toBe('10px');
    });

    it('should apply CSS prop styles', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1" css={{ padding: '$4', margin: '$2' }}>
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(styleOf(item).padding).toBe('var(--space-4)');
      expect(styleOf(item).margin).toBe('var(--space-2)');
    });

    it('should merge style and css props correctly', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem
            value="option1"
            css={{ padding: '$4', margin: '$2' }}
            style={{ backgroundColor: 'blue', padding: '30px' }}
          >
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(styleOf(item).backgroundColor).toBe('blue');
      expect(styleOf(item).padding).toBe('30px');
      expect(styleOf(item).margin).toBe('var(--space-2)');
    });

    it('should handle disabled state', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1" disabled>
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio') as HTMLButtonElement;

      expect(item.disabled).toBe(true);
    });

    it('should handle toggle state', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single" defaultValue="option1">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const option1 = getByRole('radio', { name: 'Option 1' });
      const option2 = getByRole('radio', { name: 'Option 2' });

      expect(option1).toHaveAttribute('data-state', 'on');
      expect(option2).toHaveAttribute('data-state', 'off');
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLButtonElement>();
      renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem ref={ref} value="option1">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current?.nodeName).toBe('BUTTON');
    });

    it('should pass through HTML attributes', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1" data-testid="test-item" aria-label="Test Item">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = getByRole('radio');

      expect(item.getAttribute('data-testid')).toBe('test-item');
      expect(item.getAttribute('aria-label')).toBe('Test Item');
    });
  });

  describe('Integration', () => {
    it('should render multiple items in container', () => {
      const { getByRole } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
          <ButtonSwitchItem value="option3">Option 3</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );

      expect(getByRole('radio', { name: 'Option 1' })).toBeInTheDocument();
      expect(getByRole('radio', { name: 'Option 2' })).toBeInTheDocument();
      expect(getByRole('radio', { name: 'Option 3' })).toBeInTheDocument();
    });

    it('should have no accessibility violations', async () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single" aria-label="Options">
          <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
          <ButtonSwitchItem value="option2">Option 2</ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const results = await axe(container);

      expect(results).toHaveNoViolations();
    });

    it('should work with different primary colors', () => {
      const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

      colors.forEach((color) => {
        const { getByRole, unmount } = render(
          <FaencyProvider primaryColor={color}>
            <ButtonSwitchContainer type="single">
              <ButtonSwitchItem value="option1">Option 1</ButtonSwitchItem>
            </ButtonSwitchContainer>
          </FaencyProvider>,
        );

        expect(getByRole('radio')).toBeInTheDocument();
        unmount();
      });
    });

    it('should render container as custom element when as prop is provided', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer as="section" type="single">
          <ButtonSwitchItem as="button" value="option1">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild;

      expect(containerElement?.nodeName).toBe('SECTION');
      expect(containerElement).toHaveAttribute('role', 'group');
    });

    it('should render container as nav element with as prop', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer as="nav" type="single">
          <ButtonSwitchItem as="button" value="option1">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild;

      expect(containerElement?.nodeName).toBe('NAV');
    });

    it('should apply className and styles to container when using as prop', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer
          as="section"
          type="single"
          className="custom"
          style={{ color: 'red' }}
        >
          <ButtonSwitchItem as="button" value="option1">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const containerElement = container.firstChild as HTMLElement;

      expect(containerElement.nodeName).toBe('SECTION');
      expect(containerElement.className).toContain('custom');
      expect(styleOf(containerElement).color).toBe('red');
    });

    it('should render item as custom element when as prop is provided', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem as="a" value="option1" href="/test">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = container.querySelector('[value="option1"]');

      expect(item?.nodeName).toBe('A');
      expect(item).toHaveAttribute('role', 'radio');
      expect(item).toHaveAttribute('href', '/test');
    });

    it('should render item as div element with as prop', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem as="div" value="option1">
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = container.querySelector('[value="option1"]');

      expect(item?.nodeName).toBe('DIV');
      expect(item).toHaveAttribute('role', 'radio');
    });

    it('should apply className and styles to item when using as prop', () => {
      const { container } = renderWithTheme(
        <ButtonSwitchContainer type="single">
          <ButtonSwitchItem as="span" value="option1" className="custom" style={{ color: 'blue' }}>
            Option 1
          </ButtonSwitchItem>
        </ButtonSwitchContainer>,
      );
      const item = container.querySelector('[value="option1"]') as HTMLElement;

      expect(item.nodeName).toBe('SPAN');
      expect(item.className).toContain('custom');
      expect(styleOf(item).color).toBe('blue');
    });
  });
});
