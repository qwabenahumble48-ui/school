import { useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';

interface SchoolCrestProps {
  className?: string;
  size?: number;
}

export function SchoolCrest({ className = '', size = 44 }: SchoolCrestProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (schoolConfig.identity.logoUrl && !imgFailed) {
    return (
      <img
        src={schoolConfig.identity.logoUrl}
        alt={`${schoolConfig.identity.name} official logo`}
        style={{ height: size, width: 'auto', maxWidth: size * 1.4 }}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-contain shrink-0 rounded-md ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`${schoolConfig.identity.name} emblem`}
      className={`shrink-0 ${className}`}
    >
      <path
        d="M32 4L8 13V31C8 46.5 18.2 56.8 32 60C45.8 56.8 56 46.5 56 31V13L32 4Z"
        fill="#08265C"
        stroke="#FFC928"
        strokeWidth="3"
      />
      <path
        d="M32 10L14 16.8V30.5C14 42.5 21.8 50.6 32 53.5C42.2 50.6 50 42.5 50 30.5V16.8L32 10Z"
        fill="#08265C"
        stroke="#138A52"
        strokeWidth="1.5"
      />
      <path
        d="M21 26C24.5 24 28.5 24 32 26.5C35.5 24 39.5 24 43 26V40C39.5 38.2 35.5 38.2 32 40.5C28.5 38.2 24.5 38.2 21 40V26Z"
        fill="#FFFFFF"
        stroke="#FFC928"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M32 26.5V40.5" stroke="#08265C" strokeWidth="1.5" />
      <path
        d="M32 13.5L33.9 17.9L38.6 18.4L35.1 21.6L36 26.2L32 24L28 26.2L28.9 21.6L25.4 18.4L30.1 17.9L32 13.5Z"
        fill="#FFC928"
      />
    </svg>
  );
}
