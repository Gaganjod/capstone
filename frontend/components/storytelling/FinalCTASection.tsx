'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Keyboard, Eye, Sparkles } from 'lucide-react';
import { SectionBadge } from '../ui/SectionBadge';
import {
  CurvedWaveDivider,
  EditorialButtonLink,
  HandwrittenAnnotation,
  HighlightedPhrase,
  PaperCard,
} from '../ui/FootingPrimitives';

export const FinalCTASection: React.FC = () => {
  return (
    <>
      {/* SECTION 11: ACCESSIBILITY-FIRST FOUNDATION (Pale Blue Ground) */}
      <section className="ground-blue py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <SectionBadge index="10" label="Accessibility First" variant="blue" />
              <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4vw,3.4rem)]">
                Built to meet WCAG 2.2 AA &amp; neurodiverse comfort.
              </h2>
            </div>
            <Link
              href="/accessibility-statement"
              className="text-sm font-bold text-[#3248A3] dark:text-[#E7CB62] underline underline-offset-4"
            >
              Read Full Accessibility Statement
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Eye,
                title: 'Dyslexia-Friendly Typography',
                desc: 'Lexend & optional OpenDyslexic font family, warm cream/sage/blue paper tints, letter/word spacing & line focus.',
              },
              {
                icon: Keyboard,
                title: 'Full Keyboard & Screen Readers',
                desc: 'Semantic HTML landmarks, visible focus outlines, Escape-key closing, and modal focus locking.',
              },
              {
                icon: Sparkles,
                title: 'Motion Restraint Guard',
                desc: 'Zero parallax inside Reading Studio; respects OS prefers-reduced-motion and toolbar reduced-motion toggle.',
              },
              {
                icon: ShieldCheck,
                title: 'Non-Diagnostic Ethics',
                desc: 'Audio stays on device without consent. Models guide instructional format only—never medical diagnosis.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <PaperCard key={item.title} className="space-y-3 p-6">
                  <div className="w-10 h-10 rounded-xl bg-[#E7CB62] text-[#17233D] flex items-center justify-center border border-[#17233D]/15">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">{item.title}</h3>
                  <p className="text-xs text-[#495674] dark:text-[#C2CDE0] leading-relaxed">{item.desc}</p>
                </PaperCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curve into Marker Highlight Ground */}
      <CurvedWaveDivider fillClassName="text-[#E7CB62]" />

      {/* SECTION 12: FINAL EDITORIAL CTA (Marker Highlight Ground) */}
      <section className="ground-highlight py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 text-center space-y-8">
          <div className="flex justify-center">
            <SectionBadge index="11" label="Begin Today" variant="highlight" />
          </div>

          <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(2.5rem,5.5vw,4.6rem)] max-w-4xl mx-auto text-[#17233D]">
            Different minds. Different paths.{' '}
            <HighlightedPhrase className="bg-[#FFFDF8] px-2 rounded">
              Better learning.
            </HighlightedPhrase>
          </h2>

          <p className="text-base sm:text-lg text-[#17233D]/85 max-w-xl mx-auto">
            Step into the dyslexia-first Reading Studio, inspect real SHAP attributions in our research workbench, or launch classroom intelligence as an educator.
          </p>

          <div className="flex justify-center">
            <HandwrittenAnnotation arrow="down" className="text-[#17233D]">
              Your next step.
            </HandwrittenAnnotation>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <EditorialButtonLink href="/student" variant="primary" size="lg" withArrowBadge>
              Start Adaptive Session
            </EditorialButtonLink>
            <EditorialButtonLink
              href="/research"
              variant="outline"
              size="lg"
              className="border-[#17233D] text-[#17233D] hover:bg-[#17233D]/10"
            >
              Inspect ML &amp; SHAP
            </EditorialButtonLink>
          </div>
        </div>
      </section>
    </>
  );
};
