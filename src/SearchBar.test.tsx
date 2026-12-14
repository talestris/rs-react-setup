import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('allows type the location name into the input', async () => {
    const user = userEvent.setup();
    render(<SearchBar />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'London');

    expect(input).toHaveValue('London');
  });
});
