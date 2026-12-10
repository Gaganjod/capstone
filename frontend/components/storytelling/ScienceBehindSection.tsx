'use client';

import React, { useState } from 'react';
import { SectionBadge } from '../ui/SectionBadge';
import { SHAPVisualizer } from '../SHAPVisualizer';
import { CurvedWaveDivider, HandwrittenAnnotation } from '../ui/FootingPrimitives';

const ARCHETYPES = {
  audioHeavy: {
    label: 'High Audio Benefit (+32%)',
    modality: 'AUDIO_TEXT',
    difficulty: 'MEDIUM',
    confidence: 0.91,
    explanation: {
      whatWasRecommended: 'Audio + Text (Bimodal) at MEDIUM difficulty',
      whyRecommended:
        'Observed bimodal audio comprehension (88%) exceeds text-only comprehension (56%) by +32%, while 7.4s response latency indicates bimodal audio relieves decoding load.',
      SHAPValues: {
        audioPerformance: 0.38,
        readingAccuracy: 0.27,
        averageResponseTime: 0.17,
        textPerformance: -0.11,
        comprehensionScore: 0.07,
      },
      observedData: {
        readingAccuracy: 66,
        audioPerformance: 88,
        textPerformance: 56,
        responseTimeMs: 7400,
        comprehension: 76,
      },
      shapAvailable: true,
    },
  },
  highlighted: {
    label: 'Balanced Reader (+11%)',
    modality: 'HIGHLIGHTED_TEXT',
    difficulty: 'MEDIUM',
    confidence: 0.84,
    explanation: {
      whatWasRecommended: 'Highlighted Text at MEDIUM difficulty',
      whyRecommended:
        'Moderate +11% audio difference alongside steady reading accuracy (77%) aligns with synchronized visual word and line highlighting.',
      SHAPValues: {
        readingAccuracy: 0.34,
        audioPerformance: 0.21,
        comprehensionScore: 0.2,
        averageResponseTime: -0.14,
        errorRate: -0.11,
      },
      observedData: {
        readingAccuracy: 77,
        audioPerformance: 83,
        textPerformance: 72,
        responseTimeMs: 5200,
        comprehension: 80,
      },
      shapAvailable: true,
    },
  },
  fluent: {
    label: 'Fluent Independent (90%)',
    modality: 'TEXT',
    difficulty: 'HARD',
    confidence: 0.89,
    explanation: {
      whatWasRecommended: 'Independent Text at HARD difficulty',
      whyRecommended:
        'High reading accuracy (90%) and brisk latency (3.9s) with minimal audio delta (+2%) support higher challenge passages independently.',
      SHAPValues: {
        readingAccuracy: 0.42,
        comprehensionScore: 0.28,
        averageResponseTime: -0.16,
        textPerformance: 0.1,
        errorRate: -0.04,
      },
      observedData: {
        readingAccuracy: 90,
        audioPerformance: 91,
        textPerformance: 89,
        responseTimeMs: 3900,
        comprehension: 92,
      },
      shapAvailable: true,
    },
  },
} as const;

export const ScienceBehindSection: React.FC = () => {
  const [selected, setSelected] = useState<'audioHeavy' | 'highlighted' | 'fluent'>('audioHeavy');
  const active = ARCHETYPES[selected];

  return (
    <>
      <div className="ground-blue">
        <CurvedWaveDivider fillClassName="text-[#17233D] dark:text-[#10182C]" />
      </div>
      <section className="ground-ink py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <SectionBadge index="06" label="Explainable AI" variant="dark" />
            <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
              Intelligent recommendations.{' '}
              <span className="text-[#E7CB62]">Understandable reasons.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#C2CDE0] leading-relaxed">
              Every recommendation runs exact per-class SHAP TreeExplainer over XGBoost decision paths—exposing how observable accuracy, audio benefit, and latency contributed without inventing clinical claims.
            </p>
            <HandwrittenAnnotation arrow="down" className="text-[#ECA5B5]">
              Here&apos;s why the model picked Audio + Text
            </HandwrittenAnnotation>

            <div className="space-y-2.5 pt-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#9AA9C7] block">
                Inspect Sample Learner Archetypes
              </span>
              {(Object.keys(ARCHETYPES) as Array<keyof typeof ARCHETYPES>).map((k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setSelected(k)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all ${
                    selected === k
                      ? 'bg-[#E7CB62] text-[#17233D] border-[#E7CB62] shadow-paper'
                      : 'bg-white/5 text-[#FFFDF8] border-white/15 hover:border-[#ECA5B5]'
                  }`}
                >
                  <span>{ARCHETYPES[k].label}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    {ARCHETYPES[k].modality.replace('_', '+')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <SHAPVisualizer
              modality={active.modality}
              difficulty={active.difficulty}
              confidence={active.confidence}
              explanation={active.explanation}
            />
          </div>
        </div>
      </section>
      <div className="ground-ink">
        <CurvedWaveDivider fillClassName="text-[#F7F3E9] dark:text-[#10182C]" />
      </div>
    </>
  );
};
