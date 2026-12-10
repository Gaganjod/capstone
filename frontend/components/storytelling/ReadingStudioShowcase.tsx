'use client';

import React, { useState } from 'react';
import { Volume2, Eye, Sparkles } from 'lucide-react';
import { SectionBadge } from '../ui/SectionBadge';
import { Reveal } from '../motion/Reveal';
import { EditorialButtonLink, HighlightedPhrase } from '../ui/FootingPrimitives';

export const ReadingStudioShowcase: React.FC = () => {
  const [mode, setMode] = useState<'TEXT' | 'AUDIO' | 'HIGHLIGHTED'>('AUDIO');
  const [tint, setTint] = useState<'cream' | 'sage' | 'blue' | 'night'>('cream');
  const [font, setFont] = useState<'Lexend' | 'OpenDyslexic'>('Lexend');
  const [lineFocus, setLineFocus] = useState(true);

  const tintStyles: Record<string, string> = {
    cream: 'bg-[#FFFDF8] text-[#17233D] border-[#DDD4BF]',
    sage: 'bg-[#EEF6F0] text-[#162C20] border-[#B6CFBB]',
    blue: 'bg-[#EAF1FA] text-[#17233D] border-[#BACCE6]',
    night: 'bg-[#10182C] text-[#FFFDF8] border-[#2C3D63]',
  };

  const speakPreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      'Deep beneath sunlit waves lies the twilight zone, where organisms produce soft natural light.'
    );
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  return (
    <section className="ground-blue py-20 lg:py-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* SECTION 5 & 6 HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <SectionBadge index="05" label="Multimodal & Reading Studio" variant="blue" />
            <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
              Three learning modes, shaped in a{' '}
              <HighlightedPhrase>quiet studio.</HighlightedPhrase>
            </h2>
            <p className="text-sm sm:text-base text-[#38496B] dark:text-[#C6D5EE] max-w-xl">
              Switch between Text-Only, Audio + Text narration, and Highlighted Tracking—plus font face, paper tint, and focus bands tailored to every reader.
            </p>
          </div>

          <EditorialButtonLink href="/student/learn/lesson-1" variant="primary" size="lg" withArrowBadge>
            Open Reading Studio
          </EditorialButtonLink>
        </div>

        {/* 3 Multimodal Modes Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {([
            {
              id: 'TEXT',
              badge: 'Focused Text',
              title: 'Crisp Typography',
              desc: 'Adjustable Lexend or OpenDyslexic spacing with clean warm-cream or sage tints.',
            },
            {
              id: 'AUDIO',
              badge: 'Audio + Text',
              title: 'Synchronized Narration',
              desc: 'Pace-controlled speech playback paired with live word-level spotlighting.',
            },
            {
              id: 'HIGHLIGHTED',
              badge: 'Highlighted Text',
              title: 'Guided Visual Focus',
              desc: 'Highlighter markers and line focus rules reduce vertical line-skipping.',
            },
          ] as const).map((card) => {
            const active = mode === card.id;
            return (
              <button
                type="button"
                key={card.id}
                onClick={() => setMode(card.id)}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  active
                    ? 'bg-[#17233D] text-[#FFFDF8] border-[#17233D] dark:bg-[#FFFDF8] dark:text-[#17233D] shadow-paper'
                    : 'bg-[#FFFDF8] dark:bg-[#17233D] text-[#17233D] dark:text-[#FFFDF8] border-[#DDD4BF] dark:border-[#2C3D63]'
                }`}
              >
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${
                    active ? 'bg-[#E7CB62] text-[#17233D]' : 'bg-[#DDE7F5] dark:bg-[#202F4F]'
                  }`}
                >
                  {card.badge}
                </span>
                <div className="font-display font-bold text-lg">{card.title}</div>
                <p className="text-xs opacity-80 mt-1 leading-relaxed">{card.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Interactive Legal-Pad Reading Studio Preview */}
        <Reveal>
          <div className="paper-card p-6 sm:p-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#DDD4BF] dark:border-[#2C3D63]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#495674] dark:text-[#C2CDE0]">
                <Sparkles className="w-4 h-4 text-[#536FD9]" />
                <span>Live Interactive Studio Preview</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFont(font === 'Lexend' ? 'OpenDyslexic' : 'Lexend')}
                  className="px-3 py-1.5 rounded-full bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-bold"
                >
                  Font: {font}
                </button>

                <button
                  type="button"
                  onClick={() => setLineFocus((f) => !f)}
                  className={`px-3 py-1.5 rounded-full border font-bold inline-flex items-center gap-1.5 ${
                    lineFocus
                      ? 'bg-[#536FD9] text-white border-[#536FD9]'
                      : 'border-[#DDD4BF] dark:border-[#2C3D63]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Line Focus
                </button>

                <div className="flex items-center gap-1.5 pl-1" role="group" aria-label="Reading page tint presets">
                  {([
                    { id: 'cream', swatch: 'bg-[#FFFDF8]', label: 'Cream' },
                    { id: 'sage', swatch: 'bg-[#B6CFBB]', label: 'Sage' },
                    { id: 'blue', swatch: 'bg-[#DDE7F5]', label: 'Blue' },
                    { id: 'night', swatch: 'bg-[#10182C]', label: 'Night' },
                  ] as const).map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setTint(t.id)}
                      aria-label={`${t.label} page tint`}
                      className={`w-6 h-6 rounded-full border ${t.swatch} ${
                        tint === t.id ? 'ring-2 ring-[#536FD9] scale-110' : 'border-[#17233D]/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-7 sm:p-10 transition-colors ${tintStyles[tint]} ${
                font === 'OpenDyslexic' ? 'font-opendyslexic' : 'font-lexend'
              }`}
            >
              <div className="max-w-[66ch] mx-auto space-y-5 leading-[1.9] tracking-[0.03em]">
                <p className={lineFocus ? 'opacity-45 transition-opacity' : ''}>
                  Sunlight reaches only the upper layer of the ocean, warming surface waters where drifting plankton form the base of marine ecosystems.
                </p>
                <p className="text-lg sm:text-xl font-medium">
                  Deep beneath sunlit waves lies the{' '}
                  <span className={mode !== 'TEXT' ? 'karaoke-active-word' : 'font-semibold'}>
                    twilight zone,
                  </span>{' '}
                  where organisms generate soft natural light through safe chemical reactions.
                </p>
                <p className={lineFocus ? 'opacity-45 transition-opacity' : ''}>
                  Comfortable spacing, tinted paper, and spoken rhythm let learners absorb ideas calmly without fighting visual clutter.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={speakPreview}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E7CB62] hover:bg-[#DFBE44] text-[#17233D] font-bold transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  Listen to Passage
                </button>
                <span className="text-[#495674] dark:text-[#C2CDE0]">
                  Active mode: <strong>{mode}</strong> · Speech playback on device
                </span>
              </div>
              <span className="font-kalam text-base text-[#536FD9] dark:text-[#E7CB62]">
                Personalized for reading comfort
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
