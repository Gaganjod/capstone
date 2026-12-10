'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Volume2, Brain, TrendingUp, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { apiClient } from '../../lib/apiClient';

const CYCLE_STEPS = ['Assess', 'Understand', 'Predict', 'Adapt', 'Improve'] as const;

const FEATURE_LABELS: Record<string, string> = {
  audioPerformance: 'Audio Support',
  readingAccuracy: 'Accuracy',
  averageResponseTime: 'Pace Delay',
  textPerformance: 'Text Score',
  comprehensionScore: 'Comprehension',
  errorRate: 'Error Rate',
  recentPerformance: 'Momentum',
};

export const FloatingPanels: React.FC<{ integratedInScene?: boolean }> = ({
  integratedInScene = true,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { settings } = useAccessibility();
  const osReduced = useReducedMotion();
  const reduceMotion = settings.reducedMotion || osReduced;

  const [activeStage, setActiveStage] = useState(2);
  const [liveOverview, setLiveOverview] = useState<any>(null);
  const [liveRec, setLiveRec] = useState<any>(null);

  useEffect(() => {
    const studentId = user?.studentId || user?.id;
    if (!isAuthenticated || !studentId || user?.role !== 'STUDENT') return;
    Promise.all([
      apiClient.getStudentOverview(studentId).catch(() => null),
      apiClient.getRecommendation(studentId, 'ML_ADAPTIVE').catch(() => null),
    ]).then(([ov, rec]) => {
      if (ov) setLiveOverview(ov);
      if (rec) setLiveRec(rec);
    });
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => {
      setActiveStage((s) => (s + 1) % CYCLE_STEPS.length);
    }, 2600);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const modLabel = liveRec?.modality
    ? String(liveRec.modality).replace('_', ' + ')
    : 'Audio + Highlighted Text';
  const confPct = liveRec?.confidence ? Math.round(liveRec.confidence * 100) : 88;
  const shapBars = Object.entries(
    liveRec?.explanation?.SHAPValues || {
      audioPerformance: 0.34,
      readingAccuracy: 0.26,
      averageResponseTime: -0.15,
    }
  ).slice(0, 3);

  const accuracyVal = liveOverview?.learnerState?.readingAccuracy
    ? Math.round(liveOverview.learnerState.readingAccuracy)
    : 82;
  const streakVal = liveOverview?.student?.currentStreakDays ?? 5;

  const floatAnim = (delaySec: number, amp: number) =>
    reduceMotion || !integratedInScene
      ? {}
      : {
          animate: { y: [-amp, amp, -amp] },
          transition: {
            duration: 6 + delaySec,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: delaySec,
          },
        };

  return (
    <div
      className={
        integratedInScene
          ? 'hidden xl:block pointer-events-none'
          : 'grid grid-cols-1 sm:grid-cols-2 gap-3 xl:hidden'
      }
    >
      {/* 1. Adaptive Intelligence (Top-Left inside 3D stage) */}
      <motion.div
        {...floatAnim(0, 3.5)}
        className={`${
          integratedInScene
            ? 'absolute top-5 left-5 w-[228px] pointer-events-auto'
            : 'w-full'
        } rounded-2xl p-3.5 bg-[#101328]/95 backdrop-blur-md border border-white/20 text-[#F7F5F0] shadow-glass-dark`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6CDB9] flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3" /> Adaptive Intelligence
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {CYCLE_STEPS.map((st, idx) => (
            <button
              type="button"
              key={st}
              onClick={() => setActiveStage(idx)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                activeStage === idx
                  ? 'bg-[#7655E8] text-white'
                  : 'bg-white/[0.07] text-slate-300 hover:bg-white/[0.14]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </motion.div>

      {/* 2. Learning Modality (Top-Right inside 3D stage) */}
      <motion.div
        {...floatAnim(0.9, 4)}
        className={`${
          integratedInScene
            ? 'absolute top-5 right-5 w-[222px] pointer-events-auto'
            : 'w-full'
        } rounded-2xl p-3.5 bg-[#101328]/95 backdrop-blur-md border border-white/20 text-[#F7F5F0] shadow-glass-dark`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6CDB9] flex items-center gap-1.5">
            <Volume2 className="w-3 h-3 text-[#7655E8]" /> Learning Modality
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 whitespace-nowrap">
            {liveRec ? 'Live Profile' : 'Sample View'}
          </span>
        </div>
        <div className="text-xs font-semibold text-[#F7F5F0] truncate">{modLabel}</div>
        <div className="text-[10px] text-[#A6CDB9] mt-0.5">
          {confPct}% model confidence
        </div>
      </motion.div>

      {/* 3. Model Explanation (Bottom-Left inside 3D stage) */}
      <motion.div
        {...floatAnim(1.6, 3.5)}
        className={`${
          integratedInScene
            ? 'absolute bottom-5 left-5 w-[236px] pointer-events-auto'
            : 'w-full'
        } rounded-2xl p-3.5 bg-[#101328]/95 backdrop-blur-md border border-white/20 text-[#F7F5F0] shadow-glass-dark`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6CDB9] flex items-center gap-1.5">
            <Brain className="w-3 h-3 text-[#486FE8]" /> Model Explanation
          </span>
          <Link href="/research" className="text-[10px] text-[#A6CDB9] hover:underline">
            SHAP →
          </Link>
        </div>
        <div className="space-y-1.5">
          {shapBars.map(([feat, val]) => {
            const num = Number(val) || 0;
            const pct = Math.min(100, Math.max(18, Math.round(Math.abs(num) * 210)));
            return (
              <div key={feat} className="flex items-center justify-between gap-2 text-[10px]">
                <span className="text-slate-300 whitespace-nowrap">
                  {FEATURE_LABELS[feat] || feat}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${num >= 0 ? 'bg-[#7655E8]' : 'bg-[#A6CDB9]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] w-8 text-right">
                  {num >= 0 ? `+${num.toFixed(2)}` : num.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* 4. Learner Progress (Bottom-Right inside 3D stage) */}
      <motion.div
        {...floatAnim(2.2, 4)}
        className={`${
          integratedInScene
            ? 'absolute bottom-5 right-5 w-[216px] pointer-events-auto'
            : 'w-full'
        } rounded-2xl p-3.5 bg-[#101328]/95 backdrop-blur-md border border-white/20 text-[#F7F5F0] shadow-glass-dark`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A6CDB9] flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-[#486FE8]" /> Learner Progress
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 whitespace-nowrap">
            {liveOverview ? 'Your Data' : 'Demo Track'}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-lg font-display font-bold">{accuracyVal}%</span>
            <span className="text-[10px] text-slate-400 ml-1">accuracy</span>
          </div>
          <span className="text-[10px] text-[#A6CDB9] font-medium">{streakVal}d streak</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#A6CDB9]"
            style={{ width: `${Math.min(100, accuracyVal)}%` }}
          />
        </div>
      </motion.div>
    </div>
  );
};
