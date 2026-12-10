'use client';

import React, { useState } from 'react';
import { SectionBadge } from '../ui/SectionBadge';
import { EditorialButton, MessageSlip } from '../ui/FootingPrimitives';

const AXES = [
  { label: 'Accuracy', key: 'readingAccuracy' },
  { label: 'Comprehension', key: 'comprehensionScore' },
  { label: 'Audio Gain', key: 'audioPerformance' },
  { label: 'Pace Stability', key: 'paceStability' },
  { label: 'Momentum', key: 'momentum' },
] as const;

export const LearnerProfileSection: React.FC = () => {
  const [state, setState] = useState({
    readingAccuracy: 68,
    comprehensionScore: 74,
    audioPerformance: 86,
    paceStability: 72,
    momentum: 70,
  });

  const applyOutcome = (positive: boolean) => {
    const alpha = 0.25;
    setState((prev) => ({
      readingAccuracy: Math.round((1 - alpha) * prev.readingAccuracy + alpha * (positive ? 94 : 52)),
      comprehensionScore: Math.round((1 - alpha) * prev.comprehensionScore + alpha * (positive ? 92 : 55)),
      audioPerformance: Math.round((1 - alpha) * prev.audioPerformance + alpha * (positive ? 95 : 78)),
      paceStability: Math.round((1 - alpha) * prev.paceStability + alpha * (positive ? 90 : 54)),
      momentum: Math.round((1 - alpha) * prev.momentum + alpha * (positive ? 96 : 48)),
    }));
  };

  const cx = 140;
  const cy = 140;
  const maxR = 96;

  const polygonPoints = AXES.map((axis, i) => {
    const val = state[axis.key] / 100;
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length;
    return `${(cx + Math.cos(angle) * maxR * val).toFixed(1)},${(cy + Math.sin(angle) * maxR * val).toFixed(1)}`;
  }).join(' ');

  return (
    <section className="ground-paper py-20 lg:py-28 border-b border-[#DDD4BF] dark:border-[#2C3D63]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Polar Dynamic Learner Model Journal Card */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md paper-card p-7 sm:p-8 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#495674] dark:text-[#C2CDE0]">
              <span>Dynamic State Vector</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#DDE7F5] dark:bg-[#202F4F] text-[#3248A3] dark:text-[#FFFDF8] font-bold">
                EMA alpha = 0.25
              </span>
            </div>

            <svg
              viewBox="-40 -10 360 300"
              className="w-full max-w-[330px] mx-auto"
              aria-label="Dynamic learner state pentagon diagram"
            >
              {[0.33, 0.66, 1].map((ring) => {
                const pts = AXES.map((_, i) => {
                  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length;
                  return `${(cx + Math.cos(angle) * maxR * ring).toFixed(1)},${(cy + Math.sin(angle) * maxR * ring).toFixed(1)}`;
                }).join(' ');
                return (
                  <polygon
                    key={ring}
                    points={pts}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                );
              })}

              {AXES.map((axis, i) => {
                const angle = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length;
                const x2 = cx + Math.cos(angle) * maxR;
                const y2 = cy + Math.sin(angle) * maxR;
                const lx = cx + Math.cos(angle) * (maxR + 24);
                const ly = cy + Math.sin(angle) * (maxR + 20);
                return (
                  <g key={axis.key}>
                    <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.15" />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-current text-[11px] font-bold"
                    >
                      {axis.label}
                    </text>
                  </g>
                );
              })}

              <polygon
                points={polygonPoints}
                fill="rgba(83, 111, 217, 0.24)"
                stroke="#536FD9"
                strokeWidth="2.5"
              />
              {AXES.map((axis, i) => {
                const val = state[axis.key] / 100;
                const angle = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length;
                const px = cx + Math.cos(angle) * maxR * val;
                const py = cy + Math.sin(angle) * maxR * val;
                return (
                  <circle
                    key={axis.key}
                    cx={px}
                    cy={py}
                    r="4.5"
                    fill="#E7CB62"
                    stroke="#17233D"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-[#DDD4BF] dark:border-[#2C3D63]">
              <div className="p-2 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C]">
                <span className="text-[#495674] dark:text-[#B6C2DC] block">Accuracy</span>
                <span className="font-display text-lg font-bold">{state.readingAccuracy}%</span>
              </div>
              <div className="p-2 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C]">
                <span className="text-[#495674] dark:text-[#B6C2DC] block">Audio Fit</span>
                <span className="font-display text-lg font-bold text-[#536FD9]">{state.audioPerformance}%</span>
              </div>
              <div className="p-2 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C]">
                <span className="text-[#495674] dark:text-[#B6C2DC] block">Comprehension</span>
                <span className="font-display text-lg font-bold text-[#34785B] dark:text-[#B6CFBB]">
                  {state.comprehensionScore}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Narrative + Interactive Controls */}
        <div className="lg:col-span-6 space-y-6">
          <SectionBadge index="07" label="Dynamic Learner Modeling" variant="light" />
          <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
            Every chapter reshapes your adaptive curve.
          </h2>
          <p className="text-sm sm:text-base text-[#495674] dark:text-[#C2CDE0] leading-relaxed">
            After each completed chapter or comprehension check, the Express service updates moving averages across accuracy, response time, and modality effectiveness—smoothing noise before Model D forecasts the next session.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <EditorialButton variant="primary" onClick={() => applyOutcome(true)}>
              Simulate Fluent Session
            </EditorialButton>
            <EditorialButton variant="highlight" onClick={() => applyOutcome(false)}>
              Simulate Challenging Text
            </EditorialButton>
          </div>

          <MessageSlip
            tone="pink"
            title="Moving Average Continuity"
            subtitle="Prevents harsh difficulty whiplash"
            note="Note: This widget demonstrates the backend EMA update rule (alpha=0.25); live profiles read directly from MongoDB learner_states."
          />
        </div>
      </div>
    </section>
  );
};
