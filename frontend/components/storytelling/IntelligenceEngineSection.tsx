'use client';

import React, { useState } from 'react';
import {
  Activity,
  Brain,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SectionBadge } from '../ui/SectionBadge';
import { Reveal } from '../motion/Reveal';
import { HandwrittenAnnotation, MessageSlip } from '../ui/FootingPrimitives';

const STAGES = [
  {
    code: '01',
    name: 'ASSESS',
    title: 'Evaluate baseline reading & fluency',
    metric: 'Screener + Latency',
    summary:
      'Collects initial reading accuracy, comprehension accuracy, response timing, and error rate through a low-stress onboarding assessment.',
    detail: 'Stored safely as observable telemetry in MongoDB assessments—never framed as a clinical test.',
    icon: Activity,
  },
  {
    code: '02',
    name: 'UNDERSTAND',
    title: 'Maintain a dynamic learner profile',
    metric: 'EMA State (alpha=0.25)',
    summary:
      'Tracks longitudinal audio vs. text comprehension differential so each session adjusts smoothly without jarring volatility.',
    detail: 'Separates audio-assisted performance from unassisted decoding speed.',
    icon: TrendingUp,
  },
  {
    code: '03',
    name: 'PREDICT',
    title: 'Score readability & optimal modality',
    metric: 'XGBoost + CLEAR',
    summary:
      'Estimates passage readability via Model A (4,724 CLEAR passages) while predicting Audio+Text, Highlighted Text, or Text-Only fit.',
    detail: 'Attaches per-class SHAP TreeExplainer values to expose exact drivers.',
    icon: Brain,
  },
  {
    code: '04',
    name: 'ADAPT',
    title: 'Shape the distraction-free Reading Studio',
    metric: 'Difficulty & Pacing',
    summary:
      'Applies recommended typography spacing, page tinting, synchronized narration speed, and simplified explanations automatically.',
    detail: 'Learners always keep manual control via the Accessibility panel.',
    icon: Sliders,
  },
  {
    code: '05',
    name: 'IMPROVE',
    title: 'Verify outcomes across cycles',
    metric: 'Model D + Cohort Diff',
    summary:
      'Evaluates next-session accuracy deltas and compares ML_ADAPTIVE against RULE_BASED and NON_ADAPTIVE baselines.',
    detail: 'Only consented sessions join longitudinal research comparisons.',
    icon: Sparkles,
  },
] as const;

export const IntelligenceEngineSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STAGES[activeIdx];
  const Icon = current.icon;

  return (
    <section className="ground-white py-20 lg:py-28 border-b border-[#E5DEC9] dark:border-[#2C3D63]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <SectionBadge index="04" label="The Adaptive Loop" variant="light" />
            <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
              Understand the learner. Adapt the experience.
            </h2>
          </div>
          <HandwrittenAnnotation arrow="left" className="text-[#536FD9] dark:text-[#E7CB62]">
            Take a closer look at each step
          </HandwrittenAnnotation>
        </div>

        {/* Connected 5-Step Interactive Journal Rail */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {STAGES.map((stage, i) => {
            const StIcon = stage.icon;
            const active = activeIdx === i;
            return (
              <button
                type="button"
                key={stage.code}
                onClick={() => setActiveIdx(i)}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-[#17233D] text-[#FFFDF8] border-[#17233D] dark:bg-[#FFFDF8] dark:text-[#17233D] shadow-paper -translate-y-1'
                    : 'bg-[#F7F3E9] dark:bg-[#10182C] border-[#DDD4BF] dark:border-[#2C3D63] hover:border-[#536FD9]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                      active
                        ? 'bg-[#E7CB62] text-[#17233D]'
                        : 'bg-[#FFFDF8] dark:bg-[#17233D] text-[#495674] dark:text-[#C2CDE0]'
                    }`}
                  >
                    {stage.code}
                  </span>
                  <StIcon className={`w-4 h-4 ${active ? 'text-[#E7CB62] dark:text-[#536FD9]' : 'text-[#536FD9]'}`} />
                </div>
                <div>
                  <div className="font-display font-bold text-base tracking-tight">{stage.name}</div>
                  <div className="text-xs opacity-80 mt-0.5 line-clamp-2">{stage.title}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detailed Desk Sheet + Pink Slip */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 paper-card p-7 sm:p-9 flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] dark:border-[#2C3D63] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#DDE7F5] dark:bg-[#202F4F] text-[#17233D] dark:text-[#FFFDF8] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#536FD9]" />
                </div>
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#536FD9]">
                    Stage {current.code} · {current.name}
                  </span>
                  <h3 className="font-display text-2xl font-bold">{current.title}</h3>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#E7CB62] text-[#17233D] text-xs font-bold">
                {current.metric}
              </span>
            </div>

            <p className="text-base sm:text-lg text-[#17233D] dark:text-[#FFFDF8] leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="lg:col-span-4 flex">
            <MessageSlip
              tone="blue"
              title="Architecture Guarantee"
              subtitle={`Active in Stage ${current.code}`}
              note={current.detail}
              className="w-full flex flex-col justify-between"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
};
