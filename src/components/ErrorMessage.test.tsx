import { render, screen } from '@testing-library/react';
import { ErrorMessage } from './ErrorMessage';

describe('ErrorMessage', () => {
  it('renders error message with alert role', () => {
    render(<ErrorMessage message="Location not found" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Location not found');
  });
});
