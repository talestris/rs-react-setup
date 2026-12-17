import { locationsReducer } from './locationsReducer';
import type { SavedLocation } from '../types/weather';

const mockLocation: SavedLocation = {
  id: '51.51--0.13-metric',
  name: 'London',
  country: 'United Kingdom',
  latitude: 51.51,
  longitude: -0.13,
  units: 'metric',
  status: 'idle',
};

describe('locationsReducer: ADD_LOCATION and REMOVE_LOCATION', () => {
  it('adds a new location immutably', () => {
    const initialState: SavedLocation[] = [];
    const nextState = locationsReducer(initialState, {
      type: 'ADD_LOCATION',
      payload: mockLocation,
    });

    expect(nextState).toEqual([mockLocation]);
    expect(initialState).toEqual([]);
  });

  it('does not add duplicate locations with the same id', () => {
    const initialState: SavedLocation[] = [mockLocation];
    const nextState = locationsReducer(initialState, {
      type: 'ADD_LOCATION',
      payload: mockLocation,
    });

    expect(nextState).toHaveLength(1);
  });

  it('removes a location by id', () => {
    const initialState: SavedLocation[] = [mockLocation];
    const nextState = locationsReducer(initialState, {
      type: 'REMOVE_LOCATION',
      payload: { id: mockLocation.id },
    });

    expect(nextState).toEqual([]);
  });
});

describe('locationsReducer: fetch lifecycle', () => {
  it('sets status to loading and clears error on FETCH_START', () => {
    const initialState: SavedLocation[] = [
      { ...mockLocation, status: 'error', error: 'Network error' },
    ];
    const nextState = locationsReducer(initialState, {
      type: 'FETCH_START',
      payload: { id: mockLocation.id },
    });

    expect(nextState[0]?.status).toBe('loading');
    expect(nextState[0]?.error).toBeUndefined();
  });

  it('updates weather and sets status to success on FETCH_SUCCESS', () => {
    const initialState: SavedLocation[] = [{ ...mockLocation, status: 'loading' }];
    const weather = { temp: 18, code: 1, fetchedAt: 1700000000000 };

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_SUCCESS',
      payload: { id: mockLocation.id, weather },
    });

    expect(nextState[0]?.status).toBe('success');
    expect(nextState[0]?.weather).toEqual(weather);
  });

  it('sets error message and status to error on FETCH_ERROR', () => {
    const initialState: SavedLocation[] = [{ ...mockLocation, status: 'loading' }];
    const nextState = locationsReducer(initialState, {
      type: 'FETCH_ERROR',
      payload: { id: mockLocation.id, error: 'Failed to fetch' },
    });

    expect(nextState[0]?.status).toBe('error');
    expect(nextState[0]?.error).toBe('Failed to fetch');
  });
});

describe('locationsReducer: targeted updates', () => {
  it('updates only the targeted location when multiple locations exist', () => {
    const secondLocation: SavedLocation = {
      ...mockLocation,
      id: '48.85-2.35-metric',
      name: 'Paris',
    };

    const initialState: SavedLocation[] = [mockLocation, secondLocation];

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_START',
      payload: { id: mockLocation.id },
    });

    expect(nextState[0]?.status).toBe('loading');
    expect(nextState[1]).toEqual(secondLocation);
  });
});
