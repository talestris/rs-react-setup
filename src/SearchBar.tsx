import { useState } from 'react';

export default function SearchBar() {
  const [query, setQuery] = useState('');

  return (
    <input className="searchBar" value={query} onChange={(e) => setQuery(e.target.value)}></input>
  );
}
