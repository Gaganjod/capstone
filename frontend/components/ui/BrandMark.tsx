'use client';

import React from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'default' | 'light' | 'dark';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-9 h-9',
  variant = 'default',
}) => {
  const slipFill = variant === 'dark' ? '#ECA5B5' : '#ECA5B5';
  const strokeColor = '#17233D';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Tilted Pink Paper Slip Base (Teacher's Desk Identity) */}
      <rect
        x="4"
        y="6"
        width="30"
        height="30"
        rx="8"
        transform="rotate(-4 19 21)"
        fill={slipFill}
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      {/* Open Learning Journal Pages */}
      <path
        d="M11 16.5C15 15.2 18.2 16.8 20 19.8V29.5C17.8 27 14.5 26 11 26.8V16.5Z"
        fill="#FFFDF8"
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M29 16.5C25 15.2 21.8 16.8 20 19.8V29.5C22.2 27 25.5 26 29 26.8V16.5Z"
        fill="#DDE7F5"
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Adaptive Pathway Arch + Neural Marker Node */}
      <path
        d="M14 13.5C16.8 9.2 23.2 9.2 26 13.5"
        stroke="#17233D"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="20" cy="10.2" r="2.6" fill="#E7CB62" stroke="#17233D" strokeWidth="1.3" />
      <circle cx="14" cy="13.5" r="1.6" fill="#536FD9" />
      <circle cx="26" cy="13.5" r="1.6" fill="#34785B" />
    </svg>
  );
};

interface BrandWordmarkProps {
  theme?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  theme = 'light',
  compact = false,
}) => {
  const isDark = theme === 'dark';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <BrandMark className={compact ? 'w-8 h-8' : 'w-9 h-9'} variant={theme === 'dark' ? 'dark' : 'default'} />
      <span className="leading-none">
        <span
          className={`font-display font-bold tracking-tight ${
            compact ? 'text-base' : 'text-[19px]'
          } ${isDark ? 'text-[#FFFDF8]' : 'text-[#17233D] dark:text-[#FFFDF8]'}`}
        >
          AdaptLearn{' '}
          <span
            className={`inline-block px-1.5 py-0.5 rounded-md text-xs font-bold align-middle ${
              isDark
                ? 'bg-[#E7CB62] text-[#17233D]'
                : 'bg-[#536FD9] text-white'
            }`}
          >
            AI
          </span>
        </span>
      </span>
    </span>
  );
};
