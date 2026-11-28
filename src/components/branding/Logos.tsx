'use client';

import React from 'react';

export function ClinicLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Klinik Tangguh Karhutla Logo"
    >
      {/* Protective architectural shield */}
      <path
        d="M20 3L34 8.5V19.5C34 27.8 27.9 34.4 20 37C12.1 34.4 6 27.8 6 19.5V8.5L20 3Z"
        fill="#0F766E"
        fillOpacity="0.16"
        stroke="#14B8A6"
        strokeWidth="1.8"
      />
      {/* Tropical pitched roof accent */}
      <path
        d="M11 17.5L20 11L29 17.5"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Clinical cross representing primary healthcare */}
      <rect x="18.2" y="16.8" width="3.6" height="10.4" rx="0.8" fill="#14B8A6" />
      <rect x="14.8" y="20.2" width="10.4" height="3.6" rx="0.8" fill="#14B8A6" />
      {/* Clean air wave arc */}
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
        stroke="#14B8A6"
        strokeOpacity="0.55"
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
        stroke="#14B8A6"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
