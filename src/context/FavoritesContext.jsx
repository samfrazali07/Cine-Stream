import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { FAVORITES_STORAGE_KEY } from '../utils/constants';
import { dedupeMovies, toMovieSummary } from '../utils/helpers';

export const FavoritesContext = createContext(null);

/** Read the saved favorites. Never throws: bad or blocked storage → empty list. */
function readStoredFavorites() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    const valid = parsed.filter((movie) => movie && typeof movie.imdbID === 'string' && movie.Title);
    return dedupeMovies(valid);
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  // Lazy initial state → favorites are restored from localStorage after a reload.
  const [favorites, setFavorites] = useState(readStoredFavorites);

  // Save every change to localStorage.
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Storage is full or blocked → favorites still work until the tab closes.
    }
  }, [favorites]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === FAVORITES_STORAGE_KEY) setFavorites(readStoredFavorites());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addFavorite = useCallback((movie) => {
    if (!movie?.imdbID) return;
    setFavorites((previous) => {
      // imdbID is the unique key → the same movie can never be added twice.
      if (previous.some((item) => item.imdbID === movie.imdbID)) return previous;
      return [toMovieSummary(movie), ...previous];
    });
  }, []);

  const removeFavorite = useCallback((imdbID) => {
    setFavorites((previous) => previous.filter((item) => item.imdbID !== imdbID));
  }, []);

  const toggleFavorite = useCallback((movie) => {
    if (!movie?.imdbID) return;
    setFavorites((previous) => {
      const isSaved = previous.some((item) => item.imdbID === movie.imdbID);
      return isSaved
        ? previous.filter((item) => item.imdbID !== movie.imdbID)
        : [toMovieSummary(movie), ...previous];
    });
  }, []);

  const clearFavorites = useCallback(() => setFavorites([]), []);

  // A Set makes "is this movie a favorite?" an instant lookup for every card.
  const favoriteIds = useMemo(() => new Set(favorites.map((movie) => movie.imdbID)), [favorites]);

  // Memoised so consumers only re-render when the favorites really change.
  const value = useMemo(
    () => ({
      favorites,
      favoriteIds,
      count: favorites.length,
      isFavorite: (imdbID) => favoriteIds.has(imdbID),
      addFavorite,
      removeFavorite,
      toggleFavorite,
      clearFavorites,
    }),
    [favorites, favoriteIds, addFavorite, removeFavorite, toggleFavorite, clearFavorites],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
