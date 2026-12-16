import { type SubmitEvent, useState } from 'react';
import type { Units } from '../types/weather';
import UnitsToggle from './UnitsToggle';

interface SearchBarProps {
  onSearch?: (query: string, units: Units) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      return;
    }
    onSearch?.(trimmed, units);
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="location">Location</label>
      <input
        id="location"
        className="searchBar"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <UnitsToggle units={units} onChange={setUnits} />
      <button type="submit">Search</button>
    </form>
  );
}
