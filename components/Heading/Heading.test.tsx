import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { H1, H2, H3, H4, H5, H6 } from './Heading';

describe('Heading', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  describe('H1', () => {
    it('should render as h1 element by default', () => {
      const { container } = renderWithTheme(<H1>Heading 1</H1>);
      const h1 = container.querySelector('h1');

      expect(h1).toBeInTheDocument();
      expect(h1).toHaveTextContent('Heading 1');
    });

    it('should render with custom className', () => {
      const { container } = renderWithTheme(<H1 className="custom-h1">Heading 1</H1>);
      const h1 = container.querySelector('h1');

      expect(h1?.className).toContain('custom-h1');
    });

    it('should apply transform prop', () => {
      const transforms = ['uppercase', 'capitalize', 'capitalizeWords'] as const;

      transforms.forEach((transform) => {
        const { container, unmount } = renderWithTheme(<H1 transform={transform}>Heading</H1>);
        expect(container.querySelector('h1')).toBeInTheDocument();
        unmount();
      });
    });

    it('should apply custom styles via style prop', () => {
      const { container } = renderWithTheme(
        <H1 style={{ color: 'red', fontSize: '48px' }}>Heading</H1>,
      );
      const h1 = container.querySelector('h1') as HTMLElement;

      expect(styleOf(h1).color).toBe('red');
      expect(styleOf(h1).fontSize).toBe('48px');
    });

    it('should apply CSS prop styles', () => {
      const { container } = renderWithTheme(<H1 css={{ padding: '$4', margin: '$2' }}>Heading</H1>);
      const h1 = container.querySelector('h1') as HTMLElement;

      expect(styleOf(h1).padding).toBe('var(--space-4)');
      expect(styleOf(h1).margin).toBe('var(--space-2)');
    });

    it('should render polymorphically as different element', () => {
      const { container } = renderWithTheme(<H1 as="div">Heading</H1>);
      const div = container.querySelector('div');

      expect(div).toBeInTheDocument();
      expect(div).toHaveTextContent('Heading');
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H1 ref={ref}>Heading</H1>);

      expect(ref.current).not.toBeNull();
      expect(ref.current?.nodeName).toBe('H1');
    });

    it('should have no accessibility violations', async () => {
      const { container } = renderWithTheme(<H1>Accessible Heading</H1>);
      const results = await axe(container);

      expect(results).toHaveNoViolations();
    });
  });

  describe('H2', () => {
    it('should render as h2 element by default', () => {
      const { container } = renderWithTheme(<H2>Heading 2</H2>);
      const h2 = container.querySelector('h2');

      expect(h2).toBeInTheDocument();
      expect(h2).toHaveTextContent('Heading 2');
    });

    it('should apply transform prop', () => {
      const { container } = renderWithTheme(<H2 transform="uppercase">Heading</H2>);
      expect(container.querySelector('h2')).toBeInTheDocument();
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H2 ref={ref}>Heading</H2>);

      expect(ref.current?.nodeName).toBe('H2');
    });
  });

  describe('H3', () => {
    it('should render as h3 element by default', () => {
      const { container } = renderWithTheme(<H3>Heading 3</H3>);
      const h3 = container.querySelector('h3');

      expect(h3).toBeInTheDocument();
      expect(h3).toHaveTextContent('Heading 3');
    });

    it('should apply transform prop', () => {
      const { container } = renderWithTheme(<H3 transform="capitalizeWords">Heading</H3>);
      expect(container.querySelector('h3')).toBeInTheDocument();
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H3 ref={ref}>Heading</H3>);

      expect(ref.current?.nodeName).toBe('H3');
    });
  });

  describe('H4', () => {
    it('should render as h4 element by default', () => {
      const { container } = renderWithTheme(<H4>Heading 4</H4>);
      const h4 = container.querySelector('h4');

      expect(h4).toBeInTheDocument();
      expect(h4).toHaveTextContent('Heading 4');
    });

    it('should apply transform prop', () => {
      const { container } = renderWithTheme(<H4 transform="capitalize">Heading</H4>);
      expect(container.querySelector('h4')).toBeInTheDocument();
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H4 ref={ref}>Heading</H4>);

      expect(ref.current?.nodeName).toBe('H4');
    });
  });

  describe('H5', () => {
    it('should render as h5 element by default', () => {
      const { container } = renderWithTheme(<H5>Heading 5</H5>);
      const h5 = container.querySelector('h5');

      expect(h5).toBeInTheDocument();
      expect(h5).toHaveTextContent('Heading 5');
    });

    it('should apply CSS prop styles', () => {
      const { container } = renderWithTheme(<H5 css={{ padding: '$2' }}>Heading</H5>);
      const h5 = container.querySelector('h5') as HTMLElement;

      expect(styleOf(h5).padding).toBe('var(--space-2)');
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H5 ref={ref}>Heading</H5>);

      expect(ref.current?.nodeName).toBe('H5');
    });
  });

  describe('H6', () => {
    it('should render as h6 element by default', () => {
      const { container } = renderWithTheme(<H6>Heading 6</H6>);
      const h6 = container.querySelector('h6');

      expect(h6).toBeInTheDocument();
      expect(h6).toHaveTextContent('Heading 6');
    });

    it('should apply CSS prop styles', () => {
      const { container } = renderWithTheme(<H6 css={{ margin: '$1' }}>Heading</H6>);
      const h6 = container.querySelector('h6') as HTMLElement;

      expect(styleOf(h6).margin).toBe('var(--space-1)');
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLHeadingElement>();
      renderWithTheme(<H6 ref={ref}>Heading</H6>);

      expect(ref.current?.nodeName).toBe('H6');
    });
  });

  describe('Theme Support', () => {
    it('should work with light theme', () => {
      const { container } = render(
        <FaencyProvider defaultTheme="light">
          <H1>Light Heading</H1>
        </FaencyProvider>,
      );

      expect(container.querySelector('h1')).toBeInTheDocument();
    });

    it('should work with dark theme', () => {
      const { container } = render(
        <FaencyProvider defaultTheme="dark">
          <H1>Dark Heading</H1>
        </FaencyProvider>,
      );

      expect(container.querySelector('h1')).toBeInTheDocument();
    });

    it('should work with different primary colors', () => {
      const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

      colors.forEach((color) => {
        const { container, unmount } = render(
          <FaencyProvider primaryColor={color}>
            <H1>Heading</H1>
          </FaencyProvider>,
        );

        expect(container.querySelector('h1')).toBeInTheDocument();
        unmount();
      });
    });
  });
});
