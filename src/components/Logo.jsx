import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Cine-Stream home">
      <span className="logo-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M6 4.2v9.6l8-4.8-8-4.8z" fill="white" />
        </svg>
      </span>
      <span className="logo-word">
        CINE<span>-STREAM</span>
      </span>
    </Link>
  );
}
