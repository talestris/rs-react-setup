import { useEffect, useState } from 'react';
import { searchLocationWeather } from './api/weatherApi';
import { ErrorMessage } from './components/ErrorMessage';
import { Loader } from './components/Loader';
import { WeatherCard } from './components/WeatherCard';
import SearchBar from './components/SearchBar';
import type { SavedLocation, SearchRequest, Status, Units } from './types/weather';

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [searchStatus, setSearchStatus] = useState<Status>('idle');
  const [currentLocation, setCurrentLocation] = useState<SavedLocation | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = (query: string, units: Units) => {
    setSearchRequest((prev) => ({ query, units, requestId: (prev?.requestId ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!searchRequest) return;
    const controller = new AbortController();

    const loadWeather = async () => {
      setSearchStatus('loading');
      setSearchError(null);

      try {
        const location = await searchLocationWeather(
          searchRequest.query,
          searchRequest.units,
          controller.signal,
        );
        setCurrentLocation(location);
        setSearchStatus('success');
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setSearchError(err instanceof Error ? err.message : 'Failed to load weather');
        setCurrentLocation(null);
        setSearchStatus('error');
      }
    };

    void loadWeather();
    return () => controller.abort();
  }, [searchRequest]);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      {searchStatus === 'loading' && <Loader />}
      {searchStatus === 'error' && searchError && <ErrorMessage message={searchError} />}
      {searchStatus === 'success' && currentLocation && <WeatherCard location={currentLocation} />}
    </main>
  );
}
