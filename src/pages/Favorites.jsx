import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import MovieGrid from '../components/MovieGrid';
import { useFavorites } from '../hooks/useFavorites';

export default function Favorites() {
  const { favorites, favoriteCount, clearFavorites } = useFavorites();

  return (
    <div className="container">
      <div className="page-header">
        <div className="page-header__row">
          <div>
            <h1 className="page-header__title">My Favorites</h1>
            <p className="page-header__subtitle">
              {favoriteCount === 0
                ? 'Your personal watchlist is currently empty.'
                : `You have ${favoriteCount} saved ${
                    favoriteCount === 1 ? 'movie' : 'movies'
                  }. Click the heart icon on any card to remove it.`}
            </p>
          </div>

          {favoriteCount > 0 && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={clearFavorites}
            >
              <Trash2 size={17} />
              Clear All Favorites
            </button>
          )}
        </div>
      </div>

      <section className="section" aria-label="Favorite movies">
        {favoriteCount === 0 ? (
          <div className="state-card">
            <div className="state-card__icon">
              <Heart size={30} />
            </div>
            <h2 className="state-card__title">No Favorite Movies Yet</h2>
            <p className="state-card__desc">
              Explore popular titles or search for your all-time classics, and
              tap the heart icon to save them here.
            </p>
            <Link to="/" className="btn btn--primary">
              Discover Movies
            </Link>
          </div>
        ) : (
          <MovieGrid movies={favorites} />
        )}
      </section>
    </div>
  );
}
