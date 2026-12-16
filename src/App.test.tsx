import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as weatherApi from './api/weatherApi';
import { App } from './App';
import type { SavedLocation } from './types/weather';

vi.mock('./api/weatherApi');

const mockOttawa: SavedLocation = {
  id: '45.42--75.69-metric',
  name: 'Ottawa',
  country: 'Canada',
  latitude: 45.42,
  longitude: -75.69,
  units: 'metric',
  weather: { temp: -1.6, code: 2, fetchedAt: 1700000000000 },
  status: 'success',
};

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows loader and then weather card on successful search', async () => {
    const user = userEvent.setup();
    vi.mocked(weatherApi.searchLocationWeather).mockResolvedValueOnce(mockOttawa);

    render(<App />);
    await user.type(screen.getByRole('textbox'), 'Ottawa');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('heading', { name: 'Ottawa, Canada' })).toBeInTheDocument();
    expect(screen.getByText('Temperature: -2 °C')).toBeInTheDocument();
  });

  it('shows human-readable error message when search fails', async () => {
    const user = userEvent.setup();
    vi.mocked(weatherApi.searchLocationWeather).mockRejectedValueOnce(
      new Error('Location "Atlantis" not found'),
    );

    render(<App />);
    await user.type(screen.getByRole('textbox'), 'Atlantis');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Location "Atlantis" not found');
  });
});
