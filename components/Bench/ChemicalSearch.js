import { useState } from 'react';
import { searchChemicals } from '../../lib/chemicals';

export default function ChemicalSearch({ onAdd }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length > 0) {
      setResults(searchChemicals(val));
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  };

  const handleSelect = (chem) => {
    onAdd(chem);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="chem-search">
      <input
        type="text"
        placeholder="Search chemicals (e.g. NaCl, Methane)..."
        value={query}
        onChange={handleSearch}
        onFocus={() => { if (query.trim()) setIsOpen(true); }}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        className="chem-search__input"
      />
      {isOpen && results.length > 0 && (
        <ul className="chem-search__results">
          {results.map(chem => (
            <li key={chem.id} className="chem-search__item" onClick={() => handleSelect(chem)}>
              <span className="chem-search__formula">{chem.formula}</span>
              <span className="chem-search__name">{chem.name}</span>
            </li>
          ))}
        </ul>
      )}
      {isOpen && results.length === 0 && query.length > 0 && (
        <div className="chem-search__empty">No chemicals found.</div>
      )}
    </div>
  );
}
