import type { SavedLocation } from '../types/weather';
import { formatWeatherCode } from '../utils/weatherCode';

interface WeatherCardProps {
  location: SavedLocation;
  onSave?: (location: SavedLocation) => void;
  isSaved?: boolean;
}

export function WeatherCard({ location, onSave, isSaved = false }: WeatherCardProps) {
  const { name, country, units, weather } = location;

  if (!weather) {
    return null;
  }

  const unitSymbol = units === 'imperial' ? '°F' : '°C';

  const updatedTime = new Date(weather.fetchedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article>
      <h2>
        {name}
        {country ? `, ${country}` : ''}
      </h2>
      <p>
        Temperature: {Math.round(weather.temp)} {unitSymbol}
      </p>
      <p>{formatWeatherCode(weather.code)}</p>
      <p>Updated at {updatedTime}</p>
      {onSave && (
        <button type="button" onClick={() => onSave(location)} disabled={isSaved}>
          {isSaved ? 'Saved' : 'Save location'}
        </button>
      )}
    </article>
  );
}
