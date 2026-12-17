import { useEffect } from 'react';
import { fetchWeatherByCoords } from '../api/weatherApi';
import type { SavedLocation, WeatherData } from '../types/weather';

export function useLocationRefresh(
  location: SavedLocation,
  onSuccess: (id: string, weather: WeatherData) => void,
  onError: (id: string, error: string) => void,
): void {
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
        onSuccess(location.id, weather);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to refresh weather';
        onError(location.id, message);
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
    onError,
    onSuccess,
  ]);
}
