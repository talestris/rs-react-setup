import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UnitsToggle from './UnitsToggle';

describe('UnitsToggle', () => {
  it('calls onChange with selected units', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<UnitsToggle units="metric" onChange={handleChange} />);

    const select = screen.getByRole('combobox');
    await user.selectOptions(select, 'imperial');

    expect(handleChange).toHaveBeenCalledWith('imperial');
  });
});
