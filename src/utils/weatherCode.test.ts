import { formatWeatherCode } from './weatherCode';

describe('formatWeatherCode', () => {
  it('returns description for known WMO code', () => {
    expect(formatWeatherCode(0)).toBe('Clear sky');
    expect(formatWeatherCode(61)).toBe('Slight rain');
  });

  it('returns fallback string for unknown code', () => {
    expect(formatWeatherCode(999)).toBe('Weather code: 999');
  });
});
