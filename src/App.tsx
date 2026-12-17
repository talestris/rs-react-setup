import { useCallback, useEffect, useReducer } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorMessage } from './components/ErrorMessage';
import { ErrorTrigger } from './components/ErrorTrigger';
import { Loader } from './components/Loader';
import { WeatherCard } from './components/WeatherCard';
import type { SavedLocation, WeatherData } from './types/weather';
import { useLocationSearch } from './hooks/useLocationSearch';
import { useLocalStorage } from './hooks/useLocalStorage';
import { SavedLocations } from './components/SavedLocations';
import SearchBar from './components/SearchBar';
import { locationsReducer } from './state/locationsReducer';
import './style.css';

const STORAGE_KEY = 'talestris_weather-dashboard';

function normalizeInitialLocation(items: SavedLocation[]): SavedLocation[] {
  return items.map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item));
}

export function App() {
  const { status, result, error, search } = useLocationSearch();
  const [persisted, setPersisted] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(locationsReducer, persisted, normalizeInitialLocation);

  useEffect(() => {
    setPersisted(locations);
  }, [locations, setPersisted]);

  const handleSave = (loc: SavedLocation) => dispatch({ type: 'ADD_LOCATION', payload: loc });
  const handleRemove = (id: string) => dispatch({ type: 'REMOVE_LOCATION', payload: { id } });
  const handleRefreshStart = (id: string) => dispatch({ type: 'FETCH_START', payload: { id } });
  const handleRefreshSuccess = useCallback(
    (id: string, weather: WeatherData) =>
      dispatch({ type: 'FETCH_SUCCESS', payload: { id, weather } }),
    [],
  );
  const handleRefreshError = useCallback(
    (id: string, err: string) => dispatch({ type: 'FETCH_ERROR', payload: { id, error: err } }),
    [],
  );

  const isCurrentSaved = result ? locations.some((item) => item.id === result.id) : false;

  return (
    <ErrorBoundary>
      <main>
        <h1>Weather Dashboard</h1>
        <SearchBar onSearch={search} />
        {status === 'loading' && <Loader />}
        {status === 'error' && error && <ErrorMessage message={error} />}
        {status === 'success' && result && (
          <WeatherCard location={result} onSave={handleSave} isSaved={isCurrentSaved} />
        )}
        <SavedLocations
          locations={locations}
          onRemove={handleRemove}
          onRefreshStart={handleRefreshStart}
          onRefreshSuccess={handleRefreshSuccess}
          onRefreshError={handleRefreshError}
        />
        <ErrorTrigger />
      </main>
    </ErrorBoundary>
  );
}
