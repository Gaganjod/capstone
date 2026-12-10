'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

export const HeroFallbackVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full min-h-[380px] flex flex-col items-center justify-center rounded-[1.85rem] bg-[#101328] p-8 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(118,85,232,0.22) 0%, rgba(72,111,232,0.12) 42%, transparent 72%)',
        }}
      />

      <svg
        viewBox="0 0 320 220"
        className="w-64 sm:w-72 relative z-10"
        fill="none"
        aria-label="Open book transforming into interconnected adaptive pathways"
      >
        <g stroke="#486FE8" strokeOpacity="0.45" strokeWidth="1.2">
          <line x1="160" y1="34" x2="112" y2="68" />
          <line x1="160" y1="34" x2="210" y2="64" />
          <line x1="112" y1="68" x2="160" y2="98" />
          <line x1="210" y1="64" x2="160" y2="98" />
        </g>

        <circle cx="160" cy="34" r="5.5" fill="#A6CDB9" />
        <circle cx="112" cy="68" r="4.5" fill="#7655E8" />
        <circle cx="210" cy="64" r="4.5" fill="#486FE8" />

        {/* Transforming paper leaves */}
        <path d="M126 90L148 80L154 96L132 104Z" fill="#A6CDB9" fillOpacity="0.82" />
        <path d="M180 76L204 86L196 102L174 92Z" fill="#7655E8" fillOpacity="0.82" />

        <path
          d="M52 122C88 106 128 114 160 138V192C126 172 86 166 52 178V122Z"
          fill="#F7F5F0"
        />
        <path
          d="M268 122C232 106 192 114 160 138V192C194 172 234 166 268 178V122Z"
          fill="#F7F5F0"
        />
        <path d="M160 138V194" stroke="#7655E8" strokeWidth="3" strokeLinecap="round" />

        <rect x="74" y="138" width="56" height="4" rx="2" fill="#7655E8" fillOpacity="0.7" />
        <rect x="188" y="138" width="56" height="4" rx="2" fill="#486FE8" fillOpacity="0.7" />
      </svg>

      <div className="relative z-10 mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-medium text-[#F7F5F0]/80">
        <Sparkles className="w-3 h-3 text-[#A6CDB9]" />
        <span>Accessible Adaptive Mind View</span>
      </div>
    </div>
  );
};
