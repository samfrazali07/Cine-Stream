import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart, Trash2 } from 'lucide-react';
import MovieGrid from '../components/MovieGrid';
import StatusMessage from '../components/StatusMessage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFavorites from '../hooks/useFavorites';
import { pluralize } from '../utils/helpers';

export default function Favorites() {
  useDocumentTitle('My Favorites');

  const { favorites, count, removeFavorite, clearFavorites } = useFavorites();
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  // "Clear all" asks for a second click. The question resets by itself after 4s.
  useEffect(() => {
    if (!isConfirmingClear) return undefined;
    const timerId = setTimeout(() => setIsConfirmingClear(false), 4000);
    return () => clearTimeout(timerId);
  }, [isConfirmingClear]);

  const handleClearAll = () => {
    if (!isConfirmingClear) {
      setIsConfirmingClear(true);
      return;
    }
    clearFavorites();
    setIsConfirmingClear(false);
  };

  return (
    <div className="page container favorites">
      <header className="page-header page-header--split">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Your collection
          </p>
          <h1 className="page-header__title">My Favorites</h1>
          <p className="page-header__text">
            Saved in this browser — your list is still here after a reload.
          </p>
          {count > 0 && (
            <p className="count-pill" aria-live="polite">
              <Heart fill="currentColor" aria-hidden="true" />
              {count} {pluralize(count, 'movie')} saved
            </p>
          )}
        </div>

        {count > 0 && (
          <button
            type="button"
            className={`btn btn--sm ${isConfirmingClear ? 'btn--danger' : 'btn--ghost'}`}
            onClick={handleClearAll}
          >
            <Trash2 aria-hidden="true" />
            {isConfirmingClear ? 'Click again to remove all' : 'Clear all'}
          </button>
        )}
      </header>

      {count === 0 ? (
        <StatusMessage
          icon={Heart}
          title="No favorites yet"
          message="Tap the heart on any movie to save it here. Your list is stored in this browser."
        >
          <Link to="/movies" className="btn btn--primary">
            <Compass aria-hidden="true" />
            Explore Movies
          </Link>
        </StatusMessage>
      ) : (
        <MovieGrid movies={favorites} onRemove={removeFavorite} label="My favorite movies" />
      )}
    </div>
  );
}
