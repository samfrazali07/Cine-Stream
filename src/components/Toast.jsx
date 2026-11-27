import { useEffect, useState } from "react";
import { useFavorites } from "../context/FavoritesContext.jsx";

export function ToastViewport() {
  const { toast, dismissToast } = useFavorites();
  if (!toast) return null;
  return (
    <button type="button" className="toast" onClick={dismissToast} aria-live="polite">
      {toast}
    </button>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      Top
    </button>
  );
}
