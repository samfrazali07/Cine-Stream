import { Link, useLocation } from 'react-router-dom';
import { Compass, Home as HomeIcon } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  const { pathname } = useLocation();

  return (
    <div className="page container not-found">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
      <h1 className="not-found__title">This scene didn’t make the final cut</h1>
      <p className="not-found__text">
        We couldn’t find <code>{pathname}</code>. The page may have moved, or the link might be
        mistyped.
      </p>

      <div className="not-found__actions">
        <Link to="/" className="btn btn--primary btn--lg">
          <HomeIcon aria-hidden="true" />
          Back to Home
        </Link>
        <Link to="/movies" className="btn btn--glass btn--lg">
          <Compass aria-hidden="true" />
          Explore Movies
        </Link>
      </div>
    </div>
  );
}
