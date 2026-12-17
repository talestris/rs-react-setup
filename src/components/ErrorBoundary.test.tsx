import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

describe('ErrorBoundary', () => {
  it('catches child render error, shows fallback, and recovers on reset', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger Error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(consoleSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByRole('button', { name: 'Trigger Error' })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
