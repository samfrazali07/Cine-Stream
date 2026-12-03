import { useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContext';

/**
 * Access the favorites list and its actions from any component.
 *
 * const { favorites, favoriteIds, count, isFavorite,
 *         addFavorite, removeFavorite, toggleFavorite, clearFavorites } = useFavorites();
 */
export default function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used inside <FavoritesProvider>.');
  }
  return context;
}
