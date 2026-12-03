import { Link } from 'react-router-dom';
import { Clapperboard } from 'lucide-react';

/** The Cine-Stream logo (links to the home page). */
export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Cine-Stream — home">
      <span className="brand__mark">
        <Clapperboard aria-hidden="true" />
      </span>
      <span className="brand__name">
        Cine<span>-Stream</span>
      </span>
    </Link>
  );
}
