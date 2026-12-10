'use client';

import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapRegistered, gsap, GSAP_EASE, prefersReducedMotion } from '../../lib/gsapSystem';
import { useAccessibility } from '../../context/AccessibilityContext';
import { SectionBadge } from '../ui/SectionBadge';
import {
  CurvedWaveDivider,
  EditorialButtonLink,
  HandwrittenAnnotation,
} from '../ui/FootingPrimitives';
import { HeroJournalIllustration } from './HeroJournalIllustration';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { settings } = useAccessibility();

  useGSAP(
    () => {
      if (!heroRef.current || prefersReducedMotion(settings.reducedMotion)) return;
      ensureGsapRegistered();
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: GSAP_EASE.editorial,
        clearProps: 'opacity,transform',
      });
    },
    { scope: heroRef, dependencies: [settings.reducedMotion] }
  );

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#F3D86B] dark:bg-[#10182C] text-[#17233D] dark:text-[#FFFDF8]"
    >
      {/* Footing-Inspired Warm Yellow & Cream Organic Curves + Hand-Drawn Circular Loops */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="hidden dark:hidden md:block absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full border-[26px] border-[#FFFDF8]/65" />
        <div className="hidden dark:hidden md:block absolute top-16 -right-28 w-[380px] h-[380px] rounded-full border-[24px] border-[#ECA5B5]/70" />
        <div className="hidden sm:block absolute bottom-0 inset-x-0 h-44 bg-[#E7CB62]/70 dark:bg-[#536FD9]/10 rounded-t-[100%]" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column (52%) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger">
              <SectionBadge index="01" label="The Personal Learning Journal" variant="highlight" />
            </div>

            <h1 className="hero-stagger font-display font-bold tracking-[-0.03em] leading-[1.02] text-[clamp(2.55rem,5.4vw,4.55rem)]">
              Not every mind learns the same way. Neither should{' '}
              <span className="inline-block px-3 py-0.5 rounded-xl bg-[#FFFDF8] text-[#17233D] -rotate-1 border border-[#17233D]/15 shadow-sm">
                education.
              </span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg lg:text-[19px] text-[#17233D]/85 dark:text-[#C2CDE0] max-w-xl leading-relaxed">
              An intelligent learning ecosystem that understands individual reading patterns, adapts to personal needs, and makes every lesson more accessible.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-1">
              <EditorialButtonLink href="/student" variant="primary" size="lg" withArrowBadge>
                Start Learning
              </EditorialButtonLink>
              <EditorialButtonLink href="/research" variant="outline" size="lg">
                Explore the Science
              </EditorialButtonLink>
            </div>

            <div className="hero-stagger pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#17233D]/80 dark:text-[#B6C2DC]">
              <HandwrittenAnnotation arrow="right" className="text-[#17233D] dark:text-[#E7CB62]">
                Made for your learning style.
              </HandwrittenAnnotation>
              <span className="hidden sm:inline opacity-40">•</span>
              <span>CLEAR 4,724 Passages</span>
              <span className="opacity-40">•</span>
              <span>SHAP Explainability</span>
              <span className="opacity-40">•</span>
              <span>WCAG 2.2 AA</span>
            </div>
          </div>

          {/* Right Layered Desk & Open Learning Journal (48%) */}
          <div className="lg:col-span-6">
            <HeroJournalIllustration />
          </div>
        </div>
      </div>

      {/* Organic Wave Into Section 2 Pale Blue Ground */}
      <CurvedWaveDivider fillClassName="text-[#DDE7F5] dark:text-[#16223C]" />
    </section>
  );
};
