import { useEffect, useState } from 'react';
import { getInitials } from '../utils.js';

// GitHub owner avatar with an initials underlay, so cards never show an empty box
// while the image loads or if it fails.
export default function Avatar({ src, name, className = 'h-11 w-11', textClassName = 'text-sm' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = typeof src === 'string' && src.trim() !== '' && !failed;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas font-bold text-muted ${className} ${textClassName}`}
    >
      <span>{getInitials(name)}</span>
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
    </span>
  );
}
