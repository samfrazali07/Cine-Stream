import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import Brand from './Brand';
import SearchBar from './SearchBar';
import useFavorites from '../hooks/useFavorites';
import { MOVIE_SEARCH_INPUT_ID } from '../utils/constants';
import { getMoviesPath } from '../utils/helpers';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/favorites', label: 'My Favorites', showCount: true },
];

export default function Navbar() {
  const { count } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // The Movies page has its own large search bar, so the navbar one steps aside there.
  const isMoviesPage = location.pathname === '/movies';

  // Stronger glass effect once the page is scrolled.
  // (React skips the re-render when the value does not change.)
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mobile menu after navigating.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  // Called by the debounced SearchBar → show the results on the Movies page.
  const handleSearch = useCallback(
    (term) => {
      if (!term) return;
      navigate(getMoviesPath(term), { state: { focusSearch: true } });
    },
    [navigate],
  );

  const handleSearchShortcut = () => {
    if (isMoviesPage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.getElementById(MOVIE_SEARCH_INPUT_ID)?.focus({ preventScroll: true });
    } else {
      navigate('/movies', { state: { focusSearch: true } });
    }
  };

  const renderLinks = (linkClassName) =>
    NAV_LINKS.map(({ to, label, end, showCount }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        className={({ isActive }) => `${linkClassName} ${isActive ? 'is-active' : ''}`}
      >
        {label}
        {showCount && count > 0 && (
          <span className="nav-badge" aria-label={`${count} saved`}>
            {count}
          </span>
        )}
      </NavLink>
    ));

  return (
    <>
      <header className={`navbar ${isScrolled || isMenuOpen ? 'is-scrolled' : ''}`}>
        <div className="container navbar__inner">
          <Brand />

          <nav className="navbar__links" aria-label="Primary">
            {renderLinks('nav-link')}
          </nav>

          <div className="navbar__actions">
            {!isMoviesPage && (
              <div className="navbar__search">
                <SearchBar
                  variant="nav"
                  id="navbar-search"
                  placeholder="Search movies…"
                  onSearch={handleSearch}
                />
              </div>
            )}

            <button
              type="button"
              className={`icon-button navbar__search-shortcut ${isMoviesPage ? 'is-pinned' : ''}`}
              onClick={handleSearchShortcut}
              aria-label="Search movies"
            >
              <Search aria-hidden="true" />
            </button>

            <button
              type="button"
              className="icon-button navbar__menu-toggle"
              onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div id="mobile-menu" className="mobile-menu" hidden={!isMenuOpen}>
          <div className="container mobile-menu__inner">
            {!isMoviesPage && (
              <SearchBar
                variant="nav"
                id="mobile-menu-search"
                placeholder="Search movies…"
                onSearch={handleSearch}
              />
            )}
            <nav className="mobile-menu__links" aria-label="Mobile">
              {renderLinks('mobile-menu__link')}
            </nav>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="navbar__backdrop" onClick={() => setIsMenuOpen(false)} aria-hidden="true" />
      )}
    </>
  );
}
