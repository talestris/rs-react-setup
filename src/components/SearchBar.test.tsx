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

  it('calls onSearch with trimmed query and selected units on submit', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();
    render(<SearchBar onSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), ' London ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith('London', 'metric');
  });

  it('does not call onSearch when the input is empty or whitespace', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();
    render(<SearchBar onSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), '   ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(handleSearch).not.toHaveBeenCalled();
  });
});
