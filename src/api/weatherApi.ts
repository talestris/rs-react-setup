import type { SavedLocation, Units, WeatherData } from '../types/weather';

interface GeocodingPlace {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingPlace[];
}

interface ForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const data = (await response.json()) as ForecastResponse;

  return {
    temp: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function searchLocationWeather(
  query: string,
  units: Units,
  signal?: AbortSignal,
): Promise<SavedLocation> {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl, { signal });

  if (!geoResponse.ok) {
    throw new Error('Failed to search location');
  }

  const geoData = (await geoResponse.json()) as GeocodingResponse;
  const place = geoData.results?.[0];

  if (!place) {
    throw new Error(`Location "${query}" not found`);
  }

  const weather = await fetchWeatherByCoords(place.latitude, place.longitude, units, signal);

  return {
    id: `${place.latitude}-${place.longitude}-${units}`,
    name: place.name,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    units,
    weather,
    status: 'success',
  };
}
