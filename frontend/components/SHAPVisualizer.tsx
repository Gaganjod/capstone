'use client';

import React, { useState } from 'react';
import { Brain, Info, Sparkles, AlertTriangle, HelpCircle } from 'lucide-react';

export interface SHAPExplanationData {
  whatWasRecommended?: string;
  whyRecommended?: string;
  featureImportances?: Record<string, number>;
  SHAPValues?: Record<string, number>;
  shapValues?: Record<string, number>;
  baseValue?: number;
  naturalLanguageReasoning?: string;
  missingInformation?: string[];
  observedData?: Record<string, number>;
  shapAvailable?: boolean;
}

export interface SHAPVisualizerProps {
  modality?: string;
  difficulty?: string;
  pacing?: string;
  confidence?: number;
  engineType?: string;
  explanation?: SHAPExplanationData;
}

const FEATURE_LABELS: Record<string, string> = {
  readingAccuracy: 'Reading Accuracy',
  audioPerformance: 'Audio Modality Score',
  textPerformance: 'Text-Only Score',
  averageResponseTime: 'Response Speed Pace',
  comprehensionScore: 'Comprehension Score',
  errorRate: 'Error Rate Trend',
  recentPerformance: 'Recent Session Momentum',
};

export const SHAPVisualizer: React.FC<SHAPVisualizerProps> = ({
  modality = 'AUDIO_TEXT',
  difficulty = 'MEDIUM',
  pacing = 'STANDARD',
  confidence = 0.87,
  engineType = 'ML_ADAPTIVE',
  explanation,
}) => {
  const [tab, setTab] = useState<'waterfall' | 'observed' | 'audit'>('waterfall');

  const shapMap = explanation?.SHAPValues || explanation?.shapValues || {};
  const importanceMap = explanation?.featureImportances || {};
  const shapEntries = Object.entries(shapMap);
  const impEntries = Object.entries(importanceMap);

  const shapAvailable =
    explanation?.shapAvailable !== undefined
      ? explanation.shapAvailable
      : shapEntries.length > 0;

  const displayPairs = shapEntries.length > 0 ? shapEntries : impEntries;
  const maxAbs = Math.max(
    0.01,
    ...displayPairs.map(([, val]) => Math.abs(Number(val) || 0))
  );

  const observed = explanation?.observedData || {};
  const missingInfo = explanation?.missingInformation || [
    'Attributions explain statistical feature contributions in the trained model, not clinical diagnosis.',
  ];

  const whatText =
    explanation?.whatWasRecommended ||
    `${modality.replace('_', ' + ')} presentation at ${difficulty} difficulty (${pacing} pacing)`;
  const whyText =
    explanation?.whyRecommended ||
    explanation?.naturalLanguageReasoning ||
    'Computed from learner reading accuracy, response speed, and modality performance.';

  return (
    <div className="editorial-card overflow-hidden">
      {/* Header */}
      <div className="bg-[#17233D] p-6 text-[#FFFDF8] border-b border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15 shrink-0">
              <Brain className="w-5 h-5 text-cyanInsight-400" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-200 block">
                Explainable AI · {engineType.replace('_', ' ')}
              </span>
              <h3 className="font-display text-xl font-bold text-white mt-0.5">
                {whatText}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1 rounded-full bg-cyanInsight-500/20 text-cyanInsight-200 border border-cyanInsight-400/30 text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {Math.round(confidence * 100)}% Model Confidence
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ivory-300 dark:border-navy-700 bg-ivory-100/70 dark:bg-navy-800/60 text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab('waterfall')}
          className={`flex-1 py-3 px-3 border-b-2 transition-colors ${
            tab === 'waterfall'
              ? 'border-brand-600 text-brand-700 dark:text-brand-300 bg-white dark:bg-navy-900'
              : 'border-transparent text-slate-600 dark:text-slate-400'
          }`}
        >
          SHAP Waterfall & Drivers
        </button>
        <button
          type="button"
          onClick={() => setTab('observed')}
          className={`flex-1 py-3 px-3 border-b-2 transition-colors ${
            tab === 'observed'
              ? 'border-brand-600 text-brand-700 dark:text-brand-300 bg-white dark:bg-navy-900'
              : 'border-transparent text-slate-600 dark:text-slate-400'
          }`}
        >
          Observed Features
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`flex-1 py-3 px-3 border-b-2 transition-colors ${
            tab === 'audit'
              ? 'border-brand-600 text-brand-700 dark:text-brand-300 bg-white dark:bg-navy-900'
              : 'border-transparent text-slate-600 dark:text-slate-400'
          }`}
        >
          Limits & Uncertainty
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-5">
        {tab === 'waterfall' && (
          <>
            <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-900 dark:text-ivory-100">
                <Info className="w-4 h-4 text-brand-600" />
                <span>Why This Was Recommended</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{whyText}</p>
            </div>

            {!shapAvailable || displayPairs.length === 0 ? (
              <div className="p-4 rounded-2xl bg-amberAccent-50 dark:bg-amber-950/30 border border-amberAccent-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amberAccent-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">SHAP TreeExplainer Values Not Computed</span>
                  <span className="opacity-90">
                    {engineType !== 'ML_ADAPTIVE'
                      ? `The active engine (${engineType}) does not use tree-based SHAP values.`
                      : 'The FastAPI SHAP service did not supply TreeExplainer attributions for this recommendation, so none are fabricated.'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <span>Feature Attribution (Base Value: {(explanation?.baseValue ?? 0.33).toFixed(2)})</span>
                  <span>Signed / Relative Impact</span>
                </div>

                {displayPairs
                  .sort(([, a], [, b]) => Math.abs(Number(b)) - Math.abs(Number(a)))
                  .map(([feat, rawVal]) => {
                    const val = Number(rawVal) || 0;
                    const widthPct = Math.min(100, Math.max(4, Math.round((Math.abs(val) / maxAbs) * 100)));
                    const isPositive = val >= 0;

                    return (
                      <div key={feat} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-navy-900 dark:text-ivory-100">
                            {FEATURE_LABELS[feat] || feat}
                          </span>
                          <span
                            className={`font-bold ${
                              isPositive
                                ? 'text-brand-600 dark:text-brand-300'
                                : 'text-cyanInsight-600 dark:text-cyanInsight-400'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {(val * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-ivory-200 dark:bg-navy-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isPositive
                                ? 'bg-gradient-to-r from-brand-500 to-brand-700'
                                : 'bg-gradient-to-r from-cyanInsight-400 to-cyanInsight-600'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        )}

        {tab === 'observed' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700">
              <span className="text-slate-500 dark:text-slate-400 block">Reading Accuracy</span>
              <strong className="text-lg text-navy-900 dark:text-white">
                {observed.readingAccuracy ?? '--'}%
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-sageProgress-50 dark:bg-emerald-950/30 border border-sageProgress-200 dark:border-emerald-800">
              <span className="text-sageProgress-700 dark:text-emerald-300 block">Audio Support</span>
              <strong className="text-lg text-sageProgress-700 dark:text-emerald-200">
                {observed.audioPerformance ?? '--'}%
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700">
              <span className="text-slate-500 dark:text-slate-400 block">Text-Only</span>
              <strong className="text-lg text-navy-900 dark:text-white">
                {observed.textPerformance ?? '--'}%
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-cyanInsight-50 dark:bg-cyan-950/30 border border-cyanInsight-200 dark:border-cyan-800">
              <span className="text-cyanInsight-700 dark:text-cyan-300 block">Response Time</span>
              <strong className="text-lg text-cyanInsight-700 dark:text-cyan-200">
                {observed.responseTimeMs ? `${(observed.responseTimeMs / 1000).toFixed(1)}s` : '--'}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700">
              <span className="text-slate-500 dark:text-slate-400 block">Comprehension</span>
              <strong className="text-lg text-navy-900 dark:text-white">
                {observed.comprehension ?? '--'}%
              </strong>
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2 font-bold text-navy-900 dark:text-ivory-100">
              <HelpCircle className="w-4 h-4 text-brand-600" />
              <span>Model Caveats & Missing Information</span>
            </div>
            <ul className="space-y-2 list-disc list-inside leading-relaxed">
              {missingInfo.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
              <li>
                Feature importances reflect statistical correlation within training splits—not causal proof or medical dyslexia diagnosis.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
