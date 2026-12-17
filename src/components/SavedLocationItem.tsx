import { useEffect } from 'react';
import { fetchWeatherByCoords } from '../api/weatherApi';
import type { SavedLocation, WeatherData } from '../types/weather';
import { ErrorMessage } from './ErrorMessage';
import { Loader } from './Loader';
import { WeatherCard } from './WeatherCard';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherData) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocationItem({
  location,
  onRemove,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationItemProps) {
  useEffect(() => {
    if (location.status !== 'loading') return;

    const controller = new AbortController();

    const refresh = async () => {
      try {
        const weather = await fetchWeatherByCoords(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        );
        onRefreshSuccess(location.id, weather);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to refresh weather';
        onRefreshError(location.id, message);
      }
    };

    void refresh();
    return () => controller.abort();
  }, [
    location.id,
    location.latitude,
    location.longitude,
    location.status,
    location.units,
    onRefreshError,
    onRefreshSuccess,
  ]);

  return (
    <li>
      {location.status === 'loading' && <Loader message={`Updating ${location.name}...`} />}
      {location.status === 'error' && location.error && <ErrorMessage message={location.error} />}
      <WeatherCard location={location} />
      <button
        type="button"
        onClick={() => onRefreshStart(location.id)}
        disabled={location.status === 'loading'}
      >
        Refresh
      </button>
      <button type="button" onClick={() => onRemove(location.id)}>
        Remove
      </button>
    </li>
  );
}
