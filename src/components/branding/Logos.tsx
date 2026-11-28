'use client';

import React, { useId } from 'react';

export function ClinicLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Klinik Tangguh Karhutla Logo"
    >
      <path
        d="M20 3L34 8.5V19.5C34 27.8 27.9 34.4 20 37C12.1 34.4 6 27.8 6 19.5V8.5L20 3Z"
        fill="#025aab"
        fillOpacity="0.22"
        stroke="#3d4ee8"
        strokeWidth="1.8"
      />
      <path
        d="M11 17.5L20 11L29 17.5"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="18.2" y="16.8" width="3.6" height="10.4" rx="0.8" fill="#3d4ee8" />
      <rect x="14.8" y="20.2" width="10.4" height="3.6" rx="0.8" fill="#3d4ee8" />
      <path
        d="M13 30.2C15.8 28.9 24.2 28.9 27 30.2"
        stroke="#94A3B8"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WAMonogram({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="WA Monogram"
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="7"
        fill="#0B1724"
        stroke="#3d4ee8"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />
      <path
        d="M7.5 11.5L11.2 24.5L15 14.5L18.8 24.5L22.5 11.5"
        stroke="#F8FAFC"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.8 24.5L25.6 11.5L29.2 24.5M23.1 20.6H27.9"
        stroke="#3d4ee8"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AntigravityLogo({ className = 'w-4 h-4' }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Antigravity Logo"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="32%" stopColor="#34A853" />
          <stop offset="56%" stopColor="#FBBC05" />
          <stop offset="76%" stopColor="#EA4335" />
          <stop offset="100%" stopColor="#4285F4" />
        </linearGradient>
      </defs>
      <path
        d="M4.5 27.5C7.6 17.8 11.2 4.5 16 4.5C20.8 4.5 24.4 17.8 27.5 27.5C25.2 27.5 23.4 26.8 22.1 24.5C20.7 21.8 18.8 19.2 16 19.2C13.2 19.2 11.3 21.8 9.9 24.5C8.6 26.8 6.8 27.5 4.5 27.5Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}
