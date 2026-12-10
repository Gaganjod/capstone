'use client';

import React from 'react';
import { Volume2, Eye, Check, Minus } from 'lucide-react';
import { SectionBadge } from '../ui/SectionBadge';
import { Reveal } from '../motion/Reveal';
import {
  CrossingTickerBand,
  CurvedWaveDivider,
  HandwrittenAnnotation,
  HighlightedPhrase,
  MessageSlip,
  PaperCard,
} from '../ui/FootingPrimitives';

export const ProblemTransformSection: React.FC = () => {
  return (
    <>
      {/* SECTION 2: BRAND INTRODUCTION (Pale Blue Ground) */}
      <section className="ground-blue pt-8 pb-16 sm:pt-12 sm:pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal className="lg:col-span-7 space-y-5">
              <SectionBadge index="02" label="Philosophy" variant="blue" />
              <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.2rem,4.5vw,3.75rem)]">
                Learning is personal. Your learning platform should be{' '}
                <HighlightedPhrase>too.</HighlightedPhrase>
              </h2>
              <p className="text-base sm:text-lg text-[#38496B] dark:text-[#C6D5EE] max-w-2xl leading-relaxed">
                AdaptLearn treats every chapter like a private desk session—pairing transparent XGBoost recommendations with comfortable typography, synchronized narration, and genuine SHAP explanations learners and educators can trust.
              </p>
              <HandwrittenAnnotation arrow="down" className="text-[#3248A3] dark:text-[#E7CB62] pt-1">
                Learning, your way.
              </HandwrittenAnnotation>
            </Reveal>

            <Reveal className="lg:col-span-5" delay={0.12} rotateDeg={1.5}>
              <MessageSlip
                tone="pink"
                title="Personal Learner Note"
                subtitle="Observed across bimodal reading sessions"
                note="“Paired narration + chunked focus kept my place without re-reading paragraphs twice.”"
                author="— Maya L., Grade 6 Pilot Cohort"
                className="lg:rotate-1"
              />
            </Reveal>
          </div>

          <CrossingTickerBand />
        </div>
      </section>

      {/* SECTION 3: THE PROBLEM SPLIT-SCREEN (Warm Paper Ground) */}
      <section className="ground-paper editorial-rule-bg py-20 lg:py-28 border-y border-[#DDD4BF] dark:border-[#2C3D63]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-3xl space-y-4">
            <SectionBadge index="03" label="The Problem & Shift" variant="light" />
            <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
              One learning experience cannot fit every mind.
            </h2>
            <p className="text-sm sm:text-base text-[#495674] dark:text-[#C2CDE0] max-w-2xl leading-relaxed">
              Dense textbooks lock every student into identical line spacing, fixed complexity, and unassisted visual decoding. AdaptLearn measures how modality and difficulty affect comprehension—then reshapes the page respectfully.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {/* Left: Traditional Uniform Print */}
            <Reveal className="lg:col-span-6">
              <PaperCard ruledHeader="Traditional Static Material · Rigid Text Wall" className="h-full flex flex-col justify-between bg-[#F0EBDD] dark:bg-[#17233D]/80 opacity-95">
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl">
                    Dense fixed formatting slows fluent comprehension
                  </h3>
                  <div className="p-4 rounded-xl bg-[#FFFDF8] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-serif text-[13px] leading-[1.32] text-[#495674] dark:text-[#9AA9C7]">
                    In classical hydrology ecosystems atmospheric condensation precipitates intermittently across elevated topographic gradients generating subterranean aquifer recharge whereas rapid surface runoff accelerates sediment displacement into estuaries...
                  </div>
                  <ul className="space-y-2 text-xs text-[#495674] dark:text-[#B6C2DC]">
                    <li className="flex items-center gap-2"><Minus className="w-3.5 h-3.5 text-[#B64C56]" /> Same complexity for every reader regardless of accuracy</li>
                    <li className="flex items-center gap-2"><Minus className="w-3.5 h-3.5 text-[#B64C56]" /> No bimodal narration or word-level rhythm tracking</li>
                    <li className="flex items-center gap-2"><Minus className="w-3.5 h-3.5 text-[#B64C56]" /> Zero explanation when a passage feels overwhelming</li>
                  </ul>
                </div>
              </PaperCard>
            </Reveal>

            {/* Right: AdaptLearn Individualized Experience */}
            <Reveal className="lg:col-span-6" delay={0.12}>
              <PaperCard ruledHeader="AdaptLearn Individualized Desk · Clear & Multimodal" className="h-full flex flex-col justify-between border-[#536FD9]/40">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-xl">
                      Calibrated pacing with Lexend &amp; synchronized audio
                    </h3>
                    <span className="px-2.5 py-1 rounded-full bg-[#E7CB62] text-[#17233D] text-[10px] font-bold">
                      Recommended
                    </span>
                  </div>
                  <div className="p-5 rounded-xl bg-[#FDFBF5] dark:bg-[#10182C] border border-[#536FD9]/30 font-lexend text-base leading-[1.85] tracking-[0.04em] text-[#17233D] dark:text-[#FFFDF8]">
                    Warm ocean currents <span className="karaoke-active-word">carry</span> energy across regions, guiding rainfall patterns cleanly.
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DDE7F5] dark:bg-[#202F4F] text-[#17233D] dark:text-[#FFFDF8]">
                      <Volume2 className="w-3.5 h-3.5 text-[#536FD9]" /> Audio + Text Sync
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B6CFBB]/60 dark:bg-[#2A634A] text-[#17233D] dark:text-[#FFFDF8]">
                      <Eye className="w-3.5 h-3.5 text-[#34785B] dark:text-[#B6CFBB]" /> Line Focus Guide
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECA5B5]/60 text-[#17233D]">
                      <Check className="w-3.5 h-3.5" /> CLEAR Difficulty Tiered
                    </span>
                  </div>
                </div>
              </PaperCard>
            </Reveal>
          </div>
        </div>
      </section>

      <CurvedWaveDivider fillClassName="text-[#FFFDF8] dark:text-[#17233D]" />
    </>
  );
};
