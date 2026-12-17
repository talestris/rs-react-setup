import type { SavedLocation, WeatherData } from '../types/weather';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherData) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocations({
  locations,
  onRemove,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet</p>;
  }

  return (
    <section>
      <h2>Saved Locations</h2>
      <ul>
        {locations.map((location) => (
          <SavedLocationItem
            key={location.id}
            location={location}
            onRemove={onRemove}
            onRefreshStart={onRefreshStart}
            onRefreshSuccess={onRefreshSuccess}
            onRefreshError={onRefreshError}
          />
        ))}
      </ul>
    </section>
  );
}
