import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

export function BrandEmblem({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="swpBlueGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E88E5" />
          <stop offset="1" stopColor="#0D2B52" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#swpBlueGrad)" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="13.25" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <path
        d="M24 11V24.5M17.25 17.75H30.75"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M12 30.5C15.8 28.4 20.1 29.2 24 31.8C27.9 29.2 32.2 28.4 36 30.5V36.5C32.2 34.4 27.9 35.2 24 37.8C20.1 35.2 15.8 34.4 12 36.5V30.5Z"
        fill="#EAF3FF"
      />
    </svg>
  );
}

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0D2B52] to-[#1565C0] text-[#EAF3FF] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-8 w-8 mb-2 opacity-80" />
        {fallbackTitle && (
          <span className="px-4 text-center text-xs font-medium leading-snug opacity-85">
            {fallbackTitle}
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
    />
  );
}
