import { fetchWeatherByCoords, searchLocationWeather } from './weatherApi';

function mockFetchResponse(data: unknown, ok = true): Response {
  return {
    ok,
    json: () => Promise.resolve(data),
  } as Response;
}

describe('fetchWeatherByCoords', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed weather data on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockFetchResponse({ current: { temperature_2m: 20.5, weather_code: 1 } }),
    );

    const result = await fetchWeatherByCoords(51.51, -0.13, 'metric');

    expect(result.temp).toBe(20.5);
    expect(result.code).toBe(1);
    expect(typeof result.fetchedAt).toBe('number');
  });

  it('throws an error when forecast response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockFetchResponse({}, false));

    await expect(fetchWeatherByCoords(51.51, -0.13, 'imperial')).rejects.toThrow(
      'Failed to fetch weather data',
    );
  });
});

describe('searchLocationWeather', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('geocodes location and returns SavedLocation with weather', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        mockFetchResponse({
          results: [{ name: 'London', country: 'UK', latitude: 51.51, longitude: -0.13 }],
        }),
      )
      .mockResolvedValueOnce(
        mockFetchResponse({ current: { temperature_2m: 15, weather_code: 3 } }),
      );

    const location = await searchLocationWeather('London', 'metric');

    expect(location.name).toBe('London');
    expect(location.weather?.temp).toBe(15);
    expect(location.status).toBe('success');
  });

  it('throws when location is not found or geocoding fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockFetchResponse({ results: [] }));
    await expect(searchLocationWeather('UnknownLocation', 'metric')).rejects.toThrow(
      'Location "UnknownLocation" not found',
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockFetchResponse({}, false));
    await expect(searchLocationWeather('London', 'metric')).rejects.toThrow(
      'Failed to search location',
    );
  });
});
