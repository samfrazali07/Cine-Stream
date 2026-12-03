import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';
import { SEARCH_DEBOUNCE_MS } from '../utils/constants';

/** "  the   dark knight " → "the dark knight" */
const normalize = (text) => (text ?? '').trim().replace(/\s+/g, ' ');

/**
 * Search-as-you-type input with a 500ms debounce.
 *
 * - `onSearch(term)` is called once the user has stopped typing for 500ms
 *   (NOT on every keystroke), or immediately on Enter / Search / Clear.
 * - `value` lets the parent control the query (e.g. from the URL), so chips,
 *   the Back button or "Clear search" keep the input in sync.
 * - variant "page" is the large bar on the Movies page, "nav" the compact
 *   one in the navbar.
 */
export default function SearchBar({
  value = '',
  onSearch,
  variant = 'page',
  id = 'search',
  placeholder = 'Search movies by title…',
  autoFocus = false,
}) {
  const [text, setText] = useState(value);
  const [isWaiting, setIsWaiting] = useState(false); // true while the 500ms countdown runs
  const inputRef = useRef(null);
  const lastSentRef = useRef(normalize(value)); // last term we reported to the parent

  const runSearch = useCallback(
    (rawText) => {
      setIsWaiting(false);
      const term = normalize(rawText);
      if (term === lastSentRef.current) return; // nothing changed → no new request
      lastSentRef.current = term;
      onSearch(term);
    },
    [onSearch],
  );

  // Custom debounce hook → exactly 500ms after the last keystroke.
  const debouncedSearch = useDebounce(runSearch, SEARCH_DEBOUNCE_MS);

  // The query was changed from outside (chip, Back button, "Clear search").
  useEffect(() => {
    const incoming = normalize(value);
    if (incoming === lastSentRef.current) return; // just our own update coming back

    debouncedSearch.cancel(); // whatever was being typed is now outdated
    lastSentRef.current = incoming;
    setText(value);
    setIsWaiting(false);
  }, [value, debouncedSearch]);

  // Optionally focus the input (e.g. when arriving from the navbar search).
  useEffect(() => {
    const input = inputRef.current;
    if (!autoFocus || !input) return;

    input.focus({ preventScroll: true });
    const end = input.value.length;
    input.setSelectionRange(end, end);
  }, [autoFocus]);

  const handleChange = (event) => {
    const nextText = event.target.value;
    setText(nextText);
    setIsWaiting(normalize(nextText) !== lastSentRef.current);
    debouncedSearch(nextText); // (re)starts the 500ms countdown
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    debouncedSearch.cancel();
    runSearch(text); // Enter / Search button → search right away

    // On touch screens, hide the keyboard so the results are visible.
    if (window.matchMedia?.('(pointer: coarse)').matches) inputRef.current?.blur();
  };

  const handleClear = () => {
    debouncedSearch.cancel();
    setText('');
    runSearch('');
    inputRef.current?.focus();
  };

  return (
    <form
      className={`search-bar search-bar--${variant}`}
      role="search"
      onSubmit={handleSubmit}
      noValidate
    >
      <label className="sr-only" htmlFor={id}>
        Search movies by title
      </label>
      <Search className="search-bar__icon" aria-hidden="true" />

      <input
        ref={inputRef}
        id={id}
        className="search-bar__input"
        type="search"
        name="q"
        value={text}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
      />

      {text !== '' && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search input"
          title="Clear"
        >
          <X aria-hidden="true" />
        </button>
      )}

      <button type="submit" className="search-bar__submit">
        <Search aria-hidden="true" />
        <span>Search</span>
      </button>

      {/* Thin progress line that visualises the 500ms debounce window. */}
      {isWaiting && (
        <span
          key={text}
          className="search-bar__timer"
          style={{ animationDuration: `${SEARCH_DEBOUNCE_MS}ms` }}
          aria-hidden="true"
        />
      )}
    </form>
  );
}
