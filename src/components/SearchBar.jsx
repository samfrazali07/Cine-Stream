import { useEffect, useId, useRef, useState } from "react";
import { SEARCH_DEBOUNCE_MS, useDebounce } from "../hooks/useDebounce.js";
import { IconClose, IconSearch } from "./Icons.jsx";

export default function SearchBar({
  defaultValue = "",
  onDebouncedChange,
  placeholder = "Search movies by title",
  autoFocus = false,
  isLoading = false,
  id,
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [value, setValue] = useState(defaultValue);
  const debounced = useDebounce(value, SEARCH_DEBOUNCE_MS);
  const callbackRef = useRef(onDebouncedChange);
  callbackRef.current = onDebouncedChange;

  useEffect(() => {
    callbackRef.current?.(debounced);
  }, [debounced]);

  const pending = value.trim() !== debounced.trim();
  const status = isLoading ? "Searching" : pending && value.trim().length >= 2 ? "Waiting" : "";

  return (
    <form
      className="search-bar"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        callbackRef.current?.(value);
      }}
    >
      <IconSearch className="icon" />
      <input
        id={inputId}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        spellCheck="false"
        aria-label="Search movies by title"
        aria-describedby={`${inputId}-hint`}
      />
      <span className="search-status" id={`${inputId}-hint`} aria-live="polite">
        {status}
      </span>
      {value ? (
        <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setValue("")}>
          <IconClose className="icon" />
        </button>
      ) : null}
    </form>
  );
}
