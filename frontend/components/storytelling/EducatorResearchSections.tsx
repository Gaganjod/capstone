'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FlaskConical, Sparkles } from 'lucide-react';
import { SectionBadge } from '../ui/SectionBadge';
import { apiClient } from '../../lib/apiClient';
import { EditorialButtonLink, HandwrittenAnnotation, HighlightedPhrase } from '../ui/FootingPrimitives';

export const EducatorShowcaseSection: React.FC = () => {
  return (
    <section className="ground-pink py-20 lg:py-28 border-b border-[#E5B4C2] dark:border-[#4A3359]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-5">
          <SectionBadge index="08" label="For Educators" variant="pink" />
          <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.5rem)]">
            Clarity across every{' '}
            <HighlightedPhrase>learner desk.</HighlightedPhrase>
          </h2>
          <p className="text-sm sm:text-base text-[#463244] dark:text-[#DFC8D8] leading-relaxed">
            Teachers inspect real MongoDB accuracy trends, modality advantages, Model D forecasts, and Model A CLEAR readability scoring before publishing new chapters—plus one-click CSV and JSON exports.
          </p>
          <HandwrittenAnnotation arrow="right" className="text-[#17233D] dark:text-[#E7CB62]">
            Zero black-box intervention scores
          </HandwrittenAnnotation>
          <div className="pt-2">
            <EditorialButtonLink href="/teacher" variant="primary" size="lg" withArrowBadge>
              Open Educator Portal
            </EditorialButtonLink>
          </div>
        </div>

        {/* Legal-Pad Specimen Ledger Preview */}
        <div className="lg:col-span-7">
          <div className="paper-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD4BF] dark:border-[#2C3D63] pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#536FD9]">
                  Educator Intelligence Ledger
                </span>
                <div className="font-display text-xl font-bold mt-0.5">
                  Cohort Modality &amp; Support Signals
                </div>
              </div>
              <span className="text-[11px] px-3 py-1 rounded-full bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-bold">
                Sample Ledger · Sign in as Educator for Live Cohort
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#DDD4BF] dark:border-[#2C3D63] text-[#495674] dark:text-[#B6C2DC]">
                    <th className="py-2 pr-3 font-bold">Learner</th>
                    <th className="py-2 pr-3 font-bold">Accuracy</th>
                    <th className="py-2 pr-3 font-bold">Audio Benefit</th>
                    <th className="py-2 pr-3 font-bold">Recommended Mode</th>
                    <th className="py-2 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD4BF]/60 dark:divide-[#2C3D63]">
                  {[
                    {
                      name: 'Alex M.',
                      acc: '68%',
                      gain: '+28%',
                      mod: 'Audio + Text',
                      status: 'Improving',
                      pill: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200',
                    },
                    {
                      name: 'Maya L.',
                      acc: '54%',
                      gain: '+31%',
                      mod: 'Audio + Text',
                      status: 'Needs Support',
                      pill: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200',
                    },
                    {
                      name: 'Jordan H.',
                      acc: '87%',
                      gain: '+4%',
                      mod: 'Independent Text',
                      status: 'Fluent',
                      pill: 'bg-[#DDE7F5] text-[#17233D] dark:bg-[#2C3D63] dark:text-[#FFFDF8]',
                    },
                  ].map((row) => (
                    <tr key={row.name}>
                      <td className="py-3 pr-3 font-bold">{row.name}</td>
                      <td className="py-3 pr-3">{row.acc}</td>
                      <td className="py-3 pr-3 font-mono font-bold text-[#536FD9] dark:text-[#728AE3]">
                        {row.gain}
                      </td>
                      <td className="py-3 pr-3">{row.mod}</td>
                      <td className="py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${row.pill}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ResearchShowcaseSection: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .getExperimentsComparison(true)
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="ground-white py-20 lg:py-28 border-b border-[#E5DEC9] dark:border-[#2C3D63]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <SectionBadge index="09" label="Empirical Strategy Comparison" variant="light" />
            <h2 className="font-display font-bold tracking-tight leading-[1.04] text-[clamp(2.15rem,4.2vw,3.6rem)]">
              Compare Non-Adaptive, Rule-Based &amp; ML strategies.
            </h2>
          </div>

          <EditorialButtonLink href="/research" variant="outline" size="lg">
            <FlaskConical className="w-4 h-4 text-[#536FD9]" />
            <span>Open Research Workbench</span>
          </EditorialButtonLink>
        </div>

        {loading ? (
          <div className="paper-card p-8 text-xs text-[#495674] dark:text-[#C2CDE0]">
            Querying MongoDB experiment comparison cohorts...
          </div>
        ) : !data?.comparison?.length ? (
          <div className="paper-card p-8 text-sm">
            No comparison records loaded. Inspect datasets inside{' '}
            <Link href="/research" className="text-[#536FD9] font-bold underline">
              Research Workbench
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-4">
            {data.containsDemoData && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FDF8E1] dark:bg-[#202F4F] border border-[#E7CB62] text-xs font-semibold text-[#17233D] dark:text-[#E7CB62]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Cohort Transparency: Includes seeded demonstration records (`isDemoData: true`). Filter live-only sessions in Research Workbench.
                </span>
              </div>
            )}

            <div className="paper-card overflow-hidden p-0 divide-y divide-[#DDD4BF] dark:divide-[#2C3D63]">
              {data.comparison.map((row: any) => {
                const barWidth = Math.min(100, Math.max(8, Math.round(row.avgLearningGain * 2.5)));
                return (
                  <div
                    key={row.engineType}
                    className="p-6 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                  >
                    <div className="md:col-span-3">
                      <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#536FD9] dark:text-[#E7CB62]">
                        {row.engineType.replace('_', ' ')}
                      </div>
                      <div className="text-[11px] text-[#495674] dark:text-[#B6C2DC] mt-0.5">
                        n = {row.sessionCount} {row.isDemoData ? '· Seeded Demo' : '· Live Telemetry'}
                      </div>
                    </div>

                    <div className="md:col-span-5 flex items-center gap-3">
                      <div className="flex-1 h-3 rounded-full bg-[#F0EBDD] dark:bg-[#10182C] overflow-hidden border border-[#DDD4BF] dark:border-[#2C3D63]">
                        <div
                          className="h-full rounded-full bg-[#536FD9]"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                      <span className="font-display text-xl font-bold w-16 text-right">
                        +{row.avgLearningGain}%
                      </span>
                    </div>

                    <div className="md:col-span-4 flex justify-start md:justify-end gap-6 text-xs text-[#495674] dark:text-[#C2CDE0]">
                      <span>
                        Accuracy Delta <strong className="text-[#17233D] dark:text-[#FFFDF8]">+{row.avgAccuracyDelta}%</strong>
                      </span>
                      <span>
                        Comp Delta <strong className="text-[#34785B] dark:text-[#B6CFBB]">+{row.avgComprehensionDelta}%</strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
