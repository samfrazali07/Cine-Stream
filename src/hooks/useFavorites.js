import { useCallback, useEffect, useRef, useState } from "react";
import { toFavorite } from "../utils/helpers.js";

export const FAVORITES_KEY = "cine-stream-favorites";

export function readFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    return parsed.filter((movie) => {
      if (!movie || typeof movie.id !== "number" || seen.has(movie.id)) return false;
      seen.add(movie.id);
      return Boolean(movie.title);
    });
  } catch {
    return [];
  }
}

export function writeFavorites(movies) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(movies));
    return true;
  } catch {
    return false;
  }
}

export function useFavoritesController() {
  const [favorites, setFavorites] = useState(readFavorites);
  const [toast, setToast] = useState("");
  const favoritesRef = useRef(favorites);
  const skipWrite = useRef(true);
  favoritesRef.current = favorites;

  useEffect(() => {
    if (skipWrite.current) {
      skipWrite.current = false;
      return;
    }
    writeFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === FAVORITES_KEY) setFavorites(readFavorites());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message) => setToast(message), []);
  const dismissToast = useCallback(() => setToast(""), []);

  const isFavorite = useCallback(
    (id) => favorites.some((movie) => movie.id === id),
    [favorites]
  );

  const toggleFavorite = useCallback((movie) => {
    if (!movie?.id) return;
    const exists = favoritesRef.current.some((item) => item.id === movie.id);
    const title = movie.title || "Untitled";
    setFavorites((prev) => {
      if (exists) return prev.filter((item) => item.id !== movie.id);
      return [toFavorite(movie), ...prev.filter((item) => item.id !== movie.id)];
    });
    setToast(exists ? `Removed “${title}”` : `Saved “${title}”`);
  }, []);

  const removeFavorite = useCallback((id) => {
    const movie = favoritesRef.current.find((item) => item.id === id);
    setFavorites((prev) => prev.filter((item) => item.id !== id));
    if (movie) setToast(`Removed “${movie.title}”`);
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    setToast("Cleared your favorites");
  }, []);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    clearFavorites,
    toast,
    dismissToast,
    notify,
  };
}
