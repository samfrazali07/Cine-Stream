import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { POPULAR_SEARCHES } from '../utils/constants';
import { getMoviesPath } from '../utils/helpers';

/**
 * Quick links to popular searches.
 *  - default: a "Popular Searches" section with numbered tiles (Home page)
 *  - compact: a single row of chips (Movies page), highlighting `activeTerm`
 */
export default function PopularSearches({ compact = false, activeTerm = '' }) {
  if (compact) {
    return (
      <div className="chip-row">
        <span className="chip-row__label" id="popular-chips-label">
          Popular
        </span>
        <ul className="chip-row__list" role="list" aria-labelledby="popular-chips-label">
          {POPULAR_SEARCHES.map((term) => {
            const isActive = term.toLowerCase() === activeTerm.toLowerCase();
            return (
              <li key={term}>
                <Link
                  to={getMoviesPath(term)}
                  className={`chip ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {term}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <section className="popular" aria-labelledby="popular-searches-title">
      <header className="row__header">
        <div>
          <h2 id="popular-searches-title" className="section-title">
            Popular Searches
          </h2>
          <p className="row__description">Jump straight into a collection — every tile runs a live OMDb search.</p>
        </div>
      </header>

      <ul className="popular__grid" role="list">
        {POPULAR_SEARCHES.map((term, index) => (
          <li key={term}>
            <Link to={getMoviesPath(term)} className="search-tile">
              <span className="search-tile__rank" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="search-tile__label">{term}</span>
              <ArrowUpRight className="search-tile__arrow" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
