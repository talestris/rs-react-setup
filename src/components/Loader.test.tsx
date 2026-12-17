import { render, screen } from '@testing-library/react';
import { Loader } from './Loader';

describe('Loader', () => {
  it('renders default loading message with status role', () => {
    render(<Loader />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading weather...');
  });

  it('renders custom loading message', () => {
    render(<Loader message="Updating..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Updating...');
  });
});
