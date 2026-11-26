import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container" style={{ paddingTop: '120px' }}>
      <div className="state-card">
        <div className="state-card__icon">
          <Film size={30} />
        </div>
        <h1 className="state-card__title">404 — Page Not Found</h1>
        <p className="state-card__desc">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn--primary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
