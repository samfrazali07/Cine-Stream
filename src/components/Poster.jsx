import { useEffect, useState } from "react";
import { PLACEHOLDER_POSTER, posterUrl } from "../utils/helpers.js";

export default function Poster({ path, title, className = "", size = "w500" }) {
  const [src, setSrc] = useState(() => posterUrl(path, size));

  useEffect(() => {
    setSrc(posterUrl(path, size));
  }, [path, size]);

  return (
    <img
      src={src}
      alt={title ? `${title} poster` : "Movie poster placeholder"}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => {
        if (src !== PLACEHOLDER_POSTER) setSrc(PLACEHOLDER_POSTER);
      }}
    />
  );
}
