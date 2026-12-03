import { memo, useCallback, useState } from 'react';
import { Film } from 'lucide-react';
import { getPosterUrl } from '../utils/helpers';

/**
 * A movie poster that never breaks the layout.
 *
 * - Uses the OMDb `Poster` URL directly.
 * - Lazy-loads by default (`loading="lazy"` + `decoding="async"`).
 *   Pass `eager` for images that are visible straight away (the hero).
 * - Keeps a fixed 2:3 aspect ratio, so nothing jumps while images load.
 * - Shows a styled placeholder when the poster is "N/A", missing, or fails
 *   to load.
 */
function Poster({ src, title, eager = false }) {
  const url = getPosterUrl(src);
  const [loadedUrl, setLoadedUrl] = useState(null);
  const [failedUrl, setFailedUrl] = useState(null);

  // An image served from the browser cache may already be complete on mount.
  const checkAlreadyLoaded = useCallback(
    (image) => {
      if (image?.complete && image.naturalWidth > 0) setLoadedUrl(url);
    },
    [url],
  );

  const showPlaceholder = !url || failedUrl === url;
  const isLoaded = loadedUrl === url;

  if (showPlaceholder) {
    return (
      <div className="poster">
        <div className="poster__fallback" role="img" aria-label={`No poster available for ${title}`}>
          <Film className="poster__fallback-icon" aria-hidden="true" />
          <span className="poster__fallback-title">{title}</span>
          <span className="poster__fallback-note">Poster unavailable</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`poster ${isLoaded ? '' : 'poster--loading'}`}>
      {/* `loading` must come before `src` so the browser knows to wait. */}
      <img
        ref={checkAlreadyLoaded}
        className={`poster__image ${isLoaded ? 'is-loaded' : ''}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        src={url}
        alt={`${title} poster`}
        width={300}
        height={450}
        onLoad={() => setLoadedUrl(url)}
        onError={() => setFailedUrl(url)}
      />
    </div>
  );
}

export default memo(Poster);
