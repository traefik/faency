import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { FaencyProvider } from '@/styles/themeContext';

import { AccessibleIcon } from './AccessibleIcon';

describe('AccessibleIcon', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  const TestIcon = () => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path d="M0 0h15v15H0z" fill="currentColor" />
    </svg>
  );

  it('should render with label', () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="Test Icon">
        <TestIcon />
      </AccessibleIcon>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should provide accessible label via visually hidden text', () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="Notification Bell">
        <TestIcon />
      </AccessibleIcon>,
    );

    // The label should be present in the DOM for screen readers, but visually hidden
    expect(container.textContent).toContain('Notification Bell');
  });

  it('should render icon with accessible label', () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="User Avatar">
        <TestIcon />
      </AccessibleIcon>,
    );

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(container.textContent).toContain('User Avatar');
  });

  it('should render child icon element', () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="Settings">
        <TestIcon />
      </AccessibleIcon>,
    );

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('should preserve child element classes', () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="Search">
        <div className="custom-icon">Icon</div>
      </AccessibleIcon>,
    );

    const iconElement = container.querySelector('.custom-icon');
    expect(iconElement).toBeInTheDocument();
    expect(container.textContent).toContain('Search');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <AccessibleIcon label="Accessible Icon">
        <TestIcon />
      </AccessibleIcon>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <AccessibleIcon label="Light Theme Icon">
          <TestIcon />
        </AccessibleIcon>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <AccessibleIcon label="Dark Theme Icon">
          <TestIcon />
        </AccessibleIcon>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with complex icon components', () => {
    const ComplexIcon = () => (
      <svg width="15" height="15" viewBox="0 0 15 15">
        <circle cx="7.5" cy="7.5" r="7" fill="currentColor" />
        <path d="M5 7.5L7 9.5L10 6.5" stroke="white" strokeWidth="1.5" />
      </svg>
    );

    const { container } = renderWithTheme(
      <AccessibleIcon label="Check Icon">
        <ComplexIcon />
      </AccessibleIcon>,
    );

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(container.textContent).toContain('Check Icon');
  });
});
