import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel, ...rest }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'LUMEA product visual'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-light-tertiary-container via-light-surface-container-low to-trending-bg text-light-tertiary p-2 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-headline-md opacity-75" aria-hidden="true">
          spa
        </span>
        {(fallbackLabel || alt) && (
          <span className="font-label text-label-sm line-clamp-1 mt-0.5 text-light-on-surface-variant">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
