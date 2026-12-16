import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SavedLocation } from '../types/weather';
import { WeatherCard } from './WeatherCard';

const sampleLocation: SavedLocation = {
  id: '45.42--75.69-metric',
  name: 'Ottawa',
  country: 'Canada',
  latitude: 45.42,
  longitude: -75.69,
  units: 'metric',
  weather: {
    temp: -1.6,
    code: 2,
    fetchedAt: 1700000000000,
  },
  status: 'success',
};

describe('WeatherCard', () => {
  it('renders location details and rounded temperature', () => {
    render(<WeatherCard location={sampleLocation} />);

    expect(screen.getByRole('heading', { name: 'Ottawa, Canada' })).toBeInTheDocument();
    expect(screen.getByText('Temperature: -2 °C')).toBeInTheDocument();
    expect(screen.getByText('Partly cloudy')).toBeInTheDocument();
  });

  it('calls onSave when Save button is clicked and disables when saved', async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    const { rerender } = render(
      <WeatherCard location={sampleLocation} onSave={handleSave} isSaved={false} />,
    );

    const button = screen.getByRole('button', { name: 'Save location' });
    await user.click(button);
    expect(handleSave).toHaveBeenCalledWith(sampleLocation);

    rerender(<WeatherCard location={sampleLocation} onSave={handleSave} isSaved />);
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });

  it('renders nothing when weather data is missing', () => {
    const locationWithoutWeather: SavedLocation = {
      ...sampleLocation,
      weather: undefined,
    };

    const { container } = render(<WeatherCard location={locationWithoutWeather} />);

    expect(container).toBeEmptyDOMElement();
  });
});
