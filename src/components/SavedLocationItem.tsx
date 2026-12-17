import { useLocationRefresh } from '../hooks/useLocationRefresh';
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
  useLocationRefresh(location, onRefreshSuccess, onRefreshError);

  return (
    <li>
      {location.status === 'loading' && <Loader message={`Updating ${location.name}...`} />}
      {location.status === 'error' && location.error && <ErrorMessage message={location.error} />}
      <WeatherCard location={location} />
      <div className="saved-item_buttons">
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
      </div>
    </li>
  );
}
