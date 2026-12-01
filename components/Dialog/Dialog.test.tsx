import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Button } from '@/components/Button/Button';

import {
  Dialog,
  DialogCloseIconButton,
  DialogClosePrimitive,
  DialogContent,
  DialogContentProps,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './Dialog';

const renderWithTheme = (
  ui: React.ReactElement,
  themeProps: Partial<React.ComponentProps<typeof FaencyProvider>> = {},
) => render(<FaencyProvider {...themeProps}>{ui}</FaencyProvider>);

const TestDialog = ({
  defaultOpen,
  contentRef,
  children,
  ...contentProps
}: DialogContentProps & {
  defaultOpen?: boolean;
  contentRef?: React.Ref<HTMLDivElement>;
}) => (
  <Dialog defaultOpen={defaultOpen}>
    <DialogTrigger>Open</DialogTrigger>
    <DialogPortal>
      <DialogOverlay data-testid="overlay" />
      <DialogContent ref={contentRef} {...contentProps}>
        <DialogTitle>Details</DialogTitle>
        <DialogDescription>More about it</DialogDescription>
        {children}
      </DialogContent>
    </DialogPortal>
  </Dialog>
);

describe('Dialog', () => {
  it('should render a closed trigger', () => {
    renderWithTheme(<TestDialog />);

    const trigger = screen.getByRole('button', { name: 'Open' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should open on trigger click and close with the close icon button', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TestDialog />);

    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog', { name: 'Details' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close on Escape', async () => {
    const user = userEvent.setup();
    renderWithTheme(<TestDialog defaultOpen />);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close with DialogClosePrimitive', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <TestDialog defaultOpen noCloseIcon>
        <DialogClosePrimitive>Done</DialogClosePrimitive>
      </TestDialog>,
    );

    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should label the dialog with its title and description', () => {
    renderWithTheme(<TestDialog defaultOpen />);
    const dialog = screen.getByRole('dialog');

    expect(dialog).toHaveAccessibleName('Details');
    expect(dialog).toHaveAccessibleDescription('More about it');
    expect(screen.getByText('Details').tagName).toBe('H2');
    expect(screen.getByText('More about it').tagName).toBe('P');
  });

  it('should name the close button Close by default', () => {
    renderWithTheme(<TestDialog defaultOpen />);

    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('should use the given close label', () => {
    renderWithTheme(<TestDialog defaultOpen closeLabel="Close the details" />);

    expect(screen.getByRole('button', { name: 'Close the details' })).toBeInTheDocument();
  });

  it('should hide the close button with noCloseIcon', () => {
    renderWithTheme(<TestDialog defaultOpen noCloseIcon />);

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('should name DialogCloseIconButton Close by default', () => {
    renderWithTheme(
      <Dialog open>
        <DialogCloseIconButton />
      </Dialog>,
    );

    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('should render the overlay', () => {
    renderWithTheme(<TestDialog defaultOpen />);
    const overlay = screen.getByTestId('overlay');

    expect(overlay.tagName).toBe('DIV');
    expect(overlay.className).not.toBe('');
  });

  it('should render the trigger, title, description and close as the as element', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <Dialog>
        <DialogTrigger as={Button} variant="primary">
          Open
        </DialogTrigger>
        <DialogPortal>
          <DialogContent noCloseIcon>
            <DialogTitle as="h3">Details</DialogTitle>
            <DialogDescription as="div">More about it</DialogDescription>
            <DialogClosePrimitive as="a" href="#close">
              Done
            </DialogClosePrimitive>
          </DialogContent>
        </DialogPortal>
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Details');
    expect(screen.getByText('Details').tagName).toBe('H3');
    expect(screen.getByText('More about it').tagName).toBe('DIV');
    expect(screen.getByText('Done').tagName).toBe('A');
  });

  it('should apply elevation variants', () => {
    ([0, 1, 2, 3, 4, 5] as const).forEach((elevation) => {
      const { unmount } = renderWithTheme(<TestDialog defaultOpen elevation={elevation} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      unmount();
    });
  });

  it('should render with custom className', () => {
    renderWithTheme(<TestDialog defaultOpen className="custom-class" />);

    expect(screen.getByRole('dialog')).toHaveClass('custom-class');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(<TestDialog defaultOpen style={{ width: '500px' }} />);

    expect(styleOf(screen.getByRole('dialog')).width).toBe('500px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(<TestDialog defaultOpen css={{ p: '$2', maxWidth: 600 }} />);
    const dialog = screen.getByRole('dialog');

    expect(styleOf(dialog).padding).toBe('var(--space-2)');
    expect(styleOf(dialog).maxWidth).toBe('600px');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <TestDialog defaultOpen css={{ margin: '$2', padding: '$1' }} style={{ margin: '30px' }} />,
    );
    const dialog = screen.getByRole('dialog');

    expect(styleOf(dialog).margin).toBe('30px');
    expect(styleOf(dialog).padding).toBe('var(--space-1)');
  });

  it('should apply css to the parts', () => {
    renderWithTheme(
      <Dialog open>
        <DialogOverlay data-testid="overlay" css={{ zIndex: 10 }} />
        <DialogContent aria-describedby={undefined}>
          <DialogTitle css={{ mb: '$3' }}>Details</DialogTitle>
          <DialogCloseIconButton css={{ top: '$3' }} />
        </DialogContent>
      </Dialog>,
    );

    expect(styleOf(screen.getByTestId('overlay')).zIndex).toBe('10');
    expect(styleOf(screen.getByText('Details')).marginBottom).toBe('var(--space-3)');
    expect(styleOf(screen.getAllByRole('button', { name: 'Close' })[0]).top).toBe('var(--space-3)');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    renderWithTheme(<TestDialog defaultOpen contentRef={ref} />);

    expect(ref.current).toBe(screen.getByRole('dialog'));
  });

  it('should forward ref to DialogCloseIconButton', () => {
    const ref = React.createRef<HTMLButtonElement>();
    renderWithTheme(
      <Dialog open>
        <DialogCloseIconButton ref={ref} />
      </Dialog>,
    );

    expect(ref.current).toBe(screen.getByRole('button', { name: 'Close' }));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(<TestDialog defaultOpen data-testid="dialog" id="details" />);

    expect(screen.getByTestId('dialog')).toHaveAttribute('id', 'details');
  });

  it('should have no accessibility violations', async () => {
    renderWithTheme(<TestDialog defaultOpen />);

    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('should work with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = renderWithTheme(<TestDialog defaultOpen />, { forcedTheme: theme });

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      unmount();
    });
  });

  it('should work with different primary colors', () => {
    (['blue', 'neon', 'orange', 'red', 'green', 'deepBlue', 'grayBlue'] as const).forEach(
      (primaryColor) => {
        const { unmount } = renderWithTheme(<TestDialog defaultOpen />, { primaryColor });

        expect(screen.getByRole('dialog')).toBeInTheDocument();
        unmount();
      },
    );
  });
});
