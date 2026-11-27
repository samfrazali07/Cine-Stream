import { createContext, useContext, useMemo } from "react";
import { useFavoritesController } from "../hooks/useFavorites.js";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const api = useFavoritesController();
  const value = useMemo(
    () => api,
    [
      api.favorites,
      api.isFavorite,
      api.toggleFavorite,
      api.removeFavorite,
      api.clearFavorites,
      api.toast,
      api.dismissToast,
      api.notify,
    ]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}
