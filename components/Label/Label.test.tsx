import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Label } from './Label';

describe('Label', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as label element', () => {
    const { container } = renderWithTheme(<Label>Label text</Label>);
    const label = container.querySelector('label');

    expect(label).toBeInTheDocument();
    expect(label).toHaveTextContent('Label text');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Label className="custom-label">Label</Label>);
    const label = container.querySelector('label');

    expect(label?.className).toContain('custom-label');
  });

  it('should apply size prop', () => {
    const sizes = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Label size={size}>Label</Label>);
      expect(container.querySelector('label')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply weight prop', () => {
    const weights = ['light', 'regular', 'medium', 'bold'] as const;

    weights.forEach((weight) => {
      const { container, unmount } = renderWithTheme(<Label weight={weight}>Label</Label>);
      expect(container.querySelector('label')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['subtle', 'contrast'] as const;

    variants.forEach((variant) => {
      const { container, unmount } = renderWithTheme(<Label variant={variant}>Label</Label>);
      expect(container.querySelector('label')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply gradient prop', () => {
    const { container } = renderWithTheme(<Label gradient>Label</Label>);
    expect(container.querySelector('label')).toBeInTheDocument();
  });

  it('should apply transform prop', () => {
    const transforms = ['uppercase', 'capitalize', 'capitalizeWords'] as const;

    transforms.forEach((transform) => {
      const { container, unmount } = renderWithTheme(<Label transform={transform}>Label</Label>);
      expect(container.querySelector('label')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply noWrap prop', () => {
    const { container } = renderWithTheme(<Label noWrap>Label</Label>);
    expect(container.querySelector('label')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Label style={{ color: 'red', padding: '10px' }}>Label</Label>,
    );
    const label = container.querySelector('label') as HTMLElement;

    expect(styleOf(label).color).toBe('red');
    expect(styleOf(label).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Label css={{ padding: '$4', margin: '$2' }}>Label</Label>,
    );
    const label = container.querySelector('label') as HTMLElement;

    expect(styleOf(label).padding).toBe('var(--space-4)');
    expect(styleOf(label).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Label css={{ padding: '$4', margin: '$2' }} style={{ color: 'blue', padding: '30px' }}>
        Label
      </Label>,
    );
    const label = container.querySelector('label') as HTMLElement;

    expect(styleOf(label).color).toBe('blue');
    expect(styleOf(label).padding).toBe('30px');
    expect(styleOf(label).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLLabelElement>();
    renderWithTheme(<Label ref={ref}>Label</Label>);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('LABEL');
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Label htmlFor="input-id" data-testid="test-label">
        Label
      </Label>,
    );
    const label = container.querySelector('label') as HTMLElement;

    expect(label.getAttribute('for')).toBe('input-id');
    expect(label.getAttribute('data-testid')).toBe('test-label');
  });

  it('should work with form inputs', () => {
    const { container } = renderWithTheme(
      <>
        <Label htmlFor="test-input">Input Label</Label>
        <input id="test-input" type="text" />
      </>,
    );
    const label = container.querySelector('label');
    const input = container.querySelector('input');

    expect(label?.getAttribute('for')).toBe('test-input');
    expect(input?.id).toBe('test-input');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <>
        <Label htmlFor="accessible-input">Accessible Label</Label>
        <input id="accessible-input" type="text" />
      </>,
    );
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Label>Light Label</Label>
      </FaencyProvider>,
    );

    expect(container.querySelector('label')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Label>Dark Label</Label>
      </FaencyProvider>,
    );

    expect(container.querySelector('label')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <Label>Label</Label>
        </FaencyProvider>,
      );

      expect(container.querySelector('label')).toBeInTheDocument();
      unmount();
    });
  });

  it('should render as custom element when as prop is provided', () => {
    const { container } = renderWithTheme(<Label as="span">Label</Label>);
    const label = container.firstChild;

    expect(label?.nodeName).toBe('SPAN');
    expect(label).toHaveTextContent('Label');
  });

  it('should render as div element with as prop', () => {
    const { container } = renderWithTheme(<Label as="div">Label</Label>);
    const label = container.firstChild;

    expect(label?.nodeName).toBe('DIV');
  });

  it('should render as p element with as prop', () => {
    const { container } = renderWithTheme(<Label as="p">Label</Label>);
    const label = container.firstChild;

    expect(label?.nodeName).toBe('P');
  });

  it('should apply className and styles when using as prop', () => {
    const { container } = renderWithTheme(
      <Label as="span" className="custom" style={{ color: 'red' }}>
        Label
      </Label>,
    );
    const label = container.firstChild as HTMLElement;

    expect(label.nodeName).toBe('SPAN');
    expect(label.className).toContain('custom');
    expect(styleOf(label).color).toBe('red');
  });

  it('should forward ref correctly when using as prop', () => {
    const ref = React.createRef<HTMLElement>();
    renderWithTheme(
      <Label as="span" ref={ref}>
        Label
      </Label>,
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.nodeName).toBe('SPAN');
  });

  it('should apply all variant props when using as prop', () => {
    const { container } = renderWithTheme(
      <Label as="div" size="5" weight="bold" variant="contrast">
        Label
      </Label>,
    );
    const label = container.firstChild;

    expect(label?.nodeName).toBe('DIV');
    expect(label).toHaveTextContent('Label');
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<Label size={2}>Label</Label>);
    const { container: string } = renderWithTheme(<Label size="2">Label</Label>);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
