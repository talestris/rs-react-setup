import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initial value when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', ['London']));

    expect(result.current[0]).toEqual(['London']);
  });

  it('reads existing value from localStorage and persists updates', () => {
    window.localStorage.setItem('test-key', JSON.stringify(['Paris']));

    const { result } = renderHook(() => useLocalStorage<string[]>('test-key', []));
    expect(result.current[0]).toEqual(['Paris']);

    act(() => {
      result.current[1](['Paris', 'Berlin']);
    });

    expect(result.current[0]).toEqual(['Paris', 'Berlin']);
    expect(JSON.parse(window.localStorage.getItem('test-key') ?? '[]')).toEqual([
      'Paris',
      'Berlin',
    ]);
  });
});
