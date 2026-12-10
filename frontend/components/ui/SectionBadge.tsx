'use client';

import React from 'react';

interface SectionBadgeProps {
  index?: string;
  label: string;
  variant?: 'light' | 'dark' | 'blue' | 'highlight' | 'pink';
}

export const SectionBadge: React.FC<SectionBadgeProps> = ({
  index,
  label,
  variant = 'light',
}) => {
  const styles: Record<NonNullable<SectionBadgeProps['variant']>, string> = {
    light:
      'bg-[#FFFDF8] border-[#17233D]/15 text-[#17233D] dark:bg-[#202F4F] dark:border-white/15 dark:text-[#FFFDF8]',
    dark: 'bg-white/10 border-white/20 text-[#E7CB62]',
    blue: 'bg-[#FFFDF8] border-[#17233D]/15 text-[#3248A3] dark:bg-[#1D2C4D] dark:border-white/15 dark:text-[#DDE7F5]',
    highlight: 'bg-[#FFFDF8] border-[#17233D]/20 text-[#17233D]',
    pink: 'bg-[#ECA5B5] border-[#17233D]/20 text-[#17233D]',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-bold tracking-[0.12em] uppercase shadow-sm ${styles[variant]}`}
    >
      {index && (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E7CB62] text-[#17233D] font-mono text-[10px] font-extrabold">
          {index}
        </span>
      )}
      <span>{label}</span>
    </span>
  );
};
