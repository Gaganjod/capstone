'use client';

import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion } from '../../lib/gsapSystem';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Volume2, Sparkles, TrendingUp, BookOpen } from 'lucide-react';

export const HeroJournalIllustration: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const { settings } = useAccessibility();
  const [activePhraseIdx, setActivePhraseIdx] = useState(0);

  const samplePhrases = [
    { word: 'rhythmic', note: 'Highlighted chunking lowers eye-skip errors' },
    { word: 'multisensory', note: 'Paired audio + visual tracking steadies fluency' },
    { word: 'explainable', note: 'SHAP attributes every recommendation to telemetry' },
  ];

  useGSAP(
    () => {
      if (!sceneRef.current || prefersReducedMotion(settings.reducedMotion)) return;

      const cards = sceneRef.current.querySelectorAll('.journal-float-layer');
      gsap.from(cards, {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const el = sceneRef.current!;
        const onMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          gsap.to('.parallax-slow', { x: nx * 14, y: ny * 10, duration: 0.65, ease: 'power2.out' });
          gsap.to('.parallax-fast', { x: nx * -18, y: ny * -12, duration: 0.65, ease: 'power2.out' });
        };
        el.addEventListener('mousemove', onMove);
        return () => el.removeEventListener('mousemove', onMove);
      });

      return () => mm.revert();
    },
    { scope: sceneRef, dependencies: [settings.reducedMotion] }
  );

  return (
    <div ref={sceneRef} className="relative w-full max-w-xl mx-auto py-4">
      {/* Subtle Paper Sheet Backdrop Stack */}
      <div
        className="hidden sm:block absolute inset-x-4 top-6 bottom-6 rounded-[2rem] bg-[#FFFDF8]/70 dark:bg-[#17233D]/70 border border-[#17233D]/12 dark:border-white/15 rotate-2 shadow-paper pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative space-y-4">
        {/* Main Open Learning Journal Spread */}
        <div className="journal-float-layer parallax-slow bg-[#FFFDF8] dark:bg-[#17233D] rounded-[2rem] border-[1.5px] border-[#17233D]/18 dark:border-[#2C3D63] shadow-note overflow-hidden">
          {/* Journal Top Binding / Margin Header */}
          <div className="px-6 py-3.5 bg-[#DDE7F5] dark:bg-[#202F4F] border-b border-[#17233D]/12 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#17233D] dark:text-[#FFFDF8]">
              <BookOpen className="w-4 h-4 text-[#536FD9]" />
              <span>Learning Journal · Guided Passage</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFFDF8] dark:bg-[#10182C] text-[10px] font-bold text-[#17233D] dark:text-[#FFFDF8]">
              CLEAR Level: Balanced
            </span>
          </div>

          <div className="p-6 sm:p-7 space-y-5 relative">
            {/* Faint notebook margin line */}
            <div className="font-lexend text-base sm:text-lg leading-[1.8] text-[#17233D] dark:text-[#FFFDF8]">
              Deep ocean currents move like{' '}
              <button
                type="button"
                onClick={() => setActivePhraseIdx(0)}
                className={`inline px-1.5 rounded font-bold transition-colors ${
                  activePhraseIdx === 0
                    ? 'bg-[#E7CB62] text-[#17233D] ring-2 ring-[#536FD9]'
                    : 'bg-[#E7CB62]/45 text-[#17233D]'
                }`}
              >
                {samplePhrases[0].word}
              </button>{' '}
              rivers beneath the waves, carrying warm water through{' '}
              <button
                type="button"
                onClick={() => setActivePhraseIdx(1)}
                className={`inline px-1.5 rounded font-bold transition-colors ${
                  activePhraseIdx === 1
                    ? 'bg-[#E7CB62] text-[#17233D] ring-2 ring-[#536FD9]'
                    : 'bg-[#DDE7F5] dark:bg-[#2C3D63] text-[#17233D] dark:text-[#FFFDF8]'
                }`}
              >
                {samplePhrases[1].word}
              </button>{' '}
              channels shaped by{' '}
              <button
                type="button"
                onClick={() => setActivePhraseIdx(2)}
                className={`inline px-1.5 rounded font-bold transition-colors ${
                  activePhraseIdx === 2
                    ? 'bg-[#E7CB62] text-[#17233D] ring-2 ring-[#536FD9]'
                    : 'bg-[#ECA5B5]/55 text-[#17233D]'
                }`}
              >
                {samplePhrases[2].word}
              </button>{' '}
              pathways.
            </div>

            {/* Interactive Micro Insight Footnote */}
            <div className="pt-4 border-t border-[#E0D9C8] dark:border-[#2C3D63] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#495674] dark:text-[#C2CDE0]">
                <Volume2 className="w-4 h-4 text-[#536FD9] shrink-0" />
                <span>{samplePhrases[activePhraseIdx].note}</span>
              </div>
              <span className="font-kalam text-base text-[#3248A3] dark:text-[#E7CB62] shrink-0">
                Click any highlighted word
              </span>
            </div>
          </div>
        </div>

        {/* Lower Split Desk Notes: Pink Recommendation Slip + Pale Blue Neural Pathway */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
          {/* Tilted Pink Message Slip (Footing Desk Identity) */}
          <div className="journal-float-layer parallax-fast sm:col-span-7 bg-[#ECA5B5] text-[#17233D] rounded-2xl p-5 border border-[#17233D]/18 shadow-note sm:-rotate-1">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFDF8] text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-[#536FD9]" /> Adaptation Note Slip
              </span>
              <span className="text-[11px] font-mono font-bold">SHAP +0.34</span>
            </div>
            <p className="font-display font-bold text-base leading-snug">
              Audio + Highlighted Text Mode
            </p>
            <div className="mt-3 pt-2.5 border-t border-[#17233D]/15 font-kalam text-base leading-tight">
              Audio support boosted passage accuracy while keeping response pace steady.
            </div>
          </div>

          {/* Pale Blue Pathway Progress Mini-Card */}
          <div className="journal-float-layer parallax-slow sm:col-span-5 bg-[#DDE7F5] dark:bg-[#202F4F] text-[#17233D] dark:text-[#FFFDF8] rounded-2xl p-5 border border-[#17233D]/15 dark:border-[#2C3D63] shadow-paper sm:rotate-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Learner Pathway</span>
              <TrendingUp className="w-4 h-4 text-[#34785B] dark:text-[#B6CFBB]" />
            </div>
            {/* Original Minimal SVG Neural Connection Curve */}
            <svg viewBox="0 0 180 56" className="w-full h-14 my-2" aria-hidden="true">
              <path
                d="M12 42 C46 42, 62 18, 92 24 C122 30, 140 12, 168 12"
                fill="none"
                stroke="#536FD9"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="12" cy="42" r="5" fill="#FFFDF8" stroke="#17233D" strokeWidth="2" />
              <circle cx="92" cy="24" r="5" fill="#E7CB62" stroke="#17233D" strokeWidth="2" />
              <circle cx="168" cy="12" r="5" fill="#34785B" stroke="#17233D" strokeWidth="2" />
            </svg>
            <div className="flex items-center justify-between text-[11px] font-semibold opacity-80">
              <span>Assess</span>
              <span>Predict</span>
              <span>Adapt</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
