import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onClear,
  inputRef,
  isSearching,
}) {
  return (
    <div className="search-bar" role="search">
      <Search size={20} className="search-bar__icon" aria-hidden="true" />
      <input
        id="movie-search-input"
        ref={inputRef}
        type="search"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search movies by title (e.g. Inception, Interstellar, Dune)..."
        aria-label="Search movies by title"
        autoComplete="off"
      />
      {isSearching && (
        <span
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            marginRight: '8px',
          }}
        >
          Searching...
        </span>
      )}
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={onClear}
          aria-label="Clear search"
          title="Clear search"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
