import { useEffect, useState } from 'react';
import { searchLocationWeather } from '../api/weatherApi';
import type { SavedLocation, SearchRequest, Status, Units } from '../types/weather';

export function useLocationSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SavedLocation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = (query: string, units: Units) => {
    setSearchRequest((prev) => ({ query, units, requestId: (prev?.requestId ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!searchRequest) return;
    const controller = new AbortController();

    const load = async () => {
      setStatus('loading');
      setError(null);

      try {
        const location = await searchLocationWeather(
          searchRequest.query,
          searchRequest.units,
          controller.signal,
        );
        setResult(location);
        setStatus('success');
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load weather');
        setResult(null);
        setStatus('error');
      }
    };

    void load();
    return () => controller.abort();
  }, [searchRequest]);

  return { status, result, error, search };
}
