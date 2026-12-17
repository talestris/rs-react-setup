export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  temp: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface SearchRequest {
  query: string;
  units: Units;
  requestId: number;
}

export type LocationsAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'FETCH_START'; payload: { id: string } }
  | { type: 'FETCH_SUCCESS'; payload: { id: string; weather: WeatherData } }
  | { type: 'FETCH_ERROR'; payload: { id: string; error: string } };
